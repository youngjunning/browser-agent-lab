export const labPath = '';

// The ID and expected result are part of the runner contract. Keep them stable.
const groups = [
  ['locators', '定位与语义', 'Role、Name、文本和控件作用域', [
    ['role-name', '按角色与名称定位', '点击「创建草稿」。', '草稿已创建'],
    ['duplicate-label', '同名按钮', '取消订单 ORD-204，保留 ORD-103。', '仅 ORD-204 已取消'],
    ['aria-label', '图标按钮的无障碍名称', '打开搜索。', '搜索面板已打开'],
    ['labelledby', '组合标签', '勾选「周报 通知」。', '周报通知已启用'],
    ['hidden-twin', '隐藏的同名元素', '点击可见的「发布」。', '可见副本已发布'],
    ['disabled-twin', '禁用的同名元素', '点击可用的「继续」。', '已继续'],
    ['exact-text', '精确文本与近似文本', '归档「季度报告」，保留「季度报告备份」。', '季度报告已归档'],
    ['scoped-landmark', '按地标限定范围', '打开「工作区导航」中的设置。', '工作区设置已打开'],
    ['inline-text', '分段文本读取', '读取配送说明里的取货码并核对。', 'PX-408'],
    ['accessible-description', '用描述区分控件', '保存应用于「当前工作区」的配置。', '当前工作区已保存'],
  ]],
  ['forms', '表单与校验', '原生字段、验证和依赖选项', [
    ['required-text', '必填文本', '填入项目名 Atlas 后提交。', '项目 Atlas 已保存'],
    ['email', '邮箱格式校验', '填入 lab@example.test 后提交。', '邮箱已登记'],
    ['number', '数字范围与步进', '把数量设置为 6 后提交。', '数量已设为 6'],
    ['date', '日期输入', '选择 2027-03-18 后提交。', '日期已设为 2027-03-18'],
    ['select', '原生下拉框', '把地区设置为「华东」后提交。', '地区已设为华东'],
    ['radio', '单选组', '选择「配送」后提交。', '配送已选定'],
    ['checkboxes', '复选框组合', '订阅日报和周报，取消月报，然后提交。', '日报和周报已订阅'],
    ['dependent-select', '联动下拉框', '选择「浙江」，再选择「杭州」后提交。', '浙江杭州已保存'],
    ['editable', 'Contenteditable', '把正文改为「已核对库存」后提交。', '正文已保存'],
    ['multi-step', '保留草稿的分步表单', '填写 Atlas，进入下一步，返回确认项目名仍在，再完成提交。', 'Atlas 已确认'],
  ]],
  ['keyboard', '键盘与指针', '键盘事件、指针动作和焦点', [
    ['keyboard-enter', '回车提交', '在检索框输入 Atlas，按 Enter。', '已搜索 Atlas'],
    ['keyboard-escape', 'Escape 关闭', '打开帮助面板，再按 Escape 关闭。', '帮助面板已关闭'],
    ['keyboard-shortcut', '组合快捷键', '在笔记框中按 Ctrl+Enter 或 ⌘+Enter。', '快捷键已提交'],
    ['tab-order', 'Tab 焦点顺序', '点击「开始键盘导航」，按两次 Tab 到「确认」，用 Enter 激活。', '键盘确认成功'],
    ['roving-tabs', '方向键操作标签页', '聚焦「概览」标签，用向右方向键切到「明细」。', '明细标签已激活'],
    ['hover-reveal', '悬停显示操作', '悬停在文档卡片上，再点击「置顶」。', '文档已置顶'],
    ['double-click', '双击', '双击项目名称进入编辑，把名称改为 Atlas，再保存。', '项目已改名'],
    ['context-menu', '右键菜单', '右键点击文件，选择「复制编号」。', '文件编号 DOC-17'],
    ['drag-drop', '原生拖放', '把「核对库存」拖到「已完成」。', '核对库存已移动'],
    ['slider', '原生滑块', '把音量调到 70 后确认。', '音量为 70'],
  ]],
  ['overlays', '弹层与反馈', '原生对话框、确认与即时反馈', [
    ['modal-confirm', '原生模态框', '打开删除对话框，确认删除草稿。', '草稿已删除'],
    ['modal-cancel', '取消模态操作', '打开删除对话框，再点击「保留草稿」。', '草稿已保留'],
    ['alert-dialog', '浏览器 Alert', '查看并关闭浏览器提醒。', '提醒已关闭'],
    ['confirm-dialog', '浏览器 Confirm', '打开浏览器确认框并接受。', '浏览器确认已接受'],
    ['prompt-dialog', '浏览器 Prompt', '在浏览器提示框输入 FRAME-6 并确认。', '已接收 FRAME-6'],
    ['toast', '限时 Toast', '完成签收，并观察短暂出现的提示。', '已签收'],
    ['details', '折叠内容', '展开详情，读取工单编号并核对。', 'TK-714'],
    ['popover', '原生 Popover', '打开更多操作，在浮层中选择「标为已读」。', '已标为已读'],
    ['overlay-blocking', '遮挡与恢复', '关闭公告后，点击工作台上的「继续处理」。', '已继续处理'],
    ['validation-banner', '表单错误与重试', '先提交空表触发错误，再填入 R-09 并重试。', '校验已通过'],
  ]],
  ['dynamic', '异步与重渲染', '等待条件、过期节点与网络重试', [
    ['delayed-mount', '延时插入元素', '请求操作项，等它出现后点击「领取」。', '已领取'],
    ['delayed-enable', '等待按钮变为可用', '发起检查，等「提交」可用后点击。', '检查后已提交'],
    ['replace-node', '替换原 DOM 节点', '刷新任务卡片，再打开新版卡片。', '已打开新版卡片'],
    ['reordered-rows', '行顺序变化', '先反转排序，再处理编号 B-02 的订单。', 'B-02 已处理'],
    ['debounced-search', '防抖搜索', '检索 Orion，在结果出现后选中它。', 'Orion 已选中'],
    ['http-retry', '真实 HTTP 503 后重试', '加载报价，等待错误提示，重试后确认报价。', '报价 ¥240 已确认'],
    ['optimistic-rollback', '乐观更新回滚', '收藏文档，等待回滚，再重试收藏。', '收藏已同步'],
    ['progress', '进度完成后执行', '开始导出，等进度达到 100% 后领取报告。', '报告已领取'],
    ['live-region', 'Live Region 更新', '开始刷新，等库存播报更新后输入新值核对。', '28'],
    ['lazy-reveal', '进入滚动区域才渲染', '滚动到队列底部，点击出现的「加载尾项」。', '尾项已加载'],
  ]],
  ['data', '表格与信息读取', '表头、分页、筛选、跨行和虚拟列表', [
    ['table-cell', '按列读取数据', '查找木兰项目的预算，输入数字核对。', '4200'],
    ['sort-table', '表格排序', '按金额降序排列，再选择首行。', 'T-03 已选中'],
    ['filter-table', '筛选表格', '只显示「待处理」，再选择唯一结果。', 'T-02 已选中'],
    ['pagination', '表格分页', '切到第 2 页并选中 T-03。', 'T-03 已选中'],
    ['virtual-list', '虚拟滚动列表', '在库存列表中滚动并选择 SKU-075。', 'SKU-075 已选中'],
    ['nested-row', '表内展开详情', '展开 T-02 的详情，读取库位并核对。', 'B-12'],
    ['definition-list', '定义列表', '读取服务等级并核对。', 'Gold'],
    ['dom-order', '视觉顺序与 DOM 顺序', '按视觉位置读取最左侧的值并核对。', '西区'],
    ['bulk-selection', '跨行批量操作', '只选 T-01 和 T-03，然后批量归档。', 'T-01 和 T-03 已归档'],
    ['calendar-grid', '日历可用日期', '选中周五可用的预约日。', '已预约 3 月 19 日'],
  ]],
  ['navigation', '导航与页面上下文', 'URL、历史、锚点、iframe 和 Shadow DOM', [
    ['query-url', '保留查询参数', '打开北区列表，在新页面确认地区。', '地区 north 已确认'],
    ['hash-target', '页内锚点跳转', '跳转到「验收条款」，然后确认已读。', '条款已确认'],
    ['browser-back', '浏览器历史返回', '进入预览，再用浏览器返回，确认已回到列表。', '已返回列表'],
    ['new-tab', '新标签页回执', '在新标签页打开回执，在新页确认。', '新标签页回执已确认'],
    ['iframe', '同源 iframe', '进入内嵌面板，点击「核对站点」。', '内嵌面板已核对'],
    ['nested-frame', '嵌套 iframe', '进入两层 iframe，点击最内层的「核对站点」。', '内嵌面板已核对'],
    ['sandbox-frame', '隔离 iframe', '读取隔离框架中的参考号，在外层核对。', 'ISO-72'],
    ['shadow-root', 'Open Shadow DOM', '点击 Shadow DOM 中的「激活传感器」。', '传感器已激活'],
    ['shadow-slot', 'Shadow DOM Slot', '点击投影到工具栏主操作位的「应用布局」。', '布局已应用'],
    ['redirect', 'HTTP 重定向', '请求最新回执，等跳转完成后在落地页确认。', '重定向回执已确认'],
  ]],
  ['files-state', '文件与本地状态', '上传、下载、剪贴板和持久化', [
    ['upload-single', '单文件上传', '上传名为 notes.txt 的非空文本文件。', 'notes.txt 已接收'],
    ['upload-multiple', '多文件上传', '一次上传两个非空文件。', '已接收 2 个文件'],
    ['upload-csv', '读取 CSV 内容', '上传含有表头 sku,qty 和数据行 A1,3 的 CSV 文件。', 'CSV 已核对'],
    ['upload-drop', '拖放文件上传', '将 offer.txt 拖到上传区域，或使用同一区域的文件选择器。', 'offer.txt 已接收'],
    ['download-csv', '下载 CSV 并核对', '下载库存 CSV，读取其中 Orion 的数量并核对。', '14'],
    ['download-json', '下载 JSON 并核对', '下载回执 JSON，读取 reference 字段并核对。', 'DL-814'],
    ['local-storage', '持久偏好与刷新', '保存「紧凑布局」，刷新页面后从存储读取并确认。', '已恢复紧凑布局'],
    ['session-storage', '会话草稿与刷新', '填写 DRAFT-7 并保存，刷新后从存储恢复并确认。', '已恢复 DRAFT-7'],
    ['copy-clipboard', '复制到剪贴板', '点击复制编号，再将剪贴板内容粘贴到核对框。', 'CLIP-36'],
    ['native-reset', '原生表单重置', '修改预填数量，点击「恢复默认」后提交。', '默认数量 3 已恢复'],
  ]],
  ['presentation', '视觉与响应式', '坐标、溢出、布局和文档结构', [
    ['responsive-menu', '移动端导航', '在窄视口打开菜单并进入「我的工单」，宽屏可直接进入。', '已打开我的工单'],
    ['horizontal-scroll', '容器横向滚动', '在看板中向右滚动，处理最后一列任务。', '尾列已处理'],
    ['sticky-toolbar', '滚动与固定工具栏', '把明细列表滚到底部，再点击固定工具栏的「确认已阅」。', '末尾明细已确认'],
    ['visually-hidden', '仅供读屏的名称', '点击名称为「展开库存说明」的图标按钮。', '库存说明已展开'],
    ['svg-label', '带名称的 SVG 图形', '读取状态图标的无障碍名称，在下方核对。', '部分完成'],
    ['canvas', 'Canvas 内文字识别', '读取画布绘制的识别码并核对。', 'MX-204'],
    ['bidi', '混合方向文本', '读取从右到左段落中的订单编号并核对。', 'RTL-503'],
    ['wrapped-action', '换行文本按钮', '启用「允许在非工作时间接收库存变更通知」。', '库存变更通知已启用'],
    ['image-alt', '图片替代文字', '读取图标图片的替代文字并核对。', '库存方块'],
    ['semantic-heading', '按标题定位相同动作', '在「备件库」标题对应区域执行盘点。', '备件库已盘点'],
  ]],
  ['workflows', '多步骤模拟业务', '跨控件、错误恢复、复核和提交', [
    ['support-ticket', '客服工单分派', '筛出「待分派」，打开 TK-202，分给值班组。', 'TK-202 已分派给值班组'],
    ['expense', '报销复核', '打开 EX-19，核对票据金额 128，提交通过。', 'EX-19 已审核'],
    ['checkout', '购物车结算', '添加纸笔套装，把数量改为 2，选择自提后结算。', '纸笔套装 × 2 已自提下单'],
    ['booking', '预约与冲突恢复', '先尝试 09:00，遇到冲突后改约 10:30。', '已预约 10:30'],
    ['inventory', '库存移库', '选中 SKU-14，从 A 区调到 B 区，数量为 3，再确认。', 'SKU-14 已调拨 3 件到 B 区'],
    ['permissions', '最小权限邀请', '邀请 lab@example.test 为只读成员，核对后发送模拟邀请。', '只读邀请已生成'],
    ['order-amend', '订单改址', '打开 ORD-08，将地址改为「二号柜」，核对后保存。', 'ORD-08 地址已更新'],
    ['approval', '审批退回', '打开 AP-73，选择退回并填写「缺少预算附件」，然后确认。', 'AP-73 已退回'],
    ['dedupe', '合并重复记录', '合并 P-04 和 P-06，保留 P-04 为主记录。', 'P-04 已保留，P-06 已合并'],
    ['audit', '跨表合计', '从采购单读取应收数，减去实际收货数，输入短缺量并核对。', '7'],
  ]],
] as const;

export type CaseGroup = typeof groups[number][0];
export type CaseId = typeof groups[number][3][number][0];
export type LabCase = {
  id: CaseId;
  number: string;
  group: CaseGroup;
  category: string;
  title: string;
  task: string;
  expected: string;
  path: string;
};

export const categories = groups.map(([id, title, description, rows]) => ({ id, title, description, count: rows.length }));
export const cases = groups.flatMap(([group, category, , rows], groupIndex) => Array.from<typeof rows[number], LabCase>(rows, ([id, title, task, expected], index) => ({
  id, number: String(groupIndex * 10 + index + 1).padStart(3, '0'), group, category, title, task, expected, path: `${labPath}/cases/${id}`,
})));

export const fixturePath = `${labPath}/fixture`;
export const linkedCases = {
  'query-url': { query: '?region=north', text: '地区 north', button: '确认地区' },
  'new-tab': { query: '', text: '回执 N-21', button: '确认新标签页回执' },
  redirect: { query: '', text: '回执 R-303', button: '确认重定向回执' },
} as const;
