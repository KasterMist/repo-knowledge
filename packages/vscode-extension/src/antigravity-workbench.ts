import { matchWorkspaceRoot } from './workspace-root.js';
import * as vscode from 'vscode';
import { join } from 'node:path';
import { antigravityConfiguration, nodeCommand } from './host.js';
import type { ResolveTarget } from './workbench.js';
export class AntigravityWorkbench implements vscode.Disposable {
  private readonly registration: vscode.Disposable;
  constructor(resolve: ResolveTarget, extensionPath: string) {
    this.registration = vscode.commands.registerCommand(
      'repoKnowledge.antigravitySetup',
      async (node?: { folder?: vscode.WorkspaceFolder }) => {
        if (!vscode.workspace.isTrusted) return;
        try {
          const target = await resolve(node?.folder);
          if (!target) return;
          await target.knowledge.snapshot();
          const folder = await matchWorkspaceRoot(
            vscode.workspace.workspaceFolders ?? [],
            target.root,
          );
          if (!folder) throw new Error('Workspace changed.');
          const configurationSettings = vscode.workspace.getConfiguration(
            'repoKnowledge',
            folder.uri,
          );
          const host =
            vscode.env.remoteName === 'ssh-remote' ? 'ssh-remote' : 'native';
          const command = nodeCommand(
            configurationSettings.get<string>('nodeExecutable', 'node'),
            host === 'ssh-remote',
            process.execPath,
          );
          const configuration = antigravityConfiguration(
            command,
            join(extensionPath, 'dist/server.cjs'),
            target.root,
            target.store,
          );
          await vscode.window.showTextDocument(
            await vscode.workspace.openTextDocument({
              language: 'markdown',
              content: [
                '# Connect Google Antigravity / 连接 Antigravity',
                `执行宿主：${host} · ${process.platform}`,
                '在 Antigravity Settings → Customization 查看当前有效 MCP 配置。1.13.0 随包说明支持项目 .agents/mcp_config.json 或全局 ~/.gemini/config/mcp_config.json。将以下 repo_knowledge 成员合并到已有 mcpServers，保留其他服务；不要整体覆盖原配置。此命令只预览，不改配置、不调用模型。',
                '```json\n' + configuration + '```',
                '预览为5个常用只读工具设置 eager=true，直接提供原生工具声明；写建议工具仍按官方惰性机制加载。已有配置不会自动修改，需自行合并 tools 成员。此设置减少惰性加载步骤，不保证提供方冷启动时序或模型主动检索。等待模型列表和服务就绪后再新建对话；保留首轮失败，不把续问成功算首轮通过。',
                host === 'ssh-remote'
                  ? '以上路径全在 Linux SSH 宿主。仅接入运行于同一主机的 Antigravity MCP 后端；若后端在 Windows，不可粘贴这些路径。配置后须实际调用验证，不从远端扩展安装状态推断后端位置。'
                  : '以上路径属于本机。外部 Node 必须可用，nodeExecutable 可设绝对路径；扩展或 VS Code Server 升级后重新生成配置。',
                '保存后在 Antigravity 刷新 MCP／重载窗口，新建会话明确请求实际调用 get_knowledge_status、search_knowledge、read_knowledge。核对 repository.id、修订、stale 和证据。propose_knowledge_update 仅保存建议，仍须在 Repo Knowledge 审阅并单独确认发布。',
                '当前 MCP 有6个工具：原有卡片工具及 search_wiki、read_wiki_article，可读取v2正式文章／人工说明及证据状态，不读取候选或自动迁移。生成面板可独立选择 Antigravity CLI，需要本宿主CLI登录；不接管VS Code聊天。',
                '官方资料：https://antigravity.google/docs/mcp?tab=ide',
              ].join('\n\n'),
            }),
          );
          return {
            configuration,
            host: host,
            repository: target.root,
          };
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : 'Cannot prepare Antigravity setup';
          void vscode.window.showErrorMessage('Repo Knowledge: ' + message);
          return { error: true, message };
        }
      },
    );
  }
  dispose() {
    this.registration.dispose();
  }
}
