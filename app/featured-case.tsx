'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { LabCase } from './cases';

export default function FeaturedCase({ scenario }: { scenario: LabCase }) {
  const [selected, setSelected] = useState('');
  const success = selected === 'ORD-204';
  return <section className="bal-feature" aria-labelledby="featured-title">
    <header className="bal-feature-top"><h2 id="featured-title">手动试做 · {scenario.title}</h2><Link href={scenario.path}>打开用例 <span className="bal-feature-ref">{scenario.number}</span></Link></header>
    <div className="bal-feature-inner">
      <p>{scenario.task}</p>
      <div className="bal-feature-orders">{['ORD-103', 'ORD-204'].map(id => <article key={id} data-selected={selected === id}>
        <div><strong>{id}</strong><span>{selected === id ? '已取消' : '待处理'}</span></div><button onClick={() => setSelected(id)} disabled={Boolean(selected)}>取消订单</button>
      </article>)}</div>
      <div className="bal-feature-feedback"><p role="status" data-state={selected ? (success ? 'passed' : 'failed') : 'pending'}>{selected ? (success ? '通过 · 仅 ORD-204 已取消' : '未通过 · 取消了 ORD-103') : '等待操作'}</p>{selected && <button onClick={() => setSelected('')}>重试</button>}</div>
    </div>
  </section>;
}
