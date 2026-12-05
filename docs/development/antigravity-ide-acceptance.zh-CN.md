# Antigravity 官方 VS Code 聊天读取验收

2026-12-05复查：Remote SSH新对话首轮仍未暴露，诊断续问的status／search_wiki／read_wiki_article已逐项展开Arguments／Result，返回相同快照和r3/current。不是冷启动修复或自然检索样本；Windows官方聊天加载模型时OAuth网络超时，尚未验收。[本轮网络和工具详情](antigravity-windows-closeout.zh-CN.md)。

日期：2026-12-04。本次通过官方插件界面实际操作，使用 Windows VS Code 1.117.0 Remote SSH 到 Linux 上的独立自编 Cache 演示。界面报告 Antigravity 扩展宿主 1.14.0，所选模型为 Gemini 4 Neon Medium。未以 CLI 或 SDK 结果代替聊天验收。

## 结果与可核对依据

在官方聊天的 “Worked for 13s → Explored” 中，逐项展开并核对以下三次工具调用的 Arguments／Result：

| 调用                               | 返回依据                                                                                                  |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- |
| get_knowledge_status，空参数       | schemaVersion=2，self-authored-demo，三张卡片均 r1/stale=false                                            |
| search_wiki，query=设计说明        | 命中 cache-module r3；人工 rationale 摘要正确；检索新鲜度标为 unchecked                                   |
| read_wiki_article，id=cache-module | r3、sourceFreshness=current、needsReview=false；规范卡片绑定 matches；完整章节和 human/rationale 说明存在 |

聊天答复正确区分“人工记录的设计主张”和“独立验证的历史”，没有把源码哈希视为历史动机证明。上述工具详情的脱敏 JSON 见[实际返回](evaluation-results/antigravity-ide-2026-12-04.json)。这份记录来自界面工具详情，不是从最终答复反向编造调用。未读取私有聊天数据库或调用私有扩展接口。

独立 SSH 核对：正式文章仍为原两篇，cache-module r3 的正文恢复态保留；原三卡不变，源码匹配原证据哈希；四条既有 committed 历史操作保持 create-wiki／remove-wiki／edit-note／rollback-note。本轮没有生成、发布或回退。

## 初始失败也保留

本轮共三个独立对话、四条通过界面发送的验收提示：第一对话报告工具未暴露；重载后的第二对话第一条提示也报告未暴露。没有把这些答复算作通过。随后第二对话的诊断续问明确允许官方延迟加载入口 call_mcp_tool，实际成功轨迹却是三个原生 MCP 工具调用，没有使用该通用入口或脚本替代。

之后点击 New Conversation 创建第三个独立对话，不附加旧答复，首条提示即成功调用同样三个工具（界面显示 Worked for 10s），逐项展开参数和返回，文章r3/current、相同快照和人工说明均一致。该独立复用样本通过，原始返回另列在证据的 independentNewConversation 中；它是明确要求检索的样本，不是自然检索效果评估。

只读排查确认项目配置可解析，Node／服务文件存在，服务 schema 缓存于本轮刷新。管理页的服务数量不能单独证明特定项目会话可用；模型自述“未暴露”也不能独立定位配置错误。重载、初始化等待及提示变化未被单变量隔离，因此**不宣称已经确定初始失败根因，也不把本次成功解释为延迟加载修复**。

没有改全局 MCP、登录、代理或权限。项目 `.agents/mcp_config.json` 仅为独立演示配置指定只读工具，保留供复查；未对业务项目写入配置。

## 本次通过的范围与剩余门禁

- 官方 Antigravity VS Code 聊天在 Remote SSH 自编演示中，实际读取正式 Wiki、共享卡片状态、人工说明和实时源码证据：通过。
- 初始化完成后的一个独立新对话首轮读取／复用：通过；冷启动首轮稳定发现仍有初始失败记录，不保证自动检索或学习。
- 官方聊天生成任务 → 图形导回／审阅发布：未在本轮执行；此前 CLI 自动后端和核心闭环的独立证据保留。
- Windows 原生 Antigravity CLI／聊天、原生 Linux 桌面和大仓库质量：不由本次扩大支持声明。

本轮只有证据与说明更新，无协议／存储格式／实现修改，无发行。下一步补 Remote SSH 生成表单的 Antigravity 后端实际宿主操作，保留冷启动发现可靠性排查；不重做已通过的 T27/T28 事务链。
