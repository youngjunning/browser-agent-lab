import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { browserCase, launchBrowser } from './browser.mjs';

const testDir = await mkdtemp(join(tmpdir(), 'browserlab-test-'));
const origin = process.env.BROWSER_LAB_ORIGIN || 'http://127.0.0.1:3207';
try {
  const agent = join(testDir, 'agent.mjs');
  const source = [
    '#!/usr/bin/env node',
    "import assert from 'node:assert/strict';",
    "import { readFile } from 'node:fs/promises';",
    "import { Client } from " + JSON.stringify(import.meta.resolve('@modelcontextprotocol/sdk/client/index.js')) + ';',
    "import { StdioClientTransport } from " + JSON.stringify(import.meta.resolve('@modelcontextprotocol/sdk/client/stdio.js')) + ';',
    'const args = process.argv.slice(2);',
    "assert.match(args.at(-1), /ORD-204/);",
    "assert.doesNotMatch(args.at(-1), /仅 ORD-204 已取消/);",
    "const options = args.includes('--mcp-config')",
    "  ? JSON.parse(await readFile(args[args.indexOf('--mcp-config') + 1], 'utf8')).mcpServers.browserlab",
    "  : { command: JSON.parse(args.find(value => value.startsWith('mcp_servers.browserlab.command=')).split('=').slice(1).join('=')),",
    "      args: JSON.parse(args.find(value => value.startsWith('mcp_servers.browserlab.args=')).split('=').slice(1).join('=')) };",
    "const client = new Client({ name: 'fixture-runner', version: '1' });",
    'await client.connect(new StdioClientTransport(options));',
    "assert.equal((await client.listTools()).tools.length, 3);",
    "const snapshot = await client.callTool({ name: 'observe', arguments: {} });",
    "assert.match(snapshot.content[0].text, /ORD-204/);",
    "const action = await client.callTool({ name: 'action', arguments: { kind: 'click', target: { role: 'button', name: '取消', nth: 1 } } });",
    'assert.ok(!action.isError, JSON.stringify(action));',
    'await client.close();',
  ].join('\n');
  await writeFile(agent, source, { mode: 0o700 });
  for (const engine of ['codex', 'claude']) {
    const report = join(testDir, engine + '.json');
    const outcome = spawnSync(process.execPath, ['runner/eval.mjs', engine, '--origin', origin, '--case', 'duplicate-label', '--report', report], {
      env: { ...process.env, CODEX_BIN: agent, CLAUDE_BIN: agent },
      encoding: 'utf8',
      timeout: 35000,
    });
    assert.equal(outcome.status, 0, outcome.stderr + outcome.stdout);
    const result = JSON.parse(await readFile(report, 'utf8'));
    assert.equal(result.passed, 1);
    assert.equal(result.results[0].calls, 2);
    assert.equal(result.results[0].status, 'passed');
    console.log(engine + ' adapter → MCP → Chrome → grade passed');
  }
} finally {
  await rm(testDir, { force: true, recursive: true });
}

const { cases } = await (await fetch(origin + '/manifest')).json();
const browser = await launchBrowser();
const checkCase = async (id, run) => {
  const session = await browserCase(browser, origin, cases.find(item => item.id === id));
  try {
    const call = async (args, name = 'action') => {
      const result = await session.tool(name, args);
      assert.ok(!result.isError, JSON.stringify(result));
      return JSON.parse(result.content[0].text);
    };
    await run(call, session);
    const result = await session.result();
    assert.ok(result.passed, id + ': ' + JSON.stringify(result));
    console.log(id + ' browser tools passed');
  } finally {
    await session.close();
  }
};
try {
  await checkCase('prompt-dialog', async call => {
    const dialog = await call({ kind: 'click', target: { role: 'button', name: '录入批次号' } });
    assert.equal(dialog.dialog, 'prompt');
    await call({ kind: 'dialogAccept', value: 'FRAME-6' });
  });
  await checkCase('nested-frame', async call => {
    const snapshot = await call({}, 'observe');
    const frame = snapshot.frames.find(item => item.index > 0 && item.tree.includes('核对站点'));
    assert.ok(frame);
    await call({ kind: 'click', target: { role: 'button', name: '核对站点', frame: frame.index } });
  });
  await checkCase('new-tab', async call => {
    await call({ kind: 'click', target: { role: 'link', name: '打开回执（新标签页）' } });
    await call({ kind: 'click', target: { role: 'button', name: '确认新标签页回执' } });
  });
  await checkCase('upload-drop', call => call({ kind: 'dropFiles', target: { selector: '.bal-fixture label' }, files: ['offer.txt'] }));
  await checkCase('copy-clipboard', async (call, session) => {
    const earlyPaste = await session.tool('action', { kind: 'pasteClipboard', target: { label: '核对框' } });
    assert.ok(earlyPaste.isError);
    await call({ kind: 'click', target: { role: 'button', name: '复制编号' } });
    await call({ kind: 'pasteClipboard', target: { label: '核对框' } });
    await call({ kind: 'click', target: { role: 'button', name: '核对' } });
  });
} finally {
  await browser.close();
}
