# Antigravity 一键生成后端（开发版）

生成／交接现在以明确行号呈现源码，编号后JSON也受128KiB限制。新候选中命名的已识别导出函数／类须出现在引用范围，否则返回WIKI_EVIDENCE_SYMBOL_MISSING，需缩小表述或提供真正支撑行；不得绕过检查或据此盲目重试。此检查不是完整解析器或语义证明；旧候选仍可读，发布重新校验时也可能被拒绝。五模块实测及另存修订候选见[质量审阅](../development/final-gates-2026-12-05.zh-CN.md)。

生成面板现在可以选择 **Antigravity CLI**，直接生成 Wiki 与关联知识卡片，不再必须复制提示、保存 JSON、手工导回。此入口调用官方 CLI，并非遥控 Antigravity VS Code 插件聊天。

## 使用

1. 在当前宿主安装、登录官方 `agy`。Linux 默认查找 `~/.local/bin/agy`；Windows 默认查找 `%LOCALAPPDATA%/agy/bin/agy.exe`。其他位置设置 `repoKnowledge.antigravityExecutable` 为绝对可执行文件路径，不使用 bat/cmd/PowerShell 包装脚本。
2. `repoKnowledge.antigravityModel` 指定模型 slug，默认 `gemini-4-neon-low`。不改变 CLI 的持久模型设置，不自动切换模型或后端。
3. 打开 Repo Knowledge 生成面板，后端选择 Antigravity，生成内容为 Wiki＋关联卡片。填写范围、语言和数量，预览并核对源码清单。后端或表单改变后须重新预览。
4. 点击生成，并在原生确认框确认源码发送。候选自动保存后，可查看 Wiki 候选，再通过既有图形审阅和独立确认发布。打开面板、预览、切换后端不会调用模型。

Remote SSH 的 CLI、登录、模型请求和存储均在 Linux 宿主。本插件不会复制 Windows 登录或建立转发桥。子进程沿用扩展宿主环境；若已有 VS Code `http.proxy`，仅把它传给本次子进程，不改持久代理设置。交互终端中的 proxy alias／shell 函数不会自动传给扩展宿主；不要把“终端可用”当成“宿主可用”。

## 取消、限制和恢复

- 面板／进度通知可取消，关闭面板、工作区或配置变化也会取消。取消终止本轮本地进程组／Windows 子进程树；不承诺撤销提供方已开始的计费。
- CLI 模型时限 90 秒、进程上限 95 秒，整个准备／生成／保存链路最多约 100 秒；输出对象 64 KiB、进程输出／诊断总计 2 MiB。最多2个已观测 turn、40000个已观测 token；统计可能延迟，不是精确费用保证。
- 只消费官方 `structured_output`；自由文本里的 JSON 不拆分、不修补。异常工具步骤、非 strict 回执、未知协议／版本、超限和无效输出均拒绝，不保存部分候选。
- 使用会话级 strict／deny 权限；不继承执行 hooks／可执行插件组件，仅允许纯技能元数据。不会自动禁用或改写用户插件。Windows默认在扩展外部存储中使用独立子进程数据目录（repoKnowledge.antigravityIsolatedWindowsProfile=true），确认框会注明；Linux保持原宿主目录。预检仍拒绝所选目录内的可执行定制，不复制账户或令牌，也不静默回退原目录。关闭该设置会恢复原配置预检。
- 已保存结果用“找回已保存 Wiki”恢复，不调用模型。没有成功保存候选时没有后台任务可续跑：排查错误后重新预览并明确生成，才会开始一次新尝试。没有自动重试、后端回退或自动发布。
- 源码／正式快照变化、脏编辑器和过期证据继续受原有校验保护。

当前精确版本表为 1.5.20／1.5.23／1.5.24，并要求运行时 strict 回执；Linux 1.5.24 已通过新后端真实生成，Remote SSH面板源码确认／候选阅读／无模型恢复也已通过。Windows1.5.23已通过独立数据目录的核心真实生成，保留原插件启用状态；首次全新目录超时仍保留，新设置实际图形宿主和官方聊天另验。已有系统账户复用仅在本机观察到，不能保证其他机器；不通过复制凭据解决认证。见[Windows实测／OAuth网络诊断](../development/antigravity-windows-closeout.zh-CN.md)。CLI 自动更新到其他版本时会在模型请求前拒绝，需要先做协议兼容验证。当前证据及限制见[收尾记录](../development/closeout-2026-12-05.zh-CN.md)。

## 与 Antigravity VS Code 插件的关系

共享 MCP 配置仍见[接入指南](antigravity.zh-CN.md)。本次 CLI 真实生成不能代替官方 VS Code 聊天实际调用验收。已准备隔离 Linux CI 的官方 1.13.0 安装／激活共存检查，不会启动用户桌面的测试窗口；它不登录、不向模型发送提示，不能证明聊天消费了 MCP。

已在官方聊天宿主1.14.0的Remote SSH自编演示中展开实际 status／search_wiki／read_wiki_article 参数与返回，见[界面验收](../development/antigravity-ide-acceptance.zh-CN.md)。这补齐了实际聊天读取证据，初始未暴露和首轮可靠性限制仍保留。官方聊天生成／图形导回未由该读取验收替代。没有调用私有命令或读取私有聊天数据库，也不把后台 CLI 或共存测试冒充聊天成功。

官方接口：[headless](https://antigravity.google/docs/cli/headless/)、[CLI 设置](https://antigravity.google/docs/settings?tab=cli)、[权限](https://antigravity.google/docs/permissions/)。
