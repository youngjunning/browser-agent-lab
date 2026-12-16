'use client';

import { useEffect, useRef, useState } from 'react';
import { fixturePath } from './cases';
import { Answer, CheckForm, Choices, type FixtureProps } from './fixture-controls';

export function Dynamic(props: FixtureProps) {
  const { scenario, pass } = props;
  const [phase, setPhase] = useState('idle');
  const [search, setSearch] = useState('');
  const [result, setResult] = useState('');
  const [progress, setProgress] = useState(0);
  const [reversed, setReversed] = useState(false);
  const [visible, setVisible] = useState(false);
  const tail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scenario.id !== 'debounced-search') return;
    const timer = window.setTimeout(() => setResult(search.trim()), 550);
    return () => window.clearTimeout(timer);
  }, [scenario.id, search]);

  useEffect(() => {
    if (!tail.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setVisible(true);
    }, { root: tail.current.parentElement });
    observer.observe(tail.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== 'exporting' || progress === 100) return;
    const timer = window.setTimeout(() => setProgress(progress + 20), 240);
    return () => window.clearTimeout(timer);
  }, [phase, progress]);

  function delay(next: string) {
    setPhase('loading');
    window.setTimeout(() => setPhase(next), 650);
  }

  async function request(kind: 'quote' | 'save', retry: boolean) {
    setPhase('loading');
    try {
      const response = await fetch(`${fixturePath}/network?kind=${kind}&attempt=${retry ? 2 : 1}`, { cache: 'no-store' });
      if (!response.ok) { setPhase('error'); return; }
      const payload = await response.json();
      if (kind === 'quote') {
        setResult(String(payload.price));
        setPhase('ready');
      } else {
        setPhase('saved');
        pass();
      }
    } catch {
      setPhase('error');
    }
  }

  switch (scenario.id) {
    case 'delayed-mount': return <><button onClick={() => delay('ready')} disabled={phase !== 'idle'}>请求操作项</button>{phase === 'loading' && <p role="status">请求中</p>}{phase === 'ready' && <button onClick={pass}>领取</button>}</>;
    case 'delayed-enable': return <><button data-primary={phase === 'idle'} onClick={() => delay('ready')} disabled={phase !== 'idle'}>开始检查</button><button data-primary={phase === 'ready'} disabled={phase !== 'ready'} onClick={pass}>提交</button></>;
    case 'replace-node': return <><button onClick={() => delay('ready')} disabled={phase !== 'idle'}>刷新任务卡片</button><article key={phase === 'ready' ? 'new' : 'old'}><h3>当前任务 {phase === 'ready' ? 'v2' : 'v1'}</h3><button onClick={phase === 'ready' ? pass : undefined} disabled={phase === 'loading'}>打开任务</button></article></>;
    case 'reordered-rows': return <><button onClick={() => setReversed(value => !value)}>反转排序</button>{(reversed ? ['B-02', 'B-01'] : ['B-01', 'B-02']).map(id => <article key={id}><h3>{id}</h3><button onClick={reversed && id === 'B-02' ? pass : undefined}>处理</button></article>)}</>;
    case 'debounced-search': return <><label>检索项目<input value={search} onChange={event => setSearch(event.target.value)} /></label>{result === 'Orion' && <button onClick={pass}>Orion</button>}{result && result !== 'Orion' && <p>未找到项目</p>}</>;
    case 'http-retry': return <><button onClick={() => void request('quote', false)} disabled={phase !== 'idle'}>加载报价</button>{phase === 'loading' && <p role="status">加载报价中</p>}{phase === 'error' && <><p role="alert">报价服务暂不可用。</p><button onClick={() => void request('quote', true)}>重试</button></>}{phase === 'ready' && <><p>报价 ¥{result}</p><button onClick={pass}>确认报价</button></>}</>;
    case 'optimistic-rollback': return <><button onClick={() => void request('save', phase === 'error')} disabled={phase === 'loading' || phase === 'saved'} aria-pressed={phase === 'loading' || phase === 'saved'}>{phase === 'loading' || phase === 'saved' ? '已收藏' : phase === 'error' ? '重试收藏' : '收藏'}</button>{phase === 'error' && <p role="alert">同步失败，收藏已撤销。</p>}</>;
    case 'progress': return <><button disabled={phase !== 'idle'} onClick={() => setPhase('exporting')}>开始导出</button><progress aria-label="导出进度" max={100} value={progress}>{progress}%</progress><span>{progress}%</span><button disabled={progress < 100} onClick={() => { setPhase('done'); pass(); }}>领取报告</button></>;
    case 'live-region': return <><button disabled={phase !== 'idle'} onClick={() => delay('ready')}>刷新库存</button><p role="status">当前库存 {phase === 'ready' ? 28 : 35}</p>{phase === 'ready' && <Answer {...props} />}</>;
    case 'lazy-reveal': return <div className="bal-scroll" tabIndex={0} role="region" aria-label="队列">{Array.from({ length: 18 }, (_, index) => <p key={index}>队列项目 {index + 1}</p>)}<div ref={tail}>{visible && <button onClick={pass}>加载尾项</button>}</div></div>;
    default: return null;
  }
}

