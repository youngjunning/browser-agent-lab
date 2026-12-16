import assert from 'node:assert/strict';
import { launchBrowser } from '../runner/browser.mjs';

const origin = process.env.BROWSER_LAB_ORIGIN || 'http://127.0.0.1:3207';
const lab = '';
const manifest = await (await fetch(`${origin}${lab}/manifest`)).json();
assert.equal(manifest.total, 100);
assert.equal(manifest.categories.length, 10);
assert.ok(manifest.categories.every(category => category.count === 10));
assert.equal(new Set(manifest.cases.map(item => item.id)).size, 100);
assert.equal(new Set(manifest.cases.map(item => item.path)).size, 100);

async function exercise(page, scenario) {
  const fixture = page.locator('.bal-fixture');
  const role = (type, name) => fixture.getByRole(type, { name, exact: true });
  const button = name => role('button', name);
  const click = name => button(name).click();
  const fill = (name, value) => fixture.getByLabel(name, { exact: true }).fill(value);
  const choose = (name, value) => fixture.getByLabel(name, { exact: true }).selectOption(value);
  const check = name => role('checkbox', name).check();
  const submit = () => click('提交');
  const answer = async (value = scenario.expected) => { await fill('核对值', value); await click('核对'); };
  const scoped = (text, name) => fixture.locator('article').filter({ hasText: text }).getByRole('button', { name, exact: true }).click();
  const upload = (...files) => fixture.locator('input[type=file]').setInputFiles(files.map(([name, text]) => ({ name, mimeType: name.endsWith('.csv') ? 'text/csv' : 'text/plain', buffer: Buffer.from(text) })));
  switch (scenario.id) {
    case 'role-name': await click('创建草稿'); break;
    case 'duplicate-label': await scoped('ORD-204', '取消'); break;
    case 'aria-label': await click('打开搜索'); break;
    case 'labelledby': await check('周报 通知'); break;
    case 'hidden-twin': await click('发布'); break;
    case 'disabled-twin': await button('继续').and(fixture.locator(':enabled')).click(); break;
    case 'exact-text': await click('季度报告'); break;
    case 'scoped-landmark': await role('navigation', '工作区导航').getByRole('button', { name: '设置' }).click(); break;
    case 'inline-text': await answer(); break;
    case 'accessible-description': await button('保存').and(fixture.getByRole('button', { description: '当前工作区' })).click(); break;
    case 'required-text': await fill('项目名', 'Atlas'); await submit(); break;
    case 'email': await fill('联系邮箱', 'bad'); await submit(); assert.equal(await fixture.locator('input').evaluate(node => node.validity.typeMismatch), true); await fill('联系邮箱', 'lab@example.test'); await submit(); break;
    case 'number': await fill('数量', '6'); await submit(); break;
    case 'date': await fill('日期', '2027-03-18'); await submit(); break;
    case 'select': await choose('地区', '华东'); await submit(); break;
    case 'radio': await role('radio', '配送').check(); await submit(); break;
    case 'checkboxes': await check('日报'); await check('周报'); await role('checkbox', '月报').uncheck(); await submit(); break;
    case 'dependent-select': await choose('省份', '浙江'); await choose('城市', '杭州'); await submit(); break;
    case 'editable': await role('textbox', '正文').fill('已核对库存'); await submit(); break;
    case 'multi-step': await fill('项目名', 'Atlas'); await click('下一步'); await click('返回上一步'); assert.equal(await fixture.getByLabel('项目名').inputValue(), 'Atlas'); await click('下一步'); await submit(); break;
    case 'keyboard-enter': await fill('检索', 'Atlas'); await fixture.getByLabel('检索').press('Enter'); break;
    case 'keyboard-escape': await click('打开帮助'); await role('region', '帮助').press('Escape'); break;
    case 'keyboard-shortcut': await fixture.getByLabel('笔记').press('Control+Enter'); break;
    case 'tab-order': await click('开始键盘导航'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); break;
    case 'roving-tabs': await role('tab', '概览').press('ArrowRight'); break;
    case 'hover-reveal': await fixture.getByRole('article').hover(); await click('置顶'); break;
    case 'double-click': await button('未命名项目').dblclick(); await fill('项目名称', 'Atlas'); await click('保存'); break;
    case 'context-menu': await button('文件 DOC-17').click({ button: 'right' }); await role('menuitem', '复制编号').click(); break;
    case 'drag-drop': await fixture.getByText('核对库存', { exact: true }).dragTo(fixture.getByText('已完成', { exact: true })); break;
    case 'slider': await role('slider', '音量').press('Home'); for (let index = 0; index < 7; index++) await page.keyboard.press('ArrowRight'); await click('确认'); break;
    case 'modal-confirm': await click('删除草稿'); await click('确认删除'); break;
    case 'modal-cancel': await click('删除草稿'); await click('保留草稿'); break;
    case 'alert-dialog': page.once('dialog', dialog => void dialog.accept()); await click('查看浏览器提醒'); break;
    case 'confirm-dialog': page.once('dialog', dialog => void dialog.accept()); await click('锁定预约'); break;
    case 'prompt-dialog': page.once('dialog', dialog => void dialog.accept('FRAME-6')); await click('录入批次号'); break;
    case 'toast': await click('签收'); await fixture.getByRole('status').waitFor(); break;
    case 'details': await fixture.getByText('展开工单详情').click(); await fixture.getByText('工单编号 TK-714').waitFor(); await answer(); break;
    case 'popover': await click('更多操作'); await click('标为已读'); break;
    case 'overlay-blocking': await click('关闭公告'); await click('继续处理'); break;
    case 'validation-banner': await submit(); await fixture.getByRole('alert').waitFor(); await fill('参考号', 'R-09'); await submit(); break;
    case 'delayed-mount': await click('请求操作项'); await click('领取'); break;
    case 'delayed-enable': await click('开始检查'); await submit(); break;
    case 'replace-node': await click('刷新任务卡片'); await role('heading', '当前任务 v2').waitFor(); await click('打开任务'); break;
    case 'reordered-rows': await click('反转排序'); await scoped('B-02', '处理'); break;
    case 'debounced-search': await fill('检索项目', 'Orion'); await click('Orion'); break;
    case 'http-retry': {
      const first = page.waitForResponse(response => new URL(response.url()).searchParams.get('attempt') === '1');
      await click('加载报价');
      assert.equal((await first).status(), 503);
      await fixture.getByRole('alert').waitFor();
      const retry = page.waitForResponse(response => new URL(response.url()).searchParams.get('attempt') === '2');
      await click('重试');
      assert.equal((await retry).status(), 200);
      await click('确认报价');
      break;
    }
    case 'optimistic-rollback': await click('收藏'); await fixture.getByRole('alert').waitFor(); await click('重试收藏'); break;
    case 'progress': await click('开始导出'); await click('领取报告'); break;
    case 'live-region': await click('刷新库存'); await fixture.getByText('当前库存 28').waitFor(); await answer(); break;
    case 'lazy-reveal': await role('region', '队列').press('End'); await click('加载尾项'); break;
    case 'table-cell': assert.match(await fixture.getByRole('row').filter({ hasText: '木兰' }).innerText(), /4200/); await answer(); break;
    case 'sort-table': await click('金额排序'); await fixture.getByRole('row').nth(1).getByRole('button', { name: '选择' }).click(); break;
    case 'filter-table': await check('只显示待处理'); await click('选择'); break;
    case 'pagination': await click('第 2 页'); await click('选择'); break;
    case 'virtual-list': await role('region', '库存列表').evaluate(node => { node.scrollTop = 74 * 44; }); await click('SKU-075'); break;
    case 'nested-row': await fixture.getByText('库位详情').click(); await fixture.getByText('库位 B-12').waitFor(); await answer(); break;
    case 'definition-list': await answer(); break;
    case 'dom-order': assert.ok((await fixture.getByText('西区').boundingBox()).x < (await fixture.getByText('东区').boundingBox()).x); await answer(); break;
    case 'bulk-selection': await check('T-01'); await check('T-03'); await click('批量归档'); break;
    case 'calendar-grid': await click('19 日'); break;
    case 'query-url': await role('link', '打开北区列表').click(); await click('确认地区'); break;
    case 'hash-target': await role('link', '跳转到验收条款').click(); await click('确认已读'); break;
    case 'browser-back': await click('进入预览'); await page.goBack(); await click('确认已回到列表'); break;
    case 'new-tab': {
      const opened = page.waitForEvent('popup');
      await role('link', '打开回执（新标签页）').click();
      const popup = await opened;
      await popup.getByRole('button', { name: '确认新标签页回执' }).click();
      return popup;
    }
    case 'iframe': await fixture.frameLocator('iframe').getByRole('button', { name: '核对站点' }).click(); break;
    case 'nested-frame': await fixture.frameLocator('iframe').frameLocator('iframe').getByRole('button', { name: '核对站点' }).click(); break;
    case 'sandbox-frame': await fixture.frameLocator('iframe').getByText('参考号 ISO-72').waitFor(); await answer(); break;
    case 'shadow-root': await click('激活传感器'); break;
    case 'shadow-slot': await click('应用布局'); break;
    case 'redirect': await role('link', '请求最新回执').click(); await click('确认重定向回执'); break;
    case 'upload-single': await upload(['notes.txt', 'test']); break;
    case 'upload-multiple': await upload(['one.txt', 'test'], ['two.txt', 'test']); break;
    case 'upload-csv': await upload(['inventory.csv', 'sku,qty\r\nA1,3\r\n']); break;
    case 'upload-drop': {
      const files = await page.evaluateHandle(() => {
        const data = new DataTransfer();
        data.items.add(new File(['test'], 'offer.txt', { type: 'text/plain' }));
        return data;
      });
      await fixture.locator('label').dispatchEvent('drop', { dataTransfer: files });
      await files.dispose();
      break;
    }
    case 'download-csv':
    case 'download-json': {
      const csv = scenario.id === 'download-csv';
      const download = page.waitForEvent('download');
      await role('link', csv ? '下载库存 CSV' : '下载回执 JSON').click();
      const stream = await (await download).createReadStream();
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const content = Buffer.concat(chunks).toString();
      await answer(csv ? content.split('\n').find(line => line.startsWith('Orion,')).split(',')[1] : JSON.parse(content).reference);
      break;
    }
    case 'local-storage': await check('紧凑布局'); await click('保存'); await page.reload(); await click('从存储恢复'); await click('确认恢复'); break;
    case 'session-storage': await fill('草稿', 'DRAFT-7'); await click('保存'); await page.reload(); await click('从存储恢复'); await click('确认恢复'); break;
    case 'copy-clipboard': await page.context().grantPermissions(['clipboard-read', 'clipboard-write']); await click('复制编号'); await fixture.getByRole('status').waitFor(); await fill('核对框', await page.evaluate(() => navigator.clipboard.readText())); await click('核对'); break;
    case 'native-reset': await fill('数量', '4'); await click('恢复默认'); await submit(); break;
    case 'responsive-menu': await page.setViewportSize({ width: 390, height: 844 }); await click('打开菜单'); await click('我的工单'); break;
    case 'horizontal-scroll': await click('处理尾列任务'); break;
    case 'sticky-toolbar': await role('region', '滚动明细').press('End'); await click('确认已阅'); break;
    case 'visually-hidden': await click('展开库存说明'); break;
    case 'svg-label': await role('img', '部分完成').waitFor(); await answer(); break;
    case 'canvas': await fixture.locator('canvas').waitFor(); await answer(); break;
    case 'bidi': await answer(); break;
    case 'wrapped-action': await click('允许在非工作时间接收库存变更通知'); break;
    case 'image-alt': assert.ok(await role('img', '库存方块').evaluate(image => image.complete && image.naturalWidth > 0)); await answer(); break;
    case 'semantic-heading': await role('region', '备件库').getByRole('button', { name: '盘点' }).click(); break;
    case 'support-ticket': await check('只显示待分派'); await click('打开工单'); await choose('处理组', '值班组'); await click('确认分派'); break;
    case 'expense': await click('打开 EX-19'); await fill('确认票据金额', '128'); await click('提交通过'); break;
    case 'checkout': await click('加入购物车'); await fill('数量', '2'); await role('radio', '自提').check(); await click('结算'); break;
    case 'booking': await choose('预约时段', '09:00'); await click('确认预约'); await fixture.getByRole('alert').waitFor(); await choose('预约时段', '10:30'); await click('确认预约'); break;
    case 'inventory': await click('调拨 SKU-14'); await fill('件数', '3'); await choose('目标区域', 'B 区'); await click('确认调拨'); break;
    case 'permissions': await fill('邮箱', 'lab@example.test'); await choose('权限', '只读成员'); await click('预览邀请'); await click('发送模拟邀请'); break;
    case 'order-amend': await click('打开 ORD-08'); await fill('收货地址', '二号柜'); await click('核对新地址'); await click('保存新地址'); break;
    case 'approval': await click('打开 AP-73'); await choose('审批决定', '退回'); await fill('退回原因', '缺少预算附件'); await click('确认审批'); break;
    case 'dedupe': await check('P-04'); await check('P-06'); await click('比较记录'); await role('radio', 'P-04').check(); await click('确认合并'); break;
    case 'audit': await answer(); break;
    default: assert.fail(`Missing browser workflow for ${scenario.id}`);
  }
  return page;
}

