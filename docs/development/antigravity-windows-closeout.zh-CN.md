# Windows Antigravity 隔离生成与后续诊断

后续：新增编号上下文与引用支撑拒绝，五模块编号候选及静态修订完成。独立MCP A/B/A′首轮为失败／成功／成功，冷启动未修复；Windows独立代理编辑器等待本人信任。[最新记录](final-gates-2026-12-05.zh-CN.md)。

日期：2026-12-05。开发版更新，不发行。

## 已完成的生成边界

维护者授权后，先用官方 CLI 临时停用两项可执行插件，在独立自编 Cache 样例中生成 1 篇文章／2 张卡片，随后恢复原启用状态。该实验确认原来的拒绝来自可执行定制边界；日常生成不能依赖修改用户插件。

产品现在为 Windows Antigravity Wiki 生成默认选择扩展外部存储中的独立数据目录，仅改变本次子进程的 USERPROFILE／HOME／APPDATA／LOCALAPPDATA。原进程环境、插件启用状态和持久代理配置不变，不复制登录文件或令牌。预检与模型进程使用相同目录和环境，仍拒绝该目录中的 hooks／可执行插件，保留版本、strict、时间、用量、证据、候选和独立发布限制。

产品 `profileDirectory` 接口在已初始化目录中实际生成 1 篇／2 卡，47,366ms、15,449 observed tokens、1 CLI invocation／1 observed turn；源码和正式快照未变，候选可无模型重新打开。原插件仍启用。首次全新目录尝试超时，无候选，失败样本保留；后续成功不能证明首次超时原因。CLI 1.5.23／gemini-4-neon-low；这不是官方聊天或新设置的图形点击验收。见[脱敏结果](evaluation-results/antigravity-windows-2026-12-05.json)和 [ADR 0021](../architecture/adr/0021-windows-antigravity-profile.md)。

本机观察到 CLI 能复用已有系统账户状态，但其他机器未必如此。该目录是可信 CLI 的数据分离，不是操作系统沙箱。Linux 保持原宿主环境。关闭 `repoKnowledge.antigravityIsolatedWindowsProfile` 会恢复原配置预检，可能再次因原插件拒绝；不会自动禁用插件、复制账户或静默回退。

## 官方 Windows 扩展的 OAuth 网络问题

维护者截图显示在加载模型时连接 Google OAuth token 接口超时，尚无选定模型；不能据此判断凭据失效。只读网络对照没有发送认证数据：

| 路径                         | 结果                                   |
| ---------------------------- | -------------------------------------- |
| HTTPS 直连 OAuth token 地址  | curl exit 28，HTTP 000，超时           |
| 同一地址、当前系统已配置代理 | curl exit 0，HTTP 404，收到 HTTPS 响应 |

HTTP 404 是对无认证 GET 的响应，只证明这条 HTTPS 路径可达，不是登录或 token 刷新成功。当前进程未设置 HTTP_PROXY／HTTPS_PROXY／ALL_PROXY；扩展 1.14.0 的公开配置清单未发现专用代理／后端环境字段。结果支持网络路径差异，但未测得扩展进程环境，不能断言其根因已修复。

没有改系统代理、全局环境、证书校验、登录或权限，也没有复制账户数据库。用户工作期间不重启所有 VS Code 窗口。后续应在可中断工作时，通过正确网络环境启动一个独立编辑器进程，由维护者本人完成必要登录，再验收官方聊天实际 MCP 返回。单开普通新窗口可能仍复用既有 VS Code 进程，因此不能保证采用新环境。不得通过反复登录、关闭 TLS 校验或复制令牌解决。

## Remote SSH 冷启动复查

独立自编窗口首次重载出现提供方 TLS handshake timeout，未提交模型问题；第二次重载模型可用，但新对话首个严格工具提示仍答复“未暴露”。同一对话诊断续问允许官方惰性加载机制后成功。逐项展开 Worked for 10s → Explored 的三个事件，核对 Arguments／Result，而非只信最终答复：

- get_knowledge_status：schemaVersion 2，三卡 r1、stale=false。
- search_wiki：设计说明命中 cache-module r3 的 human/rationale。
- read_wiki_article：cache-module r3，sourceFreshness=current，绑定 matches，needsReview=false。

快照为 `9c162d7797fc20cf98c719bd3424ffe44f056f6d44752cb0adedea3c14fb6d3a`。返回明确人工理由属于记录的主张，而非经独立证明的历史。此次仅展开既有只读调用，未发送新模型请求、编辑、发布或回退。提示、等待与重载未被单变量隔离；这不是自然检索成功，也不是冷启动根因修复。此前独立新会话成功记录仍保留于[官方聊天验收](antigravity-ide-acceptance.zh-CN.md)。

## 多模块候选质量

固定同五份自编模块 53,775 bytes，卡片上限由 8 降为 2，其他时间限制保持；明确的一次新变体成功保存 1 篇／2 卡，53,055ms、30,559 observed tokens、1 invocation／1 observed turn，正式知识未变，可无模型重开。此前越界和超时仍计失败。

五文件都有引用，但两卡只形成粗粒度架构概览。一条正文谈到 generateWikiCandidate 的 packetRevision 复查，而该函数起于所选文件第 406 行，引用却为 72–170／185–375，未直接覆盖这个函数。当前哈希／行范围合法不等于正文得到充分支持。候选未发布，语义质量门禁仍待审阅；不能据一次成功归因于卡片预算，更不能宣布整仓质量通过。[完整候选和审阅发现](evaluation-results/generation-quality-budget-2026-12-05.json)。

## 检查与剩余工作

本机完整检查已通过 179 单测／7 集成、格式、lint、类型、构建、VSIX 和解包 MCP；精确 head 的 GitHub 五项 CI 另行核对。无存储格式变化，无新版本或商店发行。

剩余：Windows 新配置的实际图形宿主与官方聊天网络／登录验收；MCP 首轮发现的可复现对照；多模块事实／引用的语义复审及更多规模样本。可选的官方聊天手工生成导回尚未验收；当前已验证主路径是本插件的 CLI 自动生成面板。
