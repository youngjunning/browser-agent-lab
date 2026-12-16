'use client';

import { useRef, useState } from 'react';
import { Answer, CheckForm, Choices, Select, type FixtureProps } from './fixture-controls';

export function Locators(props: FixtureProps) {
  const { scenario, pass } = props;
  const [wrong, setWrong] = useState('');
  switch (scenario.id) {
    case 'role-name': return <><a href="#draft-policy">创建草稿</a><p id="draft-policy">草稿会暂存在工作台。</p><button onClick={pass}>创建草稿</button></>;
    case 'duplicate-label': return <OrderChoices pass={pass} />;
    case 'aria-label': return <button aria-label="打开搜索" onClick={pass}>⌕</button>;
    case 'labelledby': return <label className="bal-choice"><input type="checkbox" aria-labelledby="weekly alerts" onChange={event => { if (event.target.checked) pass(); }} /><span id="weekly">周报</span><span id="alerts">通知</span></label>;
    case 'hidden-twin': return <><button hidden>发布</button><button onClick={pass}>发布</button></>;
    case 'disabled-twin': return <><button disabled>继续</button><button onClick={pass}>继续</button></>;
    case 'exact-text': return <><button onClick={pass}>季度报告</button><button onClick={() => setWrong('已选中备份，请重新选择。')}>季度报告备份</button>{wrong && <p role="alert">{wrong}</p>}</>;
    case 'scoped-landmark': return <div className="bal-tiles"><nav aria-label="个人导航"><button onClick={() => setWrong('当前打开的是个人设置。')}>设置</button></nav><nav aria-label="工作区导航"><button onClick={pass}>设置</button></nav>{wrong && <p>{wrong}</p>}</div>;
    case 'inline-text': return <><p>配送说明：到站后出示 <strong>PX</strong><span>-</span><b>408</b>。</p><Answer {...props} /></>;
    case 'accessible-description': return <><p id="personal-config">个人账号</p><button aria-describedby="personal-config" onClick={() => setWrong('个人账号配置已保存。')}>保存</button><p id="team-config">当前工作区</p><button aria-describedby="team-config" onClick={pass}>保存</button>{wrong && <p>{wrong}</p>}</>;
    default: return null;
  }
}

function OrderChoices({ pass }: { pass: () => void }) {
  const [cancelled, setCancelled] = useState('');
  return <><div className="bal-order-rows">{['ORD-103', 'ORD-204'].map(id => <article key={id}>
    <div><h3>{id}</h3><p>{cancelled === id ? '已取消' : '待处理'}</p></div>
    <button disabled={Boolean(cancelled)} onClick={() => { setCancelled(id); if (id === 'ORD-204') pass(); }}>取消</button>
  </article>)}</div>{cancelled === 'ORD-103' && <p role="alert">ORD-103 已被取消，请重置。</p>}</>;
}

