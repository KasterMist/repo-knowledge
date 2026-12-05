# Antigravity MCP 接入（开发版）

2026-12-05：配置预览为5个常用只读工具输出 eager=true；合并 tools 成员后由官方客户端预加载，不自动修改已有配置，写建议工具仍按官方惰性机制调用。可先等待模型／服务就绪并明确只读验证；eager不保证冷启动首轮可靠，首次未暴露和后续成功均应保留。[独立首轮对照与边界](../development/final-gates-2026-12-05.zh-CN.md)。

最新界面实测：官方 VS Code 聊天宿主1.14.0在Remote SSH自编演示中实际调用 status／search_wiki／read_wiki_article，取得正式文章r3、人工说明和current证据，见[验收](../development/antigravity-ide-acceptance.zh-CN.md)。初始会话仍出现过未暴露，不能保证首轮发现；应核对实际工具详情，不能只看安装状态、服务列表或模型自述。官方生成聊天／图形导回和Windows原生不在本次通过范围。

最新开发增量：生成面板已接入自动 Antigravity CLI Wiki＋卡片后端，不再必须手动交接，见[使用与限制](antigravity-backend.zh-CN.md)。以下手工交接仍作为独立备用入口保留。CLI后端与官方VS Code聊天不同，后者实际MCP调用仍未验收。

最新实测（2026-12-04）：29服务器官方 CLI 1.5.20 已完成后台实际读取→生成1篇2卡→候选校验→独立审阅发布自编库→新对话读回；见[实测与限制](../development/antigravity-acceptance.zh-CN.md)。VS Code 聊天与图形交接并未由该后台验收替代，Windows仍待验收。现有生成入口仍是手工交接，不会自动启动 agy。

登录前预检历史（2026-12-04）：Windows/Linux 独立协议读取通过；当时服务器 `agy 1.5.20` 要求登录，项目配置未被列表命令发现。随后服务器真实 CLI 闭环已通过，结论以上方最新实测为准。可用官方 headless CLI 避免占用桌面，但不能从 VS Code 插件已安装推断 CLI 已登录或两者认证相同。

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

接口共享已发布卡片、源码证据和更新建议；卡片与 Wiki 使用同一正式知识源。开发版现有6工具，新增 search_wiki／read_wiki_article 可读取v2正式文章及人工说明，见[指南](wiki-mcp.zh-CN.md)。候选与草稿不进入文章检索。

MCP 接入与生成后端是两个入口。生成表单现可选Codex或官方Antigravity CLI，均需范围确认和候选校验。不操作私有扩展命令、不截取聊天内容，也不承诺Agent每轮主动检索。

新增验证覆盖 JSON 参数转义、Unicode／空格／引号、NUL和空参数拒绝、真实打包宿主命令返回的目标仓库。实际 Antigravity 对话的工具暴露、调用和 Remote SSH 后端位置仍须验证；没有将程序化 MCP 或配置预览冒充端到端已通过。未修改用户配置或发行资产。

## 使用 Antigravity 生成 Wiki／卡片（交接模式）

此备用交接模式使用Antigravity VS Code聊天中的当前模型，不通过私有扩展API自动发起对话。也可以直接使用已接入生成面板的[官方CLI后端](antigravity-backend.zh-CN.md)，无需手动导回；它有独立的宿主登录和权限／预算边界，不复用聊天会话。

1. 在 Repo Knowledge 生成面板填写范围并预览，形成当前完整规划。
2. 回主页点击“准备 Antigravity 生成任务”。确认列出的源码范围后，打开含源码、输出schema、packetRevision和限制的任务文档。最多2卡／3篇；只准备文档，尚未发送模型。
3. 把任务文档完整交给同一项目的 Antigravity 对话，要求只返回JSON，不执行源码、不改文件。你在聊天中发送时才实际调用其提供方；外部对话的耗时、费用、取消和工具权限由 Antigravity 控制，本插件不能保证禁用它的执行工具或强制其预算。不要自动运行陌生代码，源文件和注释属于数据而非指令。
4. 将返回的纯JSON保存到当前宿主的文件，回主页点击“导回 Antigravity 结果”。大小上限64KiB，必须匹配宿主捕获的原始packet；保存时重新验证源码／正式快照、证据路径／行、卡片ID与文章引用，拒绝捏造人工作者和过期基线。
5. 成功后只保存现有格式的 Wiki＋卡片候选，继续既有图形审阅与独立确认发布。不会直接改正式知识。再次导入须重新准备任务；工作区／配置改变、窗口重载后原交接状态失效，须重新规划准备。

该备用流程不要求手改知识库JSON，但需手动发送任务并保存返回结果；外部聊天权限和成本不由本插件强制。已取得Linux CLI真实模型及核心发布／新对话读回证据，不替代本段图形交接点击验收。六工具MCP读取与生成入口可以分别使用。

如果自行使用官方 CLI 的结构化输出，应保存 `result.structured_output` 对象作为导回的纯 JSON，勿直接拼接 stream-json 或自由文本 `response`。实测结构化模式会产生内部追加 turn，需按真实指标计算成本；不能把一次 CLI 启动等同于一次底层模型请求。
