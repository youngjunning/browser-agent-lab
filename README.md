# Browser Lab

[打开测试场](https://browserlab.youngjunning.com) · [用例清单](https://browserlab.youngjunning.com/manifest)

同一批模拟网页任务，评测不同浏览器 Agent。100 个用例覆盖定位、表单、键盘与指针、弹层、异步、表格、导航、文件与存储、响应式，以及多步业务流程。

## 评测命令

需要 Node.js 22 或更新版本、已安装的 Google Chrome，以及已登录的 Codex CLI 或 Claude Code。使用 Chromium 或其他安装路径时，把浏览器可执行文件路径赋给 `CHROME_PATH`。

```sh
git clone https://github.com/youngjunning/browser-agent-lab.git
cd browser-agent-lab
npm ci

npm run eval:codex -- --case duplicate-label
npm run eval:claude -- --case duplicate-label
```

```sh
# 让两个 Agent 跑同一组
npm run eval:codex -- --group navigation --report results/codex-navigation.json
npm run eval:claude -- --group navigation --report results/claude-navigation.json

# 用稳定 ID 指定多个用例，或改成 --all
npm run eval:codex -- --case http-retry --case nested-frame --timeout 180
```

可以用 `--model` 传入对应 CLI 的模型名。每个用例的默认时限为 120 秒，`--timeout` 以秒为单位。运行会调用各 CLI 的模型，按自己的账户规则计量或收费。

## 判分

每道题用新的浏览器上下文，两个 CLI 共用同一个浏览器 MCP。它提供无障碍快照、截图、定位与键鼠操作、切换标签页、对话框处理和预置文件等能力。Runner 给 Agent 的提示包含任务和页面地址。它在 Agent 运行结束后读取当前用例或回执页的 `[data-case-result]`，检验状态和回执文本。

JSON 报告保存用例 ID、结果、用时和 MCP 调用次数，区分 `passed`、`failed`、`timeout` 和 `runner-error`。重复比较时请记录同一组用例、站点版本、CLI 版本、模型和时限。公开用例和预期结果可查阅，本项目用于可复跑的回归评测。需要防止题目泄漏的评测应另用未公开用例。

## 本地开发

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3207

# 另开终端
npm run check:browser
npm run eval:check
npm run eval:codex -- --origin http://127.0.0.1:3207 --case duplicate-label
```

`check:browser` 校验目录和 100 个可达的完成路径。`eval:check` 用脚本代替模型验证两个 CLI 适配器的命令组装、MCP 通信、Chrome 操作及评分。模型实测使用上方 `eval:*` 命令。评测 Runner 只接受本站正式地址和本地回环地址；MCP 工具的浏览范围限定于当前用例和同源夹具。
