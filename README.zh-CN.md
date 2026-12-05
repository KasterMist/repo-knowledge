# Repo Knowledge

2026-12-05 引用质量续接（不发行）：Wiki生成／交接提供编号源码，并拒绝命名导出符号不在引用内的候选。五模块样例生成2篇／3卡，静态审阅修正两处过宽表述并另存未发布候选，保留原输出。MCP配置预览显式预加载只读工具，冷启动可靠性仍未修复；Windows独立宿主等待工作区信任操作。[当前证据](docs/development/final-gates-2026-12-05.zh-CN.md)。

2026-12-05 Windows续接（不发行）：Antigravity Wiki生成默认采用独立子进程数据目录，保留原插件状态；核心profile接口已真实生成1篇／2卡且正式知识未变。Windows官方聊天仍有OAuth网络超时；五模块／两卡候选已保存但有引用支撑问题，语义质量及MCP冷启动可靠性继续保留待办。下方日期段属于历史。见[当前证据和限制](docs/development/antigravity-windows-closeout.zh-CN.md)。

2026-12-05 后续诊断：五模块模型输出引用220行证据，被正确拒绝；现已在模型Schema／提示中说明既有200行限制，运行时校验不变。同源码真实复验超时、无候选，更多模块生成质量仍未通过。见[诊断证据](docs/development/generation-quality-diagnostic.zh-CN.md)。无发行。

2026-12-05 当前状态（不发行）：Remote SSH 的 Antigravity 图形生成、候选阅读与无模型找回通过；Linux T21四个独立组完成，自然／显式检索恢复人工理由，独立复用未检索。两端隔离0.1.0→0.2.0测试包升级保留数据，产品版本未改。Windows Antigravity生成因现有可执行插件被拒绝；五模块质量尝试失败、无候选。见[开发版使用入口](docs/user/development-preview.zh-CN.md)及[证据与剩余门禁](docs/development/closeout-2026-12-05.zh-CN.md)。下方日期段为历史。

2026-12-04：官方 Antigravity VS Code 聊天（宿主1.14.0、Gemini 4 Neon Medium）已在自编 Remote SSH 演示中实际调用 status/search_wiki/read_wiki_article；逐项展开参数／返回，确认正式文章r3、源码证据current和人工理由归因。初始“工具未暴露”答复保留，首轮可靠性及图形生成交接仍单独验收。见[记录](docs/development/antigravity-ide-acceptance.zh-CN.md)。无发行。

开发版 MCP 新增 search_wiki/read_wiki_article，读取v2正式文章与带作者／类型的人工／模型说明，保留规范卡片绑定、实时证据检查和有界只读响应。现在列出6工具，原4卡片工具兼容；不会自动迁移v1。见[指南](docs/user/wiki-mcp.zh-CN.md)，各Agent真实验收另记。

开发版：生成面板现可选择 Codex 或自动调用 Antigravity CLI 生成 Wiki＋卡片，保留源码确认、取消、有界结构化输出、已保存候选找回和独立发布。新适配器已在 Linux CLI 1.5.24 真实生成1篇2卡，正式知识不变。官方聊天读取证据另见上方，图形生成交接仍未验收。见[后端指南](docs/user/antigravity-backend.zh-CN.md)。

2026-12-04：Linux Antigravity CLI 1.5.20 已通过实际 MCP 读取、真实生成1篇／2卡、校验导回、独立审阅发布自编库及新对话读回。此为 CLI／核心互通验收，不是 VS Code 聊天／图形交接验收，也未新增自动生成适配器。Windows 尚未验收，详见[证据](docs/development/antigravity-acceptance.zh-CN.md)。

已补 Antigravity 生成交接：主页准备经源码确认的任务，在 Antigravity 聊天生成后导回 JSON，复用 Wiki 候选及证据校验。当前需手动发送任务／保存结果，不是一键后台调用；Linux CLI／核心互通证据见上，图形交接验收仍待完成。

Antigravity MCP配置入口按选定宿主／仓库预览标准JSON，不自动改配置。共享卡片与正式Wiki来自同一知识库，生成后端在表单中另行选择。官方VS Code聊天及其后端位置仍未验收。见[指南](docs/user/antigravity.zh-CN.md)。

2026-12-03 收尾（不发行）：T21 本机四组实际评估已完成，显式检索取得人工理由，但自然／独立会话组未调用知识工具，不保证自动学习。T22 两端隔离旧包替换／卸载／重装／外部数据保留通过；同为0.1.0，不宣称新版本号升级。Linux同协议四组、新版本升级及发行候选仍未验证。详见[收尾证据](docs/development/t21-t22-closeout.zh-CN.md)。

