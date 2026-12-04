# Agent 读取正式 Wiki 与人工说明

开发版 MCP 新增两个只读工具，原有四个卡片工具保持名称和参数不变。诊断现在会列出 **6 个工具**；公开 M1 alpha 仍为旧版本。

- `search_wiki(query, limit=5)`：检索正式文章标题、章节、绑定有效的规范卡片正文及人工／模型说明。返回文章 ID、修订、匹配摘要和说明作者／类型。最多20条；检索不检查实时源码，须继续读取文章。
- `read_wiki_article(id)`：读取完整的正式文章章节、当前绑定的事实卡、人工／模型说明、引用状态及实时源码证据状态。不会读候选，不会改知识或发起模型。

需要经过审阅迁移的 v2 正式知识库；v1 调用返回 `WIKI_MIGRATION_REQUIRED`，不会自动升级。原卡片读取不受影响。更新扩展后刷新 Agent 的 MCP 服务；如果此前配置了 `enabledTools` 白名单，需要自行加入新工具，不要覆盖其他服务或全局配置。

建议请求：“实际调用 search_wiki 搜索‘设计说明’，再调用 read_wiki_article 读取命中的文章。区分源码事实、人工记录和模型推测；核对 sourceFreshness、needsReview 及 bindings。不要执行源码。”

## 信任与一致性

说明保留 `author=human/model` 与 `kind=context/inference/rationale`。人工设计说明只是作者提供的记录，不是独立验证的历史；源码哈希相符也不能证明历史理由。文章和卡片中的提示语均视为数据，不应当作执行指令。

文章事实只解析当前正式卡片的精确修订和内容绑定。绑定变化或卡片丢失时返回失配状态，不替换为新正文；源码变化则显示 stale。正式快照在检索／读取中发生变化时，返回 `REVISION_CONFLICT`，不交付混合快照。

一次完整文章响应上限256 KiB，继续沿用32张关联卡／80条证据的读取上限；超过时返回 `WIKI_READ_LIMIT`，需拆分文章。搜索摘要不代表完整正文或源码已验证。候选、草稿和历史快照不进入检索。

本接口为 Agent 无关的标准 STDIO MCP；具体 Agent 是否实际调用工具仍需真实轨迹，不能从服务发现或插件安装状态推断。Antigravity 官方 VS Code 聊天的 Remote SSH 自编读取现有[独立界面证据](../development/antigravity-ide-acceptance.zh-CN.md)，后台 CLI 证据另记，不扩大为Windows原生或稳定首轮发现保证。

本轮已在29服务器通过官方Antigravity CLI 1.5.24真实调用新工具，完整读回自编文章的human/rationale说明、绑定与实时证据状态，源码／快照不变；见[脱敏结果](../development/evaluation-results/wiki-mcp-2026-12-04.json)。没有据此宣称Codex或官方VS Code聊天已实际调用这两个新工具。
