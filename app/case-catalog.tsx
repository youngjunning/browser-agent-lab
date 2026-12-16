'use client';

import Link from 'next/link';
import { useState } from 'react';
import { cases, categories } from './cases';

export default function CaseCatalog() {
  const [active, setActive] = useState('');
  const [query, setQuery] = useState('');
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = cases.filter(item => (!active || active === item.group) && tokens.every(token => `${item.number} ${item.id} ${item.title} ${item.category} ${item.task}`.toLowerCase().includes(token)));
  return <section id="case-catalog" className="bal-catalog" aria-labelledby="catalog-title">
    <div className="bal-section-heading"><h2 id="catalog-title">用例目录</h2><label className="bal-search"><span className="bal-sr">搜索用例</span><span aria-hidden="true" className="bal-search-icon" /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索编号、场景或任务" /></label></div>
    <div className="bal-catalog-grid">
      <aside className="bal-filters" aria-label="按能力筛选">
        <label className="bal-category-select">能力类别<select value={active} onChange={event => setActive(event.target.value)}><option value="">全部用例</option>{categories.map(category => <option key={category.id} value={category.id}>{category.title}</option>)}</select></label>
        <div className="bal-category-buttons"><button aria-pressed={!active} onClick={() => setActive('')}><span>全部用例</span><span>{cases.length}</span></button>{categories.map(category => <button key={category.id} aria-pressed={active === category.id} title={category.description} onClick={() => setActive(category.id)}><span>{category.title}</span><span>{category.count}</span></button>)}</div>
      </aside>
      <div className="bal-list"><div className="bal-list-heading"><p className="bal-list-count" role="status">显示 {filtered.length} 个用例</p>{(query || active) && <button onClick={() => { setQuery(''); setActive(''); }}>清除筛选</button>}</div>
        {filtered.length ? <ul>{filtered.map(item => <li key={item.id}><Link href={item.path} prefetch={false}>
          <span className="bal-case-number">{item.number}</span><span className="bal-case-copy"><strong>{item.title}</strong><span>{item.task}</span></span><span className="bal-case-category">{item.category}</span><span aria-hidden="true" className="bal-arrow" />
        </Link></li>)}</ul> : <div className="bal-empty"><p>没有匹配的用例。</p></div>}
      </div>
    </div>
  </section>;
}