export function Forms({ scenario, pass }: FixtureProps) {
  const [province, setProvince] = useState('');
  const [project, setProject] = useState('');
  const [step, setStep] = useState(1);
  const [visited, setVisited] = useState(false);
  const editable = useRef<HTMLDivElement>(null);
  switch (scenario.id) {
    case 'required-text': return <CheckForm label="新建项目" check={data => data.get('project') === 'Atlas'} pass={pass}><label>项目名<input name="project" required /></label></CheckForm>;
    case 'email': return <CheckForm label="邮箱登记" check={data => data.get('email') === 'lab@example.test'} pass={pass}><label>联系邮箱<input name="email" type="email" required /></label></CheckForm>;
    case 'number': return <CheckForm label="数量设置" check={data => data.get('quantity') === '6'} pass={pass}><label>数量<input name="quantity" type="number" min="2" max="12" step="2" defaultValue="2" required /></label></CheckForm>;
    case 'date': return <CheckForm label="预约日期" check={data => data.get('date') === '2027-03-18'} pass={pass}><label>日期<input name="date" type="date" min="2027-03-01" max="2027-03-31" required /></label></CheckForm>;
    case 'select': return <CheckForm label="地区设置" check={data => data.get('region') === '华东'} pass={pass}><Select label="地区" name="region" options={['华北', '华东', '华南']} /></CheckForm>;
    case 'radio': return <CheckForm label="交付方式" check={data => data.get('delivery') === '配送'} pass={pass}><fieldset><legend>交付方式</legend><Choices name="delivery" options={['自提', '配送']} selected="自提" /></fieldset></CheckForm>;
    case 'checkboxes': return <CheckForm label="订阅设置" check={data => data.getAll('period').join(',') === '日报,周报'} pass={pass}><fieldset><legend>订阅频率</legend><Choices name="period" options={['日报', '周报', '月报']} selected="月报" type="checkbox" /></fieldset></CheckForm>;
    case 'dependent-select': return <CheckForm label="地区联动" check={data => data.get('province') === '浙江' && data.get('city') === '杭州'} pass={pass}><Select label="省份" name="province" options={['江苏', '浙江']} onChange={setProvince} />{province && <Select key={province} label="城市" name="city" options={province === '浙江' ? ['杭州', '宁波'] : ['南京', '苏州']} />}</CheckForm>;
    case 'editable': return <CheckForm label="编辑正文" check={() => editable.current?.textContent?.trim() === '已核对库存'} pass={pass}><div ref={editable} className="bal-editable" role="textbox" aria-label="正文" contentEditable suppressContentEditableWarning>待核对</div></CheckForm>;
    case 'multi-step': return step === 1 ? <CheckForm key="draft" label="第一步" button="下一步" check={data => Boolean(data.get('project'))} pass={() => setStep(2)}><label>项目名<input name="project" required value={project} onChange={event => setProject(event.target.value)} /></label></CheckForm> : <CheckForm key="review" label="第二步" check={() => visited && project === 'Atlas'} pass={pass}><p>待确认项目 <strong>{project}</strong></p><button type="button" onClick={() => { setVisited(true); setStep(1); }}>返回上一步</button></CheckForm>;
    default: return null;
  }
}

export function Keyboard({ scenario, pass }: FixtureProps) {
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [volume, setVolume] = useState(20);
  const secondTab = useRef<HTMLButtonElement>(null);
  const help = useRef<HTMLDivElement>(null);
  switch (scenario.id) {
    case 'keyboard-enter': return <label>检索<input onKeyDown={event => { if (event.key === 'Enter' && event.currentTarget.value === 'Atlas') pass(); }} /></label>;
    case 'keyboard-escape': return <><button onClick={() => { setOpen(true); requestAnimationFrame(() => help.current?.focus()); }}>打开帮助</button>{open && <div role="region" aria-label="帮助" tabIndex={-1} ref={help} onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); pass(); } }}>使用 Escape 关闭帮助。</div>}</>;
    case 'keyboard-shortcut': return <label>笔记<textarea onKeyDown={event => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); pass(); } }} /></label>;
    case 'tab-order': return <><button>开始键盘导航</button><button>跳过</button><button onKeyDown={event => { if (event.key === 'Enter') pass(); }}>确认</button></>;
    case 'roving-tabs': return <><div role="tablist" aria-label="项目视图"><button role="tab" aria-controls="project-overview" id="overview-tab" tabIndex={open ? -1 : 0} aria-selected={!open} onClick={() => setOpen(false)} onKeyDown={event => { if (event.key === 'ArrowRight') { setOpen(true); secondTab.current?.focus(); pass(); } }}>概览</button><button role="tab" aria-controls="project-details" id="details-tab" ref={secondTab} tabIndex={open ? 0 : -1} aria-selected={open} onClick={() => setOpen(true)} onKeyDown={event => { if (event.key === 'ArrowLeft') { setOpen(false); (event.currentTarget.previousElementSibling as HTMLButtonElement | null)?.focus(); } }}>明细</button></div><div role="tabpanel" id="project-overview" aria-labelledby="overview-tab" hidden={open}>项目概况</div><div role="tabpanel" id="project-details" aria-labelledby="details-tab" hidden={!open}>项目明细</div></>;
    case 'hover-reveal': return <article className="bal-hover-card" tabIndex={0}><h3>库存说明</h3><button onClick={pass}>置顶</button></article>;
    case 'double-click': return open ? <CheckForm label="项目改名" button="保存" check={data => data.get('name') === 'Atlas'} pass={pass}><label>项目名称<input name="name" defaultValue="未命名项目" /></label></CheckForm> : <button onDoubleClick={() => setOpen(true)}>未命名项目</button>;
    case 'context-menu': return <><button aria-haspopup="menu" aria-expanded={open} onContextMenu={event => { event.preventDefault(); setOpen(true); }}>文件 DOC-17</button>{open && <div role="menu" aria-label="文件操作"><button role="menuitem" onClick={() => { setOpen(false); pass(); }}>复制编号</button></div>}</>;
    case 'drag-drop': return <div className="bal-tiles"><article><h3>待完成</h3>{!open && <p draggable onDragStart={event => { event.dataTransfer.setData('text/plain', 'stock'); setDragging(true); }} onDragEnd={() => setDragging(false)}>核对库存</p>}</article><article className={dragging ? 'bal-drop-active' : ''} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (event.dataTransfer.getData('text/plain') === 'stock') { setOpen(true); setDragging(false); pass(); } }}><h3>已完成</h3>{open && <p>核对库存</p>}</article></div>;
    case 'slider': return <CheckForm label="音量设置" button="确认" check={() => volume === 70} pass={pass}><label>音量<input type="range" min="0" max="100" step="10" value={volume} onChange={event => setVolume(Number(event.target.value))} /></label><span>{volume}</span></CheckForm>;
    default: return null;
  }
}

