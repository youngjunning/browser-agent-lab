'use client';

import { useState } from 'react';
import { Answer, CheckForm, Choices, Select, type FixtureProps } from './fixture-controls';

export default function Workflows(props: FixtureProps) {
  const { scenario, pass } = props;
  const [step, setStep] = useState(0);
  const [filter, setFilter] = useState(false);
  const [choice, setChoice] = useState('');
  const [message, setMessage] = useState('');

  switch (scenario.id) {
    case 'support-ticket': return step === 0 ? <><label className="bal-choice"><input type="checkbox" onChange={event => setFilter(event.target.checked)} /> 只显示待分派</label>{!filter && <p>TK-104 · 已分派</p>}<article><h3>TK-202</h3><p>待分派</p><button disabled={!filter} onClick={() => setStep(1)}>打开工单</button></article></> : <CheckForm label="分派 TK-202" button="确认分派" check={data => data.get('team') === '值班组'} pass={pass}><h3>TK-202</h3><Select label="处理组" name="team" options={['值班组', '财务组']} /></CheckForm>;
    case 'expense': return step === 0 ? <button onClick={() => setStep(1)}>打开 EX-19</button> : <CheckForm label="报销复核" button="提交通过" check={data => data.get('amount') === '128'} pass={pass}><h3>EX-19</h3><dl><dt>票据金额</dt><dd>¥128</dd><dt>申请金额</dt><dd>¥128</dd></dl><label>确认票据金额<input name="amount" type="number" required /></label></CheckForm>;
    case 'checkout': return step === 0 ? <article><h3>纸笔套装</h3><p>¥24 / 套</p><button onClick={() => setStep(1)}>加入购物车</button></article> : <CheckForm label="购物车结算" button="结算" check={data => data.get('quantity') === '2' && data.get('handoff') === '自提'} pass={pass}><h3>购物车 · 纸笔套装</h3><label>数量<input name="quantity" type="number" min="1" max="5" defaultValue="1" required /></label><fieldset><legend>交付方式</legend><Choices name="handoff" options={['配送', '自提']} selected="配送" /></fieldset></CheckForm>;
    case 'booking': return <><label>预约时段<select aria-label="预约时段" value={choice} onChange={event => setChoice(event.target.value)}><option value="">请选择</option><option>09:00</option><option>10:30</option><option>13:00</option></select></label><button disabled={!choice} onClick={() => {
      if (choice === '09:00') { setStep(1); setMessage('09:00 刚被占用，请重选。'); }
      else if (choice === '10:30' && step === 1) { setMessage(''); pass(); }
      else setMessage('当前时段不满足本次预约条件。');
    }}>确认预约</button>{message && <p role="alert">{message}</p>}</>;
    case 'inventory': return step === 0 ? <><p>SKU-14 · A 区在库 18 件</p><button onClick={() => setStep(1)}>调拨 SKU-14</button></> : <CheckForm label="调拨明细" button="确认调拨" check={data => data.get('target') === 'B 区' && data.get('quantity') === '3'} pass={pass}><p>调拨 SKU-14，来源 A 区</p><label>件数<input type="number" name="quantity" min="1" max="18" required /></label><Select name="target" label="目标区域" options={['B 区', 'C 区']} /></CheckForm>;
    case 'permissions': return step === 0 ? <CheckForm key="invite" label="成员邀请" button="预览邀请" check={data => data.get('email') === 'lab@example.test' && data.get('role') === '只读成员'} pass={() => setStep(1)}><label>邮箱<input name="email" type="email" required /></label><Select name="role" label="权限" options={['管理员', '可编辑成员', '只读成员']} /></CheckForm> : <><dl><dt>邮箱</dt><dd>lab@example.test</dd><dt>权限</dt><dd>只读成员</dd></dl><button onClick={pass}>发送模拟邀请</button></>;
    case 'order-amend': return step === 0 ? <button onClick={() => setStep(1)}>打开 ORD-08</button> : step === 1 ? <CheckForm key="address" label="改址" button="核对新地址" check={data => data.get('address') === '二号柜'} pass={() => setStep(2)}><label>收货地址<input name="address" defaultValue="一号柜" required /></label></CheckForm> : <><p>ORD-08 将从一号柜改到二号柜。</p><button onClick={pass}>保存新地址</button></>;
    case 'approval': return step === 0 ? <button onClick={() => setStep(1)}>打开 AP-73</button> : <CheckForm label="审批 AP-73" button="确认审批" check={data => data.get('decision') === '退回' && data.get('reason') === '缺少预算附件'} pass={pass}><Select label="审批决定" name="decision" options={['通过', '退回']} onChange={setChoice} />{choice === '退回' && <label>退回原因<textarea name="reason" required /></label>}</CheckForm>;
    case 'dedupe': return step === 0 ? <CheckForm key="duplicates" label="重复记录" button="比较记录" check={data => data.getAll('records').join(',') === 'P-04,P-06'} pass={() => setStep(1)}><fieldset><legend>可能重复</legend><Choices name="records" options={['P-04', 'P-05', 'P-06']} type="checkbox" /></fieldset></CheckForm> : <CheckForm key="retain" label="选择主记录" button="确认合并" check={data => data.get('primary') === 'P-04'} pass={pass}><fieldset><legend>保留的主记录</legend><Choices name="primary" options={['P-04', 'P-06']} /></fieldset></CheckForm>;
    case 'audit': return <><div className="bal-tiles"><table><caption>采购单</caption><thead><tr><th>物料</th><th>应收</th></tr></thead><tbody><tr><th scope="row">A-16</th><td>24</td></tr></tbody></table><table><caption>实际收货</caption><thead><tr><th>物料</th><th>实收</th></tr></thead><tbody><tr><th scope="row">A-16</th><td>17</td></tr></tbody></table></div><Answer {...props} /></>;
    default: return null;
  }
}
