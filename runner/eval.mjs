import { spawn } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { browserCase, launchBrowser } from './browser.mjs';

const [engine, ...argumentsForRun] = process.argv.slice(2);
const production = 'https://browserlab.youngjunning.com';
if (!['codex', 'claude'].includes(engine)) throw new Error('Choose codex or claude.');
const { values } = parseArgs({
  args: argumentsForRun,
  options: {
    case: { type: 'string', multiple: true },
    group: { type: 'string' },
    all: { type: 'boolean' },
    origin: { type: 'string', default: production },
    model: { type: 'string' },
    timeout: { type: 'string', default: '120' },
    report: { type: 'string' },
    help: { type: 'boolean' },
  },
});
if (values.help) {
  console.log('npm run eval:' + engine + ' -- --case duplicate-label [--model MODEL] [--timeout SECONDS] [--report PATH]');
  console.log('Use --group GROUP or --all instead of --case. Repeat --case for multiple IDs.');
  process.exit(0);
}
const target = new URL(values.origin);
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname) && ['http:', 'https:'].includes(target.protocol);
const allowedOrigins = [production, 'https://browser-agent-lab.vercel.app'];
if ((!isLocal && !allowedOrigins.includes(target.origin)) || target.username || target.password || target.pathname !== '/' || target.search || target.hash) {
  throw new Error('Use the published benchmark origin or a local loopback development server.');
}
const timeout = Number(values.timeout);
if (!Number.isInteger(timeout) || timeout < 5 || timeout > 900) throw new Error('--timeout must be 5–900 seconds.');
const origin = target.origin;
const response = await fetch(origin + '/manifest', { signal: AbortSignal.timeout(10000), redirect: 'error' });
if (!response.ok) throw new Error('Unable to read benchmark manifest: HTTP ' + response.status);
const manifest = await response.json();
if (manifest.version !== 1 || !Array.isArray(manifest.cases)) throw new Error('Unsupported benchmark manifest.');
if ([values.all, values.group, values.case].filter(Boolean).length > 1) throw new Error('Select exactly one of --case, --group or --all.');
const chosen = new Set(values.case || ['duplicate-label']);
const scenarios = values.all ? manifest.cases : values.group ? manifest.cases.filter(item => item.group === values.group)
  : manifest.cases.filter(item => chosen.has(item.id));
if (!scenarios.length || (!values.group && !values.all && scenarios.length !== chosen.size)) throw new Error('Unknown case or group.');
for (const item of scenarios) {
  if (!/^[a-z0-9-]+$/.test(item.id) || item.path !== '/cases/' + item.id) throw new Error('Unexpected case path in manifest.');
}

function listenFor(browser) {
  const token = randomBytes(24).toString('base64url');
  const expected = Buffer.from('Bearer ' + token);
  let queue = Promise.resolve();
  const server = createServer(async (request, reply) => {
    const auth = Buffer.from(request.headers.authorization ?? '');
    if (request.method !== 'POST' || request.url !== '/' || auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
      reply.writeHead(404).end();
      return;
    }
    try {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of request) {
        bytes += chunk.length;
        if (bytes > 16000) throw new Error('Browser tool request too large.');
        chunks.push(chunk);
      }
      const { name, arguments: args } = JSON.parse(Buffer.concat(chunks).toString());
      const result = queue.then(() => browser.tool(name, args));
      queue = result.catch(() => {});
      reply.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(await result));
    } catch (error) {
      reply.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ isError: true, content: [{ type: 'text', text: error.message }] }));
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({
      token, url: 'http://127.0.0.1:' + server.address().port + '/',
      close: () => { server.close(); server.closeAllConnections(); },
    }));
  });
}

