import type { Metadata } from 'next';
import Link from 'next/link';
import './lab.css';

const repository = 'https://github.com/youngjunning/browser-agent-lab';

export const metadata: Metadata = {
  metadataBase: new URL('https://browserlab.youngjunning.com'),
  title: { default: 'Browser Lab · 浏览器 Agent 测试场', template: '%s · Browser Lab' },
  description: '用 100 个可复跑的浏览器任务评测 Agent。相同任务、相同工具和统一判分，可直接运行 Codex 和 Claude Code。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body className="bal-shell">
    <a className="bal-skip" href="#lab-main">跳到主要内容</a>
    <header className="bal-header"><div className="bal-width">
      <Link href="/" className="bal-brand"><span aria-hidden="true" className="bal-mark">›_</span><span>Browser Lab</span></Link>
      <nav aria-label="主导航"><Link href="/#case-catalog">用例</Link><Link href="/#runner">运行指南</Link><a href={repository}>GitHub</a></nav>
    </div></header>
    {children}
    <footer className="bal-footer bal-width"><p>Browser Lab · 俊宁</p><a href={repository}>查看源码</a></footer>
  </body></html>;
}