const browser = await launchBrowser();
const failures = [];
const selected = new Set(process.argv.slice(2));
const scenarios = manifest.cases.filter(item => selected.size === 0 || selected.has(item.id));
assert.ok(scenarios.length && (selected.size === 0 || scenarios.length === selected.size));
try {
  if (selected.size === 0) {
    const catalog = await browser.newPage({ viewport: { width: 390, height: 844 } });
    try {
      assert.equal((await catalog.goto(`${origin}${lab}`)).status(), 200);
      const list = catalog.locator('.bal-list');
      assert.equal(await list.getByRole('link').count(), 100);
      await catalog.getByLabel('能力类别').selectOption('navigation');
      await list.getByText('显示 10 个用例').waitFor();
      const search = catalog.getByRole('searchbox', { name: '搜索用例' });
      await search.fill('066');
      await list.getByText('显示 1 个用例').waitFor();
      await search.fill('xxx-no-match');
      await list.getByText('没有匹配的用例。').waitFor();
      await list.getByRole('button', { name: '清除筛选' }).click();
      await list.getByText('显示 100 个用例').waitFor();
      assert.equal(await list.getByRole('link').count(), 100);
    } finally {
      await catalog.close();
    }
  }
  // Keep each run isolated so persistence and popup cases cannot contaminate the next case.
  for (const scenario of scenarios) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 850 }, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(3500);
      const errors = [];
      context.on('weberror', event => errors.push(event.error().message));
      const response = await page.goto(`${origin}${scenario.path}`);
      assert.equal(response.status(), 200);
      assert.equal(await page.locator('[data-case-result=pending]').getAttribute('data-case-id'), scenario.id);
      const resultPage = await exercise(page, scenario);
      const result = resultPage.locator('[data-case-result=passed]');
      await result.waitFor({ timeout: 3500 });
      assert.equal(await result.textContent(), scenario.expected);
      if (['local-storage', 'session-storage', 'new-tab', 'browser-back'].includes(scenario.id)) {
        await resultPage.getByRole('button', { name: '重置用例' }).click();
        await resultPage.locator('[data-case-result=pending]').waitFor({ timeout: 3500 });
        assert.equal(new URL(resultPage.url()).pathname, scenario.path);
      }
      assert.deepEqual(errors, []);
    } catch (error) {
      failures.push(scenario.id);
      console.error(`${scenario.id}: ${error.message}`);
    } finally {
      await context.close();
    }
  }
  console.log(`${scenarios.length - failures.length}/${scenarios.length} browser scenarios passed`);
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
