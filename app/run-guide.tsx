'use client';

import { useState } from 'react';

const commands = [
  'git clone https://github.com/youngjunning/browser-agent-lab.git && cd browser-agent-lab && npm ci',
  'npm run eval:codex -- --case duplicate-label',
  'npm run eval:claude -- --case duplicate-label',
];

function CommandList({ items }: { items: string[] }) {
  const [message, setMessage] = useState('');
  return <div className="bal-command-list">{items.map(command => <div key={command} className="bal-code"><code>{command}</code><button onClick={async () => {
      try { await navigator.clipboard.writeText(command); setMessage('已复制命令。'); }
      catch { setMessage('无法访问剪贴板，请手动复制命令。'); }
    }}>复制命令</button></div>)}
    <p role="status">{message}</p>
  </div>;
}

export function RunThisCase({ id }: { id: string }) {
  return <details className="bal-run-this">
    <summary>用 Codex 或 Claude Code 跑这道题</summary>
    <p>先按 <a href="/#runner">运行指南</a> 安装依赖，再从项目目录执行。</p>
    <CommandList items={['codex', 'claude'].map(agent => `npm run eval:${agent} -- --case ${id}`)} />
  </details>;
}

export default function RunGuide() {
  return <section id="runner" className="bal-runner" aria-labelledby="runner-title">
    <h2 id="runner-title">运行 Agent 评测</h2>
    <p>准备 Node.js 22 或更新版本、Chrome 或 Chromium，以及已登录的 Codex CLI 或 Claude Code。下面的命令会打开独立浏览器，调用 Agent 并按页面回执判分。</p>
    <CommandList items={commands} />
    <p>用 <code>--group navigation</code> 跑一类，或用 <code>--all</code> 跑全部。报告记录通过率、耗时和浏览器工具调用次数。</p>
    <p><a href="/manifest">机器可读用例清单</a> · <a href="https://github.com/youngjunning/browser-agent-lab#评测命令">完整参数与报告格式</a></p>
  </section>;
}