T27 当前范围于 2026-11-30 验收完成：开发版文章阅读与有界生成/发布路径已在 Windows 原生及 Remote SSH 到 Linux 的自编夹具验证，包含实际图形审阅、取消、发布、刷新与回退。见[最终证据](docs/development/t27-final-acceptance.zh-CN.md)。最终发行仍待完成，公开 M1 包未更新；不据此宣称大仓库质量或其他 Agent 兼容。

T28 开发版：人工文章说明现支持图形编辑／Markdown 预览、持久候选找回、差异审阅、独立原生确认发布及单调修订回退。Windows 原生与 Remote SSH 的自编说明链路已通过；最终 PR 检查另记。见[验收记录](docs/development/t28-final-acceptance.zh-CN.md)和[使用手册](docs/user/wiki-note-editing.zh-CN.md)。卡片草稿／冲突及变化维护入口仍可使用。含新说明历史操作的存储即使回退正文，也须使用兼容构建，详见 ADR 0020。

开发增量（2026-11-24）：变化报告同时提供图形卡片维护面板，可编辑指定卡片或进入仍须独立确认的单卡更新；更新仍需要已审阅的范围规划。原 JSON 报告保留，不自动生成或发布。

开发增量（2026-11-23）：卡片正文表单支持保存前显式查看受限 Markdown 预览。预览不核验源码新鲜度、不调用模型、不保存或发布知识；公开 M1 安装包尚不包含此功能。

[English](README.md)

Wiki 图形审阅已加入独立原生确认：取消不写入，编辑器与随包 MCP 同步读取 v1/v2，不自动迁移。正式阅读面板接线、视觉及真实 Remote SSH 最终验收仍待完成。

开发版主页 Wiki 图形审阅展示迁移、共同候选与回退的当前/目标双栏；写入须另外接受原生确认弹窗，兼容 editor/MCP 读取不会自动迁移 v1 知识。

T27.4c 已开始，先加入正式 Wiki 动态读取与旧导航/混合快照拒绝；图形确认和入口激活仍未完成，见[界面续接](docs/development/t274-interface.zh-CN.md)。本轮不启用用户迁移。

T27.4b 已加入仅供显式核心模式使用的迁移审阅/原字节备份、文章/卡片原子共同发布、创建头回退及恢复；文章完整历史保留。默认编辑器/CLI 激活仍待 T27.4c。见[事务续接](docs/development/t274-transactions.zh-CN.md)；未新增用户迁移命令或发布版本。

T27.4a 已准备显式 v2 核心兼容：卡片写入、回退及历史/恢复保留完整文章和人工说明；T27.4b 提供对应核心迁移/共同事务，默认编辑器/MCP 入口仍仅接受 v1，正常用户入口激活尚待完成。见[兼容续接](docs/development/t274-runtime.zh-CN.md)。本轮不升级用户数据。

开发代码已加入统一主页和生成表单：范围、语言和限额、页内源码清单、明确生成确认、进度/取消、结果和找回。打开页面不启动模型，候选仍需单独审阅发布。独立人类 Wiki 文章属于 T27。T27.1 已加入预备文章模型，T27.2 新增只读文章预览：分层目录、受限 Markdown、正式卡片/源码核验及同宿主证据跳转。T27.3 新增面板内有界 Wiki 文章＋关联卡片候选生成、独立候选阅读及无模型找回；实际存储/MCP 仍为 v1，文章发布/迁移尚未启用。见[文章生成指南](docs/user/wiki-generation.zh-CN.md)、[阅读器指南](docs/user/wiki-preview.zh-CN.md)和 [T27 续接记录](docs/development/t27-wiki.zh-CN.md)。见 [T25–T28](docs/product/frontend-delivery.zh-CN.md)及 [T26 实现与证据](docs/development/t26-generation-panel.zh-CN.md)。尚未发布，公开 M1 包不变。

供开发者与编码 Agent 共同使用的代码库知识系统，面向 **Windows 和 Linux 上的 VS Code**。
**Windows VS Code 通过 Remote SSH 连接 Linux 是必需场景**，见[远程接入与验收指南](docs/user/remote-ssh.zh-CN.md)。

## 当前状态：M1 alpha 已发布

已实现知识卡片运行时校验、源码过期检查、词法搜索、独立 STDIO MCP 服务、不可变更新候选，以及 VS Code 搜索、诊断和 Codex 配置引导命令。附带三张自主编写的演示卡片。

