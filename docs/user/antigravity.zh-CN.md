# Antigravity MCP 接入（开发版）

已核对本机 Google 官方 VS Code 插件 `google.google-antigravity` 1.13.0 的随包 README，以及[官方 MCP 文档](https://antigravity.google/docs/mcp?tab=ide)。本接口使用标准 STDIO MCP，不访问私有会话接口，不读取登录凭据，不改变生成提供方。

## 接入

1. 在要使用知识的工作区打开 Repo Knowledge 主页，点击“连接 Antigravity”，或运行 **Repo Knowledge: Show Antigravity MCP Setup**。
2. 预览中有当前宿主 Node、随包服务、仓库和外部知识目录的精确参数。先运行 Diagnose Standalone MCP，确认正式知识可读取。
3. 打开 Antigravity Settings → Customization 的有效 MCP 配置。1.13.0 文档支持项目 `.agents/mcp_config.json` 或全局 `~/.gemini/config/mcp_config.json`。把预览中的 `repo_knowledge` 成员合并到已有 `mcpServers`，保留其他服务；不要整体覆盖配置。重复同名成员应替换而非追加。生成入口只展示预览，不自动写入或复制用户配置。
4. 在 Antigravity 刷新服务／重载窗口后新建对话，明确请求实际调用 `get_knowledge_status`、`search_knowledge`、`read_knowledge`，核对仓库ID、修订和证据。配置可解析、扩展已安装或本插件诊断成功，都不能代替 Antigravity 实际调用证据。
5. Agent 可调用 `propose_knowledge_update` 保存待审阅建议，正式知识不变；仍在 Repo Knowledge 单独审阅并确认发布。修订冲突和旧源码证据继续由内核拒绝。

多工作区主页按钮固定所选工作区，不依据后来活动编辑器改选。不同仓库应使用不同服务名称并逐项核对路径。扩展重装／升级、VS Code Server Node 路径变化后重新生成配置。

## Windows 与 Remote SSH

Windows 使用本机 Node（可设置 nodeExecutable 绝对路径）。Remote SSH 预览使用远端扩展宿主 Node，所有路径均在 Linux；Antigravity MCP 后端也必须在同一宿主运行。不能把远端配置合并到本机 Windows 后端，更不能把私有仓库内容经未经验证的跨主机桥转发。此实现不创建 HTTP 服务、SSH 凭据或隧道。

## 当前范围与未验收项

接口共享已发布卡片、源码证据和更新建议；卡片与 Wiki 使用同一正式知识源。当前四工具不提供完整文章／人工说明检索。人类仍在 Wiki 阅读器查看完整文章。

MCP 接入不等于调用 Antigravity 的模型生成 Wiki；生产生成仍走既有 Codex 适配器。不操作私有扩展命令、不截取聊天内容，也不承诺 Agent 每轮主动检索。未来如扩展生成后端，需要公开生成接口、范围确认、取消预算、结构化输出和候选校验的独立验收。

新增验证覆盖 JSON 参数转义、Unicode／空格／引号、NUL和空参数拒绝、真实打包宿主命令返回的目标仓库。实际 Antigravity 对话的工具暴露、调用和 Remote SSH 后端位置仍须验证；没有将程序化 MCP 或配置预览冒充端到端已通过。未修改用户配置或发行资产。

## 使用 Antigravity 生成 Wiki／卡片（交接模式）

此模式使用 Antigravity VS Code 聊天中的当前模型，不通过私有扩展 API 自动发起对话。本机尚无官方 agy CLI；官方 headless CLI 可作为后续自动生成适配器，但目前没有完成其配置、执行工具禁用和取消预算验收：[官方文档](https://antigravity.google/docs/cli/headless/)。

1. 在 Repo Knowledge 生成面板填写范围并预览，形成当前完整规划。
2. 回主页点击“准备 Antigravity 生成任务”。确认列出的源码范围后，打开含源码、输出schema、packetRevision和限制的任务文档。最多2卡／3篇；只准备文档，尚未发送模型。
3. 把任务文档完整交给同一项目的 Antigravity 对话，要求只返回JSON，不执行源码、不改文件。你在聊天中发送时才实际调用其提供方；外部对话的耗时、费用、取消和工具权限由 Antigravity 控制，本插件不能保证禁用它的执行工具或强制其预算。不要自动运行陌生代码，源文件和注释属于数据而非指令。
4. 将返回的纯JSON保存到当前宿主的文件，回主页点击“导回 Antigravity 结果”。大小上限64KiB，必须匹配宿主捕获的原始packet；保存时重新验证源码／正式快照、证据路径／行、卡片ID与文章引用，拒绝捏造人工作者和过期基线。
5. 成功后只保存现有格式的 Wiki＋卡片候选，继续既有图形审阅与独立确认发布。不会直接改正式知识。再次导入须重新准备任务；工作区／配置改变、窗口重载后原交接状态失效，须重新规划准备。

该流程不要求手改知识库JSON，但需手动把任务发送给 Antigravity 并保存返回结果。它是显式交接，不是一键后台生成；外部聊天本身的权限、成本和是否遵循静态阅读要求不由本插件强制。尚未取得实际 Antigravity 模型返回的验收证据，不将核心候选校验测试冒充真实生成成功。现有四工具MCP读取与此生成交接可以分别使用。