async function runAgent(cwd, bridge, scenario) {
  const mcpArgs = [fileURLToPath(new URL('./mcp.mjs', import.meta.url)), bridge.url, bridge.token];
  const prompt = [
    'Complete the assigned task in the already-open benchmark page: ' + origin + scenario.path,
    'Task: ' + scenario.task,
    'Use only the browserlab MCP tools. Start with observe. Work from visible browser observations; do not inspect source files or a manifest. Stop after you verify the result on the page.',
  ].join('\n');
  const model = values.model ? ['--model', values.model] : [];
  let executable;
  let args;
  if (engine === 'codex') {
    executable = process.env.CODEX_BIN || 'codex';
    args = ['exec', '--ignore-user-config', '--ephemeral', '--skip-git-repo-check', '--sandbox', 'read-only',
      '-c', 'approval_policy="never"',
      '-c', 'features.shell_tool=false',
      '-c', 'web_search="disabled"',
      '-c', 'mcp_servers.browserlab.command=' + JSON.stringify(process.execPath),
      '-c', 'mcp_servers.browserlab.args=' + JSON.stringify(mcpArgs),
      '-c', 'mcp_servers.browserlab.default_tools_approval_mode="approve"',
      '-c', 'mcp_servers.browserlab.required=true', ...model, prompt];
  } else {
    executable = process.env.CLAUDE_BIN || 'claude';
    const config = join(cwd, 'mcp.json');
    await writeFile(config, JSON.stringify({ mcpServers: { browserlab: { command: process.execPath, args: mcpArgs } } }), { mode: 0o600 });
    args = ['-p', '--strict-mcp-config', '--mcp-config', config,
      '--tools', '', '--allowedTools', 'mcp__browserlab__observe,mcp__browserlab__action,mcp__browserlab__screenshot',
      '--no-session-persistence', ...model, prompt];
  }

  return new Promise(resolve => {
    const trace = process.env.BROWSER_LAB_TRACE === '1';
    const child = spawn(executable, args, { cwd, detached: process.platform !== 'win32', stdio: ['ignore', trace ? 'inherit' : 'ignore', 'pipe'] });
    let timedOut = false;
    let stderr = '';
    child.stderr.on('data', chunk => {
      stderr = (stderr + chunk.toString()).slice(-6000);
      if (trace) process.stderr.write(chunk);
    });
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (process.platform === 'win32') child.kill();
        else process.kill(-child.pid, 'SIGKILL');
      } catch { /* The child already exited. */ }
    }, timeout * 1000);
    child.once('error', error => {
      clearTimeout(timer);
      resolve({ status: 'runner-error', error: error.code === 'ENOENT' ? executable + ' is not installed or not on PATH.' : error.message });
    });
    child.once('close', code => {
      clearTimeout(timer);
      if (timedOut) resolve({ status: 'timeout' });
      else if (code === 0) resolve({ status: 'completed' });
      else resolve({ status: 'runner-error', error: stderr.split('\n').filter(line => /error:|not logged in|not authenticated|unauthorized/i.test(line)).at(-1)?.slice(0, 300) ?? 'Agent exited with status ' + code });
    });
  });
}

const browser = await launchBrowser();
const results = [];
const startedAt = new Date().toISOString();
try {
  for (const scenario of scenarios) {
    const cwd = await mkdtemp(join(tmpdir(), 'browser-lab-run-'));
    let fixture;
    let bridge;
    const start = performance.now();
    try {
      fixture = await browserCase(browser, origin, scenario);
      bridge = await listenFor(fixture);
      const execution = await runAgent(cwd, bridge, scenario);
      const verdict = await fixture.result();
      const elapsedMs = Math.round(performance.now() - start);
      const status = execution.status === 'completed' ? (verdict.passed ? 'passed' : 'failed') : execution.status;
      results.push({ id: scenario.id, group: scenario.group, status, elapsedMs, ...verdict, ...(execution.error ? { error: execution.error } : {}) });
      console.log(status + '  ' + scenario.id + '  ' + elapsedMs + 'ms  ' + verdict.calls + ' tool calls' + (execution.error ? '  ' + execution.error : ''));
      if (execution.status === 'runner-error') break;
    } finally {
      bridge?.close();
      await fixture?.close();
      await rm(cwd, { force: true, recursive: true });
    }
  }
} finally {
  await browser.close();
}
const report = {
  engine, model: values.model ?? 'CLI default', origin, manifestVersion: manifest.version, revision: manifest.revision ?? null,
  startedAt, requested: scenarios.length, attempted: results.length,
  passed: results.filter(item => item.status === 'passed').length, results,
};
const path = resolve(values.report ?? join('results', engine + '-' + startedAt.replaceAll(':', '-').replaceAll('.', '-') + '.json'));
await mkdir(dirname(path), { recursive: true });
await writeFile(path, JSON.stringify(report, null, 2) + '\n');
console.log(report.passed + '/' + report.attempted + ' passed · ' + path);
if (report.passed !== report.requested) process.exitCode = 1;