从 GitHub Release 下载 [v0.1.0-alpha.1](https://github.com/KasterMist/repo-knowledge/releases/tag/v0.1.0-alpha.1)，使用“从 VSIX 安装”安装 repo-knowledge-0.1.0.vsix。**M1 已完成 Windows 原生 Codex 与 Windows Remote SSH 到 Linux 的接入预览**，并通过 Windows/Linux 公开包下载安装验证。插件产品版本为 0.1.0，知识 schema 为 1。 Linux 原生编辑器宿主 CI 与 Linux 桌面 Codex 是不同证据；后者尚未验证，不纳入首个 alpha 的兼容声明。协议测试不能代替真实 Codex 对话验收。已发布的 M1 包不含 Wiki 生成或候选审阅发布界面；尚无 Marketplace 版本。参见[项目任务与进度总表](docs/development/project-status.zh-CN.md)、[M1 验收清单](docs/development/m1-acceptance.md)与[任务路线图](docs/product/roadmap.md)。

## 计划体验

M2 实现与本次范围验收已完成：按源码范围组织的 Wiki/卡片浏览、证据跳转、人工 JSON 草稿、候选差异、确认发布与修订递增的回退。Windows 原生/Remote SSH 界面反馈、独立历史与正文核对及 Windows/Linux 实际编辑器 CI 见 [M2 验收记录](docs/development/m2-acceptance.md)。这些功能尚未包含在公开 M1 包中，也尚无单独的 M2 Release。操作见[工作台指南](docs/user/workbench.zh-CN.md)；用户主动发起生成属于 M3。

由用户决定是否生成 Wiki 和知识卡片，并主动选择范围、发起生成。用户通过 Wiki 阅读和修订项目知识，Codex 通过 MCP 检索带源码证据的知识卡片。源码改变后可检查过期状态；重新生成和增量更新也由用户主动发起，生成候选后经用户审阅确认再发布。保留人工判断与来源版本。“学习”是持久化和复用项目知识，不是训练模型。

M3/T14 开发代码已提供用户主动发起的范围、排除、语言与限额选择、静态扫描预览和外部元数据规划保存；尚不调用模型或生成知识。见[生成指南](docs/user/generation.zh-CN.md)与 [M3 进度](docs/development/m3-acceptance.md)。

M3 开发版已接入校验后的新卡片审阅/发布，以及明确确认后执行的 Generate Knowledge Candidate 命令。Windows 与 Remote SSH 自编演示已真实生成待审阅候选，正式知识不变。已实现元数据任务记录及 Recover or Retry Generation Job；两端的明确重试、结果找回、发送确认/进度取消及新批次发布/移除均通过本次自编演示范围验收。M3 本次范围验收完成，尚未发布；Wiki 仍按源码 scope 导航，不等同于全库多轮生成或独立文章层级。手动导入未启用。详见[生成指南](docs/user/generation.zh-CN.md)、[ADR 0007](docs/architecture/adr/0007-reviewed-creation.md) 与 [ADR 0008](docs/architecture/adr/0008-explicit-codex-generation.md)。

T17 开发代码已加入外部不可变依赖基线及 Capture Dependency Baseline / Review Knowledge Changes 显式命令，报告含文件到卡片的反向依赖；两端无变化报告、变化报告及报告目标导航界面均已验收。见[本次增量边界](docs/development/t17-impact-core.md)。

## 本地开发

T21 已加入[离线、可追溯的评估协议](docs/development/t21-evaluation.zh-CN.md)，分别记录无知识、自然调用、显式调用及独立对话复用。静态案例准备与记录校验不调用模型；已记录两端基线/自然组（含 Windows 命令目录偏差及 MCP 未证实），并由开发代理完成 Windows/Linux 有界程序化显式检索，捕获真实 MCP 事件。后续评估默认自动执行，见[结果与局限](docs/development/t21-programmatic.zh-CN.md)；不宣称普遍知识效果，不发布新版本。

Windows 与 Linux 统一使用 Node.js **24.19.0**、npm **12.2.1**：

```text
npm install --global npm@12.2.1
npm ci
npm run check
npm run build
npm run package:vsix
```

在 VS Code 中通过“从 VSIX 安装”选择 `dist/repo-knowledge-0.1.0.vsix`。依次运行 **Repo Knowledge: Open Three-Card Demo**、信任自主编写的演示目录，然后运行 **Search Cards**、**Diagnose Standalone MCP**、**Show Codex MCP Setup**。将生成的配置合并到 Codex config.toml，重启 Codex。引导命令只展示配置，不覆盖已有设置。具体步骤见[使用指南](docs/user/quickstart.zh-CN.md)。

原生预览使用外部 Node 24.19.x；Remote SSH 默认以服务器上的 VS Code Server Node 启动独立 MCP 子进程，远端 MCP 已在 Node 22.22.1 验证，不要求 npm 或系统级安装。设置 `repoKnowledge.nodeExecutable` 的绝对路径可覆盖默认行为。声明的 VS Code 最低版本仍为暂定值，已验证编辑器基线为 1.117.0；官方 Codex 与 Remote SSH 证据见验收记录。

## 工程边界

- `packages/core`：不依赖编辑器的知识内核。
- `packages/mcp-server`：独立启动的协议服务。
- `packages/vscode-extension`：编辑器命令与打包后的独立服务。

开发版生成命令只在确认后发送明确选定的已保存源码包，使用独立受限 Codex 任务，保存待审阅候选而不自动发布。显式[后端诊断](docs/user/codex-backend.zh-CN.md)仍只查询配置/账户元数据，不创建线程或调用模型。两种流程均不复制令牌、不改登录或提供方配置。知识工具读取明确配置的知识库和被引用源码；更新候选仅写入知识目录，不自行发布或修改目标源码。卡片文本属于不可信数据。不要在卡片中放置秘密，也不要向 Issue 上传私有源码。

## 参与和许可证

[贡献指南](CONTRIBUTING.md) · [支持](SUPPORT.md) · [安全报告](SECURITY.md) · [发布流程](docs/development/releasing.md)

采用 [Apache-2.0](LICENSE)。Copyright 2026 KasterMist and contributors。独立社区项目，与 OpenAI、Qoder 无官方隶属关系。

T18 开发版增加 Git 工作树/分支的显式存储绑定，以及 HEAD/暂存区上下文校验；旧 Git 存储不能自动采用旧候选。实现与验收见 [Issue #41](https://github.com/KasterMist/repo-knowledge/issues/41)，Windows 原生与 Remote SSH 的取消绑定、确认绑定、feature 分支拒绝和切回 main 恢复读取均已通过本次范围验收，尚未发布。操作与迁移见[上下文隔离手册](docs/user/repository-context.zh-CN.md)。

T19 开发版增加原始卡片基线、保守字段级三方报告和逐冲突确认的合并草稿。冲突默认保留当前人工内容；合并不调用模型、不直接发布。旧记录无基线时拒绝合并；Windows 原生与 Remote SSH 的报告、取消、未处理冲突拒绝、保存解决结果及确认发布保留人工正文均已通过本次范围验收，尚未发布。见[操作手册](docs/user/three-way-merge.zh-CN.md)、[ADR 0012](docs/architecture/adr/0012-three-way-merge.md) 和 [Issue #44](https://github.com/KasterMist/repo-knowledge/issues/44)。

T20 开发版新增 Generate Card Update（确认后更新一张已有卡片）和无模型的 Recover Incremental Result。保留当前源码证据、人工基线、耗时/请求尝试记录及既有确认发布/回退。两端真实更新、耗时记录、确认发布、源码一致回退和独立安装 MCP 读取均已通过本次范围验收；不是全库重新生成，尚未发布。见 [M4 验收](docs/development/m4-acceptance.md)。见[增量手册](docs/user/incremental.zh-CN.md)、[ADR 0013](docs/architecture/adr/0013-incremental-attempts.md) 和 [Issue #47](https://github.com/KasterMist/repo-knowledge/issues/47)。

开发版主页已接入 Open Published Wiki：读取正式 v2 文章，刷新目录、正文和证据并核对快照一致性。v1 须先审阅迁移；阅读不写入、不调用模型。最终视觉/Remote SSH 门禁仍待完成。

Wiki 审阅在成功写入后刷新候选与历史，并提供只读刷新按钮。已发布候选回退后仍归档，不重新作为待发布条目；逆向历史可见但无回退按钮。刷新失败清除旧目标，并与已完成写入区分提示。

开发版侧栏已改为正式 Wiki 文章层级：展开仓库、点击文章阅读；空库/旧库明确显示下一步入口，不再将源码范围树称为文章目录。确认 Wiki 写入后刷新侧栏。尚不代表全库生成或最终视觉/Remote SSH 验收。

开发版新增 Edit Card Body 正文表单：填写正文和理由，保留卡片 ID/类型/证据，保存一份待审阅候选；差异审阅和确认发布仍独立。关闭前未提交的表单内容不持久保存。

开发版补充 Save Draft / Resume Card Body Draft：显式保存并恢复卡片正文草稿，未保存输入仍会丢失。Resolve Card Conflict 展示三方字段，须逐项选择后保存已处理草稿；不再要求手改 merge.resolvedFields，仍须单独提交、审阅和确认发布。
