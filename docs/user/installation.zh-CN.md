# 安装、替换、备份与卸载

当前只提供开发包验收；公开 GitHub M1 alpha 不包含新 Wiki 功能。本轮没有新发行，也没有 Marketplace 版本。

## Windows 本机

在本机 VS Code 的扩展菜单选择 Install from VSIX，选择已核对 SHA-256 的开发包，然后 Developer: Reload Window。通过 Open Published Wiki 查看正式文章；未初始化或未绑定时按工作台提示操作，不能靠重新安装覆盖存储。

## Remote SSH 到 Linux

先连接目标 SSH 工作区，确保安装目标是 SSH 主机而非仅本机。Install from VSIX 后在该远端窗口重载。Diagnose Standalone MCP 应显示 ssh-remote、linux；成功握手不证明官方 Codex 当前会话已暴露工具，需单独核对 MCP 配置和实际调用。不要复制本机 Windows 文件路径到 Linux 配置。

## 替换与升级

1. 关闭生成和写入任务，保存编辑器内容。
2. 确认当前 storeDirectory，完整备份整个知识目录，包含 knowledge.json、候选、草稿、历史、计划、任务及仓库绑定；备份放到独立目录。
3. 核对新包来源、哈希和兼容说明，安装至正确宿主，再重载。
4. 打开正式快照、文章、候选与历史，核对内容和证据状态；确认 MCP 指向当前包的服务。
5. v1→v2 必须经 Wiki 图形审阅与独立确认；安装本身不应迁移或发布知识。

当前安装测试覆盖旧公开0.1.0内容→开发0.1.0内容的替换，以及两端旧0.1.0→隔离测试0.2.0的较高版本安装／卸载／重装。0.2.0仅在临时包副本中盖章，不是发行版本；产品manifest未改，不等于未来发行包升级保证。见[证据](../development/evaluation-results/t22-upgrade-2026-12-05.json)。检查以VS Code活动扩展索引为准，旧版本目录可留待编辑器清理。含新版文章／说明历史的存储不能直接交给旧 M1 写入。恢复旧环境应使用匹配的完整备份与构建，不要只回拷正文或删除绑定。

## 卸载与重装

在正确宿主扩展页卸载，再重载；外部知识目录由用户管理，应保留。重装后重新指定原存储，并验证绑定和证据。单独卸载扩展不会自动清除你此前手动配置的 Codex MCP；如需停用，应审阅配置后仅移除对应服务段，保留其他服务、登录和模型设置。请勿删除整个 Codex 配置文件。

已核验范围为 Windows VS Code1.117.0 与 Linux VS Code Server 的隔离 CLI 安装生命周期；真实文章使用和迁移证据见开发验收文档。原生 Linux 桌面 Codex、其他架构／编辑器版本与未来实际发行包升级仍未验证。开发版当前入口见[使用指南](development-preview.zh-CN.md)。