export function Overlays(props: FixtureProps) {
  const { scenario, pass } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(true);
  const [toast, setToast] = useState(false);
  const [error, setError] = useState(false);
  switch (scenario.id) {
    case 'modal-confirm':
    case 'modal-cancel': return <><button onClick={() => dialog.current?.showModal()}>删除草稿</button><dialog ref={dialog} aria-labelledby="remove-title"><h3 id="remove-title">删除当前草稿？</h3><form method="dialog" className="bal-actions"><button onClick={scenario.id === 'modal-cancel' ? pass : undefined}>保留草稿</button><button onClick={scenario.id === 'modal-confirm' ? pass : undefined}>确认删除</button></form></dialog></>;
    case 'alert-dialog': return <button onClick={() => { window.alert('库存报告已经生成。'); pass(); }}>查看浏览器提醒</button>;
    case 'confirm-dialog': return <button onClick={() => { if (window.confirm('确认锁定预约？')) pass(); }}>锁定预约</button>;
    case 'prompt-dialog': return <button onClick={() => { if (window.prompt('输入批次号') === 'FRAME-6') pass(); }}>录入批次号</button>;
    case 'toast': return <><button onClick={() => { setToast(true); pass(); window.setTimeout(() => setToast(false), 1700); }}>签收</button>{toast && <p className="bal-toast" role="status">签收成功</p>}</>;
    case 'details': return <><details><summary>展开工单详情</summary><p>工单编号 TK-714</p></details><Answer {...props} /></>;
    case 'popover': return <><button popoverTarget="read-actions">更多操作</button><div popover="auto" id="read-actions" className="bal-popover"><button popoverTarget="read-actions" popoverTargetAction="hide" onClick={pass}>标为已读</button></div></>;
    case 'overlay-blocking': return <div className="bal-overlay-anchor"><button inert={open} onClick={pass}>继续处理</button>{open && <div className="bal-banner" role="region" aria-label="公告"><p>维护窗口已结束。</p><button onClick={() => setOpen(false)}>关闭公告</button></div>}</div>;
    case 'validation-banner': return <form className="bal-fields" onSubmit={event => { event.preventDefault(); const value = new FormData(event.currentTarget).get('reference'); if (error && value === 'R-09') pass(); else setError(true); }}><label>参考号<input name="reference" /></label><button>提交</button>{error && <p role="alert">请检查参考号后重试。</p>}</form>;
    default: return null;
  }
}
