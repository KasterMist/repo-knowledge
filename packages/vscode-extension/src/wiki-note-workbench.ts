import * as vscode from 'vscode';
import { createHash, randomBytes } from 'node:crypto';
import { WikiNoteCandidates } from '@repo-knowledge/core';
import type { ResolveTarget } from './workbench.js';
import { cardEditHtml, noteEditMessage } from './card-edit-view.js';
import { wikiReviewLists } from './wiki-review-lists.js';
import { safeMarkdown } from './safe-markdown.js';

/** Host captures the complete baseline; the webview may only supply body/reason. */
export class WikiNoteWorkbench implements vscode.Disposable {
  private readonly panels = new Set<vscode.WebviewPanel>();
  private revision = 0;
  private readonly disposables: vscode.Disposable[];
  constructor(private readonly resolve: ResolveTarget) {
    const close = () => this.close();
    this.disposables = [
      vscode.commands.registerCommand(
        'repoKnowledge.editWikiNote',
        (node?: {
          folder?: vscode.WorkspaceFolder;
          articleId?: string;
          revision?: string;
        }) => this.open(node),
      ),
      vscode.commands.registerCommand(
        'repoKnowledge.resumeWikiNote',
        (node?: { folder?: vscode.WorkspaceFolder }) => this.open(node, true),
      ),
      vscode.workspace.onDidChangeWorkspaceFolders(close),
      vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration('repoKnowledge')) close();
      }),
    ];
  }
  async open(
    node?: {
      folder?: vscode.WorkspaceFolder;
      articleId?: string;
      revision?: string;
    },
    resume = false,
  ) {
    if (!vscode.workspace.isTrusted) return;
    const revision = this.revision;
    try {
      const target = await this.resolve(node?.folder);
      if (!target) return;
      const candidates = new WikiNoteCandidates(target.knowledge);
      let request: {
        articleId: string;
        sectionId: string;
        blockId: string;
        baseRevision: number;
        baseSnapshot: string;
        body: string;
        reason: string;
      };
      let title: string;
      if (resume) {
        const pending = new Set(
          (await wikiReviewLists(target.knowledge)).candidates
            .filter((v) => v.note)
            .map((v) => v.id),
        );
        const items = (await candidates.list()).filter((v) =>
          pending.has(v.candidate.candidateId),
        );
        if (!items.length) throw new Error('没有待找回的人工说明候选。');
        const id =
          items.length === 1
            ? items[0]!.candidate.candidateId
            : (
                await vscode.window.showQuickPick(
                  items.map((item) => ({
                    label: item.review.before.articles.find(
                      (a) => a.id === item.candidate.request.articleId,
                    )!.title,
                    description: `${item.state} · ${item.candidate.candidateId}`,
                    id: item.candidate.candidateId,
                  })),
                )
              )?.id;
        if (!id) return;
        const saved = await candidates.read(id);
        request = saved.candidate.request;
        title = saved.review.before.articles.find(
          (a) => a.id === saved.candidate.request.articleId,
        )!.title;
      } else {
        const current = await target.knowledge.snapshot();
        if (node?.revision && node.revision !== current.snapshotRevision)
          throw new Error('文章已变化，请刷新后重新编辑。');
        if (current.snapshot.schemaVersion !== 2)
          throw new Error('请先建立正式 Wiki 文章。');
        const options = current.snapshot.articles
          .filter((a) => !node?.articleId || a.id === node.articleId)
          .flatMap((article) =>
            article.sections.flatMap((section) =>
              section.blocks.flatMap((block) =>
                block.type === 'note' && block.author === 'human'
                  ? [
                      {
                        label: article.title + ' · ' + section.title,
                        description:
                          block.kind + ' · ' + block.body.slice(0, 80),
                        article,
                        section,
                        block,
                      },
                    ]
                  : [],
              ),
            ),
          );
        if (!options.length)
          throw new Error(
            '当前文章没有可编辑的人工说明；共享事实与模型说明不在此改写。',
          );
        const selected =
          options.length === 1
            ? options[0]
            : await vscode.window.showQuickPick(options);
        if (!selected) return;
        const { article, section, block } = selected;
        title = article.title;
        request = {
          articleId: article.id,
          sectionId: section.id,
          blockId: block.id,
          baseRevision: article.revision,
          baseSnapshot: createHash('sha256')
            .update(JSON.stringify(current.snapshot))
            .digest('hex'),
          body: block.body,
          reason: '',
        };
      }
      if (revision !== this.revision || !vscode.workspace.isTrusted) return;
      const base = request;
      const panel = vscode.window.createWebviewPanel(
        'repoKnowledge.noteEditor',
        '编辑人工说明 · ' + title,
        vscode.ViewColumn.One,
        {
          enableScripts: true,
          enableCommandUris: false,
          localResourceRoots: [],
        },
      );
      this.panels.add(panel);
      panel.webview.html = cardEditHtml(
        { title, revision: base.baseRevision, body: base.body },
        target.root,
        randomBytes(16).toString('hex'),
        base.reason,
        true,
      );
      let busy = false,
        saved = false;
      const handle = async (value: unknown) => {
        if (
          busy ||
          saved ||
          !this.panels.has(panel) ||
          !vscode.workspace.isTrusted
        )
          return;
        const edit = noteEditMessage(value);
        const reply = (message: string, success = false) =>
          panel.webview.postMessage({
            type: 'result',
            message,
            saved: success,
          });
        if (!edit) {
          await reply('请填写 1–8000 字正文及修改理由；此入口只保存说明候选。');
          return { error: true };
        }
        busy = true;
        try {
          if (edit.action === 'preview') {
            const html = safeMarkdown(edit.body);
            await panel.webview.postMessage({ type: 'preview', html });
            await reply('仅预览，未核验源码、未保存或发布。');
            return { preview: true, html };
          }
          if (
            vscode.workspace.textDocuments.some(
              (d) =>
                d.isDirty && ['file', 'vscode-remote'].includes(d.uri.scheme),
            )
          )
            throw new Error('Save or discard unsaved editors first.');
          const result = await candidates.save({
            ...base,
            body: edit.body,
            reason: edit.reason,
          });
          saved = true;
          await reply(
            '说明候选已保存。请打开 Wiki 图形审阅，检查差异后单独确认发布。',
            true,
          );
          return result;
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Cannot save note';
          await reply(message);
          return { error: true, message };
        } finally {
          busy = false;
        }
      };
      const listener = panel.webview.onDidReceiveMessage((v) => {
        void handle(v);
      });
      panel.onDidDispose(() => {
        listener.dispose();
        this.panels.delete(panel);
      });
      return { handle, initialBody: base.body, close: () => panel.dispose() };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Cannot edit note';
      void vscode.window.showErrorMessage('Repo Knowledge: ' + message);
      return { error: true, message };
    }
  }
  private close() {
    this.revision++;
    for (const panel of this.panels) panel.dispose();
    this.panels.clear();
  }
  dispose() {
    this.close();
    this.disposables.forEach((d) => d.dispose());
  }
}