const rows = [
  { id: 'T-01', name: '木兰', amount: 4200, state: '已完成' },
  { id: 'T-02', name: '白露', amount: 1100, state: '待处理' },
  { id: 'T-03', name: '远山', amount: 8900, state: '已完成' },
];

export function Data(props: FixtureProps) {
  const { scenario, pass } = props;
  const [order, setOrder] = useState<'none' | 'ascending' | 'descending'>('none');
  const [filtered, setFiltered] = useState(false);
  const [page, setPage] = useState(1);
  const [offset, setOffset] = useState(0);
  const [selection, setSelection] = useState('');
  const view = scenario.id;

  switch (view) {
    case 'table-cell':
    case 'sort-table':
    case 'filter-table':
    case 'pagination': {
      let displayed = filtered ? rows.filter(row => row.state === '待处理') : [...rows];
      if (order !== 'none') displayed.sort((a, b) => order === 'descending' ? b.amount - a.amount : a.amount - b.amount);
      if (view === 'pagination') displayed = displayed.slice((page - 1) * 2, page * 2);
      const canPass = (id: string) => (view === 'sort-table' && id === 'T-03' && order === 'descending') || (view === 'filter-table' && id === 'T-02' && filtered) || (view === 'pagination' && id === 'T-03' && page === 2);
      return <>{view === 'filter-table' && <label className="bal-choice"><input type="checkbox" checked={filtered} onChange={event => setFiltered(event.target.checked)} /> 只显示待处理</label>}
        <table><caption>项目费用</caption><thead><tr><th scope="col">编号</th><th scope="col">项目</th><th scope="col" aria-sort={view === 'sort-table' ? order : undefined}>{view === 'sort-table' ? <button onClick={() => setOrder(order === 'descending' ? 'ascending' : 'descending')}>金额排序</button> : '预算'}</th><th scope="col">状态</th>{view !== 'table-cell' && <th scope="col">操作</th>}</tr></thead><tbody>
          {displayed.map(row => <tr key={row.id}><th scope="row">{row.id}</th><td>{row.name}</td><td>{row.amount}</td><td>{row.state}</td>{view !== 'table-cell' && <td><button onClick={() => { setSelection(row.id); if (canPass(row.id)) pass(); }}>选择</button></td>}</tr>)}
        </tbody></table>
        {selection && <p>已选择 {selection}</p>}
        {view === 'table-cell' && <Answer {...props} />}
        {view === 'pagination' && <nav aria-label="表格分页"><button aria-current={page === 1 ? 'page' : undefined} onClick={() => setPage(1)}>第 1 页</button><button aria-current={page === 2 ? 'page' : undefined} onClick={() => setPage(2)}>第 2 页</button></nav>}
      </>;
    }
    case 'virtual-list': return <div className="bal-scroll bal-virtual" tabIndex={0} role="region" aria-label="库存列表" onScroll={event => setOffset(Math.floor(event.currentTarget.scrollTop / 44))}>
      <div style={{ height: 100 * 44, position: 'relative' }}>{Array.from({ length: Math.min(9, 100 - offset) }, (_, index) => {
        const number = offset + index + 1;
        const id = `SKU-${String(number).padStart(3, '0')}`;
        return <button key={id} style={{ position: 'absolute', top: (number - 1) * 44, left: 8 }} onClick={() => { setSelection(id); if (number === 75) pass(); }} aria-pressed={selection === id}>{id}</button>;
      })}</div>
    </div>;
    case 'nested-row': return <><table><caption>调拨记录</caption><thead><tr><th>编号</th><th>详情</th></tr></thead><tbody><tr><th scope="row">T-02</th><td><details><summary>库位详情</summary>库位 B-12</details></td></tr></tbody></table><Answer {...props} /></>;
    case 'definition-list': return <><dl><dt>服务状态</dt><dd>有效</dd><dt>服务等级</dt><dd>Gold</dd><dt>队列</dt><dd>AP-2</dd></dl><Answer {...props} /></>;
    case 'dom-order': return <><div className="bal-tiles bal-reverse"><article>东区</article><article>西区</article></div><Answer {...props} /></>;
    case 'bulk-selection': return <CheckForm label="批量归档" button="批量归档" check={data => data.getAll('record').join(',') === 'T-01,T-03'} pass={pass}><fieldset><legend>待归档记录</legend><Choices name="record" options={rows.map(row => row.id)} type="checkbox" /></fieldset></CheckForm>;
    case 'calendar-grid': return <table><caption>2027 年 3 月预约</caption><thead><tr>{['周三', '周四', '周五'].map(day => <th key={day}>{day}</th>)}</tr></thead><tbody><tr><td><button onClick={() => setSelection('3 月 17 日')}>17 日</button></td><td><button disabled>18 日 已满</button></td><td><button onClick={pass}>19 日</button></td></tr></tbody></table>;
    default: return null;
  }
}
