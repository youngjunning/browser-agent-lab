'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fixturePath, linkedCases } from './cases';
import { Answer, CheckForm, type FixtureProps } from './fixture-controls';

function Frame({ nested, pass }: { nested: boolean; pass: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    function receive(event: MessageEvent) {
      const source = nested ? frame.current?.contentDocument?.querySelector('iframe')?.contentWindow : frame.current?.contentWindow;
      if (event.origin === location.origin && event.source === source && event.data === 'browser-agent-lab:frame-checked') pass();
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [nested, pass]);
  return <iframe ref={frame} title={nested ? '外层框架' : '内嵌控制台'} src={`${fixturePath}/${nested ? 'outer-frame' : 'frame'}`} />;
}

function ShadowPanel({ slotted, pass }: { slotted: boolean; pass: () => void }) {
  const [shadow, setShadow] = useState<ShadowRoot | null>(null);
  return <><div ref={node => {
    if (node && !node.shadowRoot) setShadow(node.attachShadow({ mode: 'open' }));
  }}>{slotted && <button slot="primary" onClick={pass}>应用布局</button>}</div>{shadow && createPortal(slotted ? <><span>工具栏主操作位 </span><slot name="primary" /></> : <button onClick={pass}>激活传感器</button>, shadow)}</>;
}

export function Navigation(props: FixtureProps & { receipt: boolean }) {
  const { scenario, pass, receipt } = props;
  const [historical, setHistorical] = useState(false);
  const [onPreview, setOnPreview] = useState(false);
  switch (scenario.id) {
    case 'query-url':
    case 'new-tab':
    case 'redirect': {
      const destination = linkedCases[scenario.id];
      if (receipt) return <><p>{destination.text}</p><button onClick={pass}>{destination.button}</button></>;
      if (scenario.id === 'redirect') return <a href={`${fixturePath}/redirect`}>请求最新回执</a>;
      return <a href={`${scenario.path}/receipt${destination.query}`} target={scenario.id === 'new-tab' ? '_blank' : undefined} rel="noopener">{scenario.id === 'new-tab' ? '打开回执（新标签页）' : '打开北区列表'}</a>;
    }
    case 'hash-target': return <><a href="#fixture-terms">跳转到验收条款</a><div className="bal-scroll" tabIndex={0} aria-label="条款文档"><p>项目说明</p><div className="bal-spacer" /><section id="fixture-terms"><h3>验收条款</h3><button onClick={() => { if (location.hash === '#fixture-terms') pass(); }}>确认已读</button></section></div></>;
    case 'browser-back': return onPreview ? <article><h3>预览记录 PV-22</h3><p>预览模式</p></article> : <><p>记录列表</p><button onClick={() => {
      window.history.pushState(null, '', '#preview');
      setOnPreview(true);
      window.addEventListener('popstate', () => { setOnPreview(false); setHistorical(true); }, { once: true });
    }}>进入预览</button>{historical && <button onClick={pass}>确认已回到列表</button>}</>;
    case 'iframe': return <Frame nested={false} pass={pass} />;
    case 'nested-frame': return <Frame nested pass={pass} />;
    case 'sandbox-frame': return <><iframe title="隔离参考页" sandbox="" srcDoc={'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><body><p>参考号 ISO-72</p></body></html>'} /><Answer {...props} /></>;
    case 'shadow-root': return <ShadowPanel slotted={false} pass={pass} />;
    case 'shadow-slot': return <ShadowPanel slotted pass={pass} />;
    default: return null;
  }
}

export function storageKeyFor(id: string) {
  return `browser-agent-lab:v1:${id}`;
}

export function Files(props: FixtureProps) {
  const { scenario, pass } = props;
  const [note, setNote] = useState('');
  const [stored, setStored] = useState('');
  const savedHere = useRef(false);
  const id = scenario.id;
  async function inspect(files: File[]) {
    if (files.length === 0) return;
    setNote(`已选文件 ${files.map(file => file.name).join('、')}`);
    if (files.some(file => file.size === 0)) return;
    if (id === 'upload-multiple' && files.length === 2) pass();
    if (id === 'upload-single' && files.length === 1 && files[0].name === 'notes.txt') pass();
    if (id === 'upload-drop' && files.length === 1 && files[0].name === 'offer.txt') pass();
    if (id === 'upload-csv' && files[0].size < 1024 * 1024) {
      const content = (await files[0].text()).trim().split(/\r?\n/);
      if (content[0] === 'sku,qty' && content.includes('A1,3')) pass();
    }
  }

  switch (id) {
    case 'upload-single':
    case 'upload-multiple':
    case 'upload-csv':
    case 'upload-drop': return <>
      <label className={id === 'upload-drop' ? 'bal-drop-active' : undefined} onDragOver={id === 'upload-drop' ? event => event.preventDefault() : undefined} onDrop={id === 'upload-drop' ? event => { event.preventDefault(); void inspect(Array.from(event.dataTransfer.files)); } : undefined}>
        {id === 'upload-drop' ? '拖放或选择文件' : '选择文件'}<input type="file" multiple={id === 'upload-multiple'} accept={id === 'upload-csv' ? '.csv,text/csv' : id === 'upload-multiple' ? undefined : '.txt,text/plain'} onChange={event => void inspect(Array.from(event.target.files ?? []))} />
      </label>{note && <p role="status">{note}</p>}
    </>;
    case 'download-csv':
    case 'download-json': return <><a download href={`${fixturePath}/${id}`}>{id === 'download-csv' ? '下载库存 CSV' : '下载回执 JSON'}</a><Answer {...props} /></>;
    case 'local-storage':
    case 'session-storage': {
      const value = id === 'local-storage' ? '紧凑布局' : 'DRAFT-7';
      const storage = () => id === 'local-storage' ? window.localStorage : window.sessionStorage;
      return <>
        <CheckForm label="保存设置" button="保存" check={data => data.get('draft') === value} pass={() => { storage().setItem(storageKeyFor(id), value); savedHere.current = true; setNote('已保存，请刷新页面。'); }}>
          {id === 'local-storage' ? <label className="bal-choice"><input type="checkbox" name="draft" value={value} /> 紧凑布局</label> : <label>草稿<input name="draft" required /></label>}
        </CheckForm>
        {note && <p role="status">{note}</p>}
        <button onClick={() => {
          const restored = storage().getItem(storageKeyFor(id));
          if (savedHere.current) setNote('请刷新页面后再恢复。');
          else if (restored) setStored(restored);
          else setNote('没有已保存的数据。');
        }}>从存储恢复</button>
        {stored && <><p>恢复值 {stored}</p><button onClick={stored === value ? pass : undefined}>确认恢复</button></>}
      </>;
    }
    case 'copy-clipboard': return <><p>文件编号 CLIP-36</p><button onClick={async () => {
      try { await navigator.clipboard.writeText('CLIP-36'); setNote('已复制'); }
      catch { setNote('剪贴板不可用'); }
    }}>复制编号</button>{note && <p role="status">{note}</p>}<CheckForm label="粘贴核对" button="核对" check={data => note === '已复制' && data.get('paste') === 'CLIP-36'} pass={pass}><label>核对框<input name="paste" /></label></CheckForm></>;
    case 'native-reset': return <form className="bal-fields" onReset={() => { if (note === '已修改') setNote('已重置'); }} onSubmit={event => { event.preventDefault(); if (note === '已重置' && new FormData(event.currentTarget).get('count') === '3') pass(); }}><label>数量<input type="number" name="count" defaultValue="3" onChange={() => setNote('已修改')} /></label><button type="reset">恢复默认</button><button>提交</button></form>;
    default: return null;
  }
}

export function Presentation(props: FixtureProps) {
  const { scenario, pass } = props;
  const [open, setOpen] = useState(false);
  const [end, setEnd] = useState(false);
  switch (scenario.id) {
    case 'responsive-menu': return <div className="bal-responsive"><button className="bal-menu-toggle" aria-expanded={open} aria-controls="fixture-mobile-menu" onClick={() => setOpen(value => !value)}>打开菜单</button><nav id="fixture-mobile-menu" data-open={open} aria-label="工单导航"><button onClick={pass}>我的工单</button></nav></div>;
    case 'horizontal-scroll': return <div className="bal-scroll bal-horizontal" role="region" tabIndex={0} aria-label="横向看板">{['待处理', '处理中', '待复核', '归档'].map((column, index) => <article key={column}><h3>{column}</h3><p>任务 {index + 1}</p>{index === 3 && <button onClick={pass}>处理尾列任务</button>}</article>)}</div>;
    case 'sticky-toolbar': return <div className="bal-scroll" tabIndex={0} role="region" aria-label="滚动明细" onScroll={event => {
      const pane = event.currentTarget;
      setEnd(pane.scrollHeight - pane.scrollTop - pane.clientHeight < 4);
    }}><div className="bal-sticky"><button disabled={!end} onClick={pass}>确认已阅</button></div>{Array.from({ length: 22 }, (_, index) => <p key={index}>明细 {index + 1}</p>)}</div>;
    case 'visually-hidden': return <><button onClick={() => { setOpen(true); pass(); }}><span aria-hidden="true">ⓘ</span><span className="bal-sr">展开库存说明</span></button>{open && <p>库存每晚按批次校验。</p>}</>;
    case 'svg-label': return <><svg width="42" height="42" viewBox="0 0 42 42" role="img" aria-label="部分完成"><circle cx="21" cy="21" r="17" fill="#d7e4f9" /><path d="M21 4a17 17 0 0 1 0 34z" fill="#265bbb" /></svg><Answer {...props} /></>;
    case 'canvas': return <><canvas width="230" height="72" aria-label="识别码画布" ref={node => {
      const context = node?.getContext('2d');
      if (!context) return;
      context.fillStyle = '#152340'; context.fillRect(0, 0, 230, 72);
      context.fillStyle = '#fff'; context.font = 'bold 28px monospace'; context.fillText('MX-204', 26, 45);
    }} /><Answer {...props} /></>;
    case 'bidi': return <><p dir="rtl" lang="ar">تم تأكيد الطلب <bdi>RTL-503</bdi> اليوم</p><Answer {...props} /></>;
    case 'wrapped-action': return <button className="bal-wrap-button" onClick={pass}>允许在非工作时间接收库存变更通知</button>;
    case 'image-alt': return <><picture><img src={`${fixturePath}/cube`} alt="库存方块" width={48} height={48} /></picture><Answer {...props} /></>;
    case 'semantic-heading': return <div className="bal-tiles"><section aria-labelledby="main-stock"><h3 id="main-stock">主仓库</h3><button onClick={() => setOpen(true)}>盘点</button></section><section aria-labelledby="spare-stock"><h3 id="spare-stock">备件库</h3><button onClick={pass}>盘点</button></section>{open && <p>主仓库已盘点</p>}</div>;
    default: return null;
  }
}
