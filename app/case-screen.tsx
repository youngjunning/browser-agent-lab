import Link from 'next/link';
import CasePlayer from './case-player';
import { cases, type LabCase } from './cases';
import { RunThisCase } from './run-guide';

export default function CaseScreen({ scenario, receipt = false }: { scenario: LabCase; receipt?: boolean }) {
  const index = cases.indexOf(scenario);
  const next = cases[index + 1];
  const previous = cases[index - 1];
  return <main id="lab-main" className="bal-width bal-main bal-case-page">
    <nav aria-label="当前位置" className="bal-breadcrumb"><Link href="/#case-catalog">用例目录</Link><span aria-hidden="true">/</span><span>{scenario.category}</span></nav>
    <header className="bal-case-header"><span className="bal-case-index">{scenario.number}</span><div><h1>{scenario.title}</h1><p>{scenario.task}</p></div></header>
    <div className="bal-case-layout"><CasePlayer key={`${scenario.id}:${receipt}`} scenario={scenario} receipt={receipt} /></div>
    <RunThisCase id={scenario.id} />
    <nav className="bal-case-nav" aria-label="相邻用例">{previous && <Link href={previous.path}>上一例 · {previous.title}</Link>}{next && <Link href={next.path}>下一例 · {next.title}</Link>}</nav>
  </main>;
}
