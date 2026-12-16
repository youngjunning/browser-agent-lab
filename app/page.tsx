import Link from 'next/link';
import CaseCatalog from './case-catalog';
import { cases, categories } from './cases';
import FeaturedCase from './featured-case';
import RunGuide from './run-guide';

export default function LabPage() {
  return <main id="lab-main" className="bal-width bal-main">
    <header className="bal-hero">
      <div className="bal-hero-copy">
        <h1>浏览器 <span>Agent</span><br />测试场</h1>
        <p>给 Codex、Claude Code 和其他浏览器 Agent 出同一道题，看看它们能否完成操作、核对结果。</p>
        <div className="bal-hero-actions"><a className="bal-primary" href="#case-catalog">浏览 {cases.length} 个用例</a><a className="bal-text-link" href="#runner">用 CLI 运行评测</a></div>
        <p className="bal-hero-meta">{categories.length} 类能力 <span aria-hidden="true">/</span> 每个用例可独立复跑</p>
      </div>
      <FeaturedCase scenario={cases.find(item => item.id === 'duplicate-label')!} />
    </header>
    <CaseCatalog />
    <RunGuide />
    <Link className="bal-back-top" href="#lab-main">返回顶部</Link>
  </main>;
}
