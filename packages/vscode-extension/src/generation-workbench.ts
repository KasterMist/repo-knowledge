import * as vscode from 'vscode';
import { mkdir, mkdtemp, rmdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, relative, isAbsolute } from 'node:path';
import {
  GenerationJobs,
  runCodexGenerationJob,
  resolveStoragePath,
  CodexBackendError,
  IncrementalUpdates,
  WikiCandidates,
  generateWikiCandidate,
  type GenerationJob,
} from '@repo-knowledge/core';
import type { BackendWorkbench } from './backend-workbench.js';
import type { KnowledgeWorkbench, KnowledgeTarget } from './workbench.js';
import type { GenerationInteraction } from './generation-session.js';

interface Target extends KnowledgeTarget {
  configuration: vscode.WorkspaceConfiguration;
}
type Resolver = (
  folder?: vscode.WorkspaceFolder,
) => Promise<Target | undefined>;
const contains = (root: string, path: string) => {
  const value = relative(root, path);
  return (
    value === '' ||
    (!isAbsolute(value) &&
      value !== '..' &&
      !value.startsWith('../') &&
      !value.startsWith('..\\'))
  );
};
export class GenerationWorkbench implements vscode.Disposable {
  private readonly commands: vscode.Disposable[];
  private currentJobId: string | undefined;
  private busy = false;
  private readonly lifetime = new AbortController();
  private readonly changes: vscode.Disposable[];
  private revision = 0;
  private active: AbortController | undefined;
  constructor(
    private readonly resolve: Resolver,
    private readonly workbench: KnowledgeWorkbench,
    private readonly backend: BackendWorkbench,
    private readonly storage: vscode.Uri,
  ) {
    this.commands = [false, true].map((recover) =>
      vscode.commands.registerCommand(
        recover
          ? 'repoKnowledge.recoverGeneration'
          : 'repoKnowledge.generateKnowledge',
        async (node?: { folder?: vscode.WorkspaceFolder }) => {
          try {
            return await this.generate(node?.folder, recover);
          } catch (error) {
            const message =
              error instanceof CodexBackendError
                ? `${error.code} (${error.phase}; ${error.reason}; HTTP ${error.httpStatusCode ?? 'unavailable'})。未发布知识。请保留错误分类核对当前宿主的模型连接；不必据此重新登录。`
                : error instanceof Error
                  ? error.message
                  : 'Generation failed';
            const receipt = this.currentJobId
              ? `\n任务 ${this.currentJobId} 已保留。可运行 Recover or Retry Generation Job；重试需要再次确认，不会自动开始。`
              : '';
            void vscode.window.showErrorMessage(
              `Repo Knowledge: ${message}${receipt}`,
            );
            return { error: true, message };
          }
        },
      ),
    );
    for (const recover of [false, true])
      this.commands.push(
        vscode.commands.registerCommand(
          recover
            ? 'repoKnowledge.recoverIncrementalUpdate'
            : 'repoKnowledge.generateKnowledgeUpdate',
          async (node?: {
            folder?: vscode.WorkspaceFolder;
            cardId?: string;
          }) => {
            try {
              return await this.update(node?.folder, recover, node?.cardId);
            } catch (error) {
              const message =
                error instanceof CodexBackendError
                  ? `${error.code} (${error.phase}; ${error.reason}; HTTP ${error.httpStatusCode ?? 'unavailable'})`
                  : error instanceof Error
                    ? error.message
                    : 'Incremental update failed';
              void vscode.window.showErrorMessage(
                `Repo Knowledge: ${message}。未自动发布或重试。可运行 Recover Incremental Result 查看已保留的尝试；找回不会启动模型。`,
              );
              return { error: true, message };
            }
          },
        ),
      );
    const changed = () => {
      this.revision++;
      this.active?.abort();
    };
    this.changes = [
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration('repoKnowledge')) changed();
      }),
      vscode.workspace.onDidChangeWorkspaceFolders(changed),
    ];
  }
  async generate(
    folder?: vscode.WorkspaceFolder,
    recover = false,
    interaction?: GenerationInteraction,
  ) {
    if (!vscode.workspace.isTrusted)
      throw new Error('Generation requires a trusted workspace.');
    if (this.busy)
      throw new Error(
        '当前已有生成任务；请先完成或取消 / A generation task is already active.',
      );
    this.busy = true;
    this.currentJobId = undefined;
    try {
      interaction?.signal.throwIfAborted();
      if (
        interaction?.maxPages !== undefined &&
        ![2, 4, 8].includes(interaction.maxPages)
      )
        throw new Error('Invalid candidate limit');
      return await this.run(folder, recover, interaction);
    } finally {
      this.busy = false;
    }
  }
  async update(
    folder?: vscode.WorkspaceFolder,
    recover = false,
    cardId?: string,
  ) {
    if (!vscode.workspace.isTrusted)
      throw new Error('Incremental updates require a trusted workspace.');
    if (this.busy) throw new Error('A generation task is already active.');
    this.busy = true;
    const active = new AbortController(),
      revision = this.revision;
    this.active = active;
    try {
      const target = await this.resolve(folder);
      if (!target) return;
      const updates = new IncrementalUpdates(target.knowledge);
      const show = async (result: unknown) => {
        const uri = this.workbench.documents.create(
          'incremental-result.json',
          JSON.stringify(result, null, 2),
        );
        await vscode.window.showTextDocument(uri, { preview: false });
      };
      if (recover) {
        const attempts = await updates.list();
        if (!attempts.length)
          throw new Error('No incremental update attempts in this store.');
        const selected = await vscode.window.showQuickPick(
          attempts.map((attempt) => ({
            label: attempt.cardId,
            description: attempt.createdAt + ' · ' + attempt.attemptId,
            attempt,
          })),
          { title: '找回增量结果；不重试 / Recover incremental result' },
        );
        if (!selected) return { cancelled: true };
        const result = await updates.recover(selected.attempt.attemptId);
        this.workbench.refresh();
        await show(result);
        void vscode.window.showInformationMessage(
          '增量结果已检查；未启动模型、未自动重试或发布。',
        );
        return result;
      }
      const plan = this.workbench.scanning.generationPlan(target);
      if (!plan)
        throw new Error(
          '请先运行 Plan Knowledge Generation，检查本次增量更新的源码范围。',
        );
      if (plan.summary.limited || !plan.files.length)
        throw new Error(
          'Incremental update requires a nonempty complete plan.',
        );
      const guard = () => {
        if (
          !vscode.workspace.isTrusted ||
          revision !== this.revision ||
          active.signal.aborted
        )
          throw new Error(
            'Workspace/configuration changed; review a fresh incremental plan.',
          );
        if (vscode.workspace.textDocuments.some((document) => document.isDirty))
          throw new Error(
            '请先保存或自行取消所有未保存编辑 / Save or discard dirty editors before incremental update.',
          );
      };
      guard();
      const status = await target.knowledge.status(),
        snapshot = await target.knowledge.snapshot();
      const requested =
        cardId === undefined
          ? undefined
          : snapshot.snapshot.cards.find((card) => card.id === cardId);
      if (cardId !== undefined && !requested)
        throw new Error('Requested card is not in this knowledge store.');
      const chosen = requested
        ? { card: requested }
        : await vscode.window.showQuickPick(
            snapshot.snapshot.cards.map((card) => ({
              label: card.title,
              description:
                card.id +
                ' · ' +
                (status.cards.find((entry) => entry.id === card.id)?.stale
                  ? 'stale'
                  : 'current'),
              card,
            })),
            { title: '选择一张已有卡片 / Select one existing card' },
          );
      if (!chosen) return { cancelled: true };
      if (
        (await vscode.window.showWarningMessage(
          `将以下已保存源码及卡片 ${chosen.card.id} 的当前全文发送给本宿主配置的 Codex 模型/提供方：\n${plan.files.map((file) => file.path).join('\n')}\n语言 ${plan.options.language}；仅更新这张卡片；一次模型 turn；总时限 60 秒；输出上限 64 KiB。记录尝试次数和耗时，不保证精确费用上限。只保存更新候选，必须另行审阅确认发布；不执行源码。是否开始？`,
          { modal: true },
          '生成更新 / Generate update',
        )) !== '生成更新 / Generate update'
      )
        return { cancelled: true };
      guard();
      const executable = await this.backend.executable(
        target.configuration.get<string>('codexExecutable', ''),
      );
      const storage = await resolveStoragePath(this.storage.fsPath);
      if (contains(target.root, storage) || contains(target.store, storage))
        throw new Error(
          'Incremental scratch storage must be outside repository and store.',
        );
      await mkdir(storage, { recursive: true });
      const scratch = await mkdtemp(join(storage, 'incremental-'));
      try {
        const result = await vscode.window.withProgress(
          {
            location: vscode.ProgressLocation.Notification,
            title: 'Repo Knowledge: 生成单卡更新候选 / Generate card update',
            cancellable: true,
          },
          async (_progress, token) => {
            const controller = new AbortController(),
              listener = token.onCancellationRequested(() =>
                controller.abort(),
              );
            if (token.isCancellationRequested) controller.abort();
            try {
              return await updates.run({
                plan,
                cardId: chosen.card.id,
                command: executable.command,
                cwd: scratch,
                signal: AbortSignal.any([
                  controller.signal,
                  active.signal,
                  this.lifetime.signal,
                ]),
                assertReady: guard,
              });
            } finally {
              listener.dispose();
            }
          },
        );
        this.workbench.scanning.consumeGenerationPlan(target);
        this.workbench.refresh();
        await show(result);
        void vscode.window.showInformationMessage(
          `已保存 ${result.cardId} 更新候选；尚未发布。请在 Proposals 审阅差异并单独确认发布。耗时 ${result.metrics.elapsedMs} ms；turn/start 请求尝试 ${result.metrics.submittedTurnRequests} 次。`,
        );
        return result;
      } finally {
        await rmdir(scratch).catch(() => {});
      }
    } finally {
      this.active = undefined;
      this.busy = false;
    }
  }
  private async run(
    folder: vscode.WorkspaceFolder | undefined,
    recover: boolean,
    interaction?: GenerationInteraction,
  ) {
    const revision = this.revision;
    const target = await this.resolve(folder);
    if (!target) return;
    if (interaction?.output === 'wiki')
      return this.runWiki(target, recover, revision, interaction);
    const jobs = new GenerationJobs(target.knowledge);
    let savedJob: GenerationJob | undefined;
    if (recover) {
      const saved = await jobs.list();
      if (!saved.length)
        throw new Error(
          '当前知识目录没有生成任务记录 / No saved generation jobs.',
        );
      const selected = await vscode.window.showQuickPick(
        saved.map((job) => ({
          label: job.createdAt,
          description: job.jobId,
          job,
        })),
        { title: '找回结果或显式重试 / Recover or retry a job' },
      );
      if (!selected) return { cancelled: true };
      interaction?.signal.throwIfAborted();
      savedJob = selected.job;
      this.currentJobId = savedJob.jobId;
      const result = await jobs.result(savedJob.jobId);
      if (result) {
        this.workbench.refresh();
        void vscode.window.showInformationMessage(
          result.state === 'previously-published'
            ? '此任务的候选已进入发布历史，不会再次生成或发布。'
            : `已找回 ${result.pages} 张待审阅卡片；未启动模型、未发布。请打开 New Cards。`,
        );
        return result;
      }
    }
    const plan =
      savedJob?.plan ?? this.workbench.scanning.generationPlan(target);
    if (!plan)
      throw new Error(
        '请先运行 Plan Knowledge Generation 并检查当前仓库的只读规划 / Preview a plan for this repository first.',
      );
    if (
      !recover &&
      interaction?.expectedPlanId !== undefined &&
      plan.id !== interaction.expectedPlanId
    )
      throw new Error(
        'PREVIEW_REQUIRED: Another preview replaced this plan; preview again.',
      );
    if (plan.summary.limited || !plan.files.length)
      throw new Error('生成需要非空且覆盖完整的规划；请缩小范围后重新规划。');
    const clean = () => {
      if (
        vscode.workspace.textDocuments.some(
          (document) =>
            document.isDirty &&
            (contains(target.root, document.uri.fsPath) ||
              contains(target.store, document.uri.fsPath)),
        )
      )
        throw new Error(
          '仓库或知识目录有未保存的编辑。请先保存或自行取消修改 / Save or discard dirty source/knowledge editors before generation.',
        );
    };
    clean();
    const pages = savedJob
      ? { value: savedJob.maxPages }
      : interaction?.maxPages !== undefined
        ? { value: interaction.maxPages }
        : await vscode.window.showQuickPick(
            [2, 4, 8].map((value) => ({
              label: `最多 ${value} 张 / Up to ${value} pages`,
              value,
            })),
            { title: '生成候选数量 / Candidate pages' },
          );
    if (!pages) return { cancelled: true };
    interaction?.signal.throwIfAborted();
    const executable = await this.backend.executable(
      target.configuration.get<string>('codexExecutable', ''),
    );
    interaction?.signal.throwIfAborted();
    interaction?.phase?.('confirming');
    const choice = await vscode.window.showWarningMessage(
      `${savedJob ? '这是重新生成的一次新尝试，不会续接原模型对话，可能产生新的用量。\n' : ''}将以下 ${plan.files.length} 个文件的已保存文本发送给当前宿主已配置的 Codex 模型/提供方：\n${plan.files.map((file) => file.path).join('\n')}\n语言：${plan.options.language}；最多 ${pages.value} 张；一次任务、总时限 60 秒、输出上限 64 KiB。用量统计可能延迟，并非精确费用上限。\n不运行源码；仅保存待审阅候选，不自动发布。确认开始？`,
      { modal: true },
      '开始生成 / Generate',
    );
    if (choice !== '开始生成 / Generate') return { cancelled: true };
    interaction?.signal.throwIfAborted();
    if (revision !== this.revision)
      throw new Error(
        '配置或工作区已变化，请重新规划 / Configuration or workspace changed; preview a fresh plan.',
      );
    clean();
    const active = new AbortController();
    this.active = active;
    try {
      const storage = await resolveStoragePath(this.storage.fsPath);
      if (contains(target.root, storage))
        throw new Error(
          'Generation scratch storage must be outside the target repository.',
        );
      await mkdir(storage, { recursive: true });
      const scratch = await mkdtemp(join(storage, 'generation-'));
      try {
        interaction?.signal.throwIfAborted();
        interaction?.phase?.('running');
        const result = await vscode.window.withProgress(
          {
            location: vscode.ProgressLocation.Notification,
            title: 'Repo Knowledge: 生成待审阅候选 / Generate candidate',
            cancellable: true,
          },
          async (_progress, token) => {
            const controller = new AbortController(),
              listener = token.onCancellationRequested(() =>
                controller.abort(),
              );
            if (token.isCancellationRequested) controller.abort();
            try {
              const signal = AbortSignal.any([
                AbortSignal.timeout(60000),
                controller.signal,
                this.lifetime.signal,
                active.signal,
                ...(interaction ? [interaction.signal] : []),
              ]);
              const job =
                savedJob ??
                (await jobs.create(plan, pages.value, 60000, signal));
              this.currentJobId = job.jobId;
              return await runCodexGenerationJob({
                command: executable.command,
                cwd: scratch,
                knowledge: target.knowledge,
                jobId: job.jobId,
                signal,
              });
            } finally {
              listener.dispose();
            }
          },
        );
        if (!result.recovered)
          this.workbench.scanning.consumeGenerationPlan(target);
        this.workbench.refresh();
        void vscode.window.showInformationMessage(
          result.state === 'previously-published'
            ? '此任务的候选已进入发布历史，不会再次生成或发布。'
            : `${result.recovered ? '已找回' : '已保存'} ${result.pages} 张待审阅卡片；尚未发布。请打开 New Cards 检查全部差异，再单独确认发布。`,
        );
        return result;
      } finally {
        await rmdir(scratch).catch(() => {});
      }
    } finally {
      this.active = undefined;
    }
  }
  private async runWiki(
    target: Target,
    recover: boolean,
    revision: number,
    interaction: GenerationInteraction,
  ) {
    const candidates = new WikiCandidates(target.knowledge);
    if (recover) {
      const saved = await candidates.list();
      if (!saved.length)
        throw new Error(
          '没有已保存 Wiki 候选；找回不启动模型，请重新预览后明确生成。',
        );
      const selected = await vscode.window.showQuickPick(
        saved.map((value) => ({
          label: value.candidate.createdAt,
          description: value.candidate.candidateId,
          value,
        })),
        { title: '找回已保存 Wiki；不重试、不发布' },
      );
      if (!selected) return { cancelled: true };
      interaction.signal.throwIfAborted();
      if (revision !== this.revision)
        throw new Error('Workspace changed; reopen generation panel.');
      const value = await candidates.read(selected.value.candidate.candidateId);
      return {
        candidateId: value.candidate.candidateId,
        state: 'wiki-preview',
        articles: value.preview.articles.length,
        pages: value.preview.cards.length,
        sourceState: value.sourceState,
        recovered: true,
        modelStarted: false,
        published: false,
      };
    }
    const plan = this.workbench.scanning.generationPlan(target);
    if (![2, 4, 8].includes(interaction.maxPages ?? 0))
      throw new Error('Invalid Wiki card limit; preview the generation form.');
    if (
      !plan ||
      plan.id !== interaction.expectedPlanId ||
      plan.summary.limited ||
      !plan.files.length
    )
      throw new Error(
        'PREVIEW_REQUIRED: Review a nonempty complete Wiki plan.',
      );
    const active = new AbortController();
    this.active = active;
    const guard = () => {
      interaction.signal.throwIfAborted();
      if (
        !vscode.workspace.isTrusted ||
        revision !== this.revision ||
        active.signal.aborted
      )
        throw new Error(
          'Workspace/configuration changed; review a fresh Wiki plan.',
        );
      if (
        vscode.workspace.textDocuments.some(
          (document) =>
            document.isDirty &&
            (contains(target.root, document.uri.fsPath) ||
              contains(target.store, document.uri.fsPath)),
        )
      )
        throw new Error(
          'Save or discard dirty source/knowledge editors before Wiki generation.',
        );
    };
    try {
      guard();
      const antigravity = interaction.backend === 'antigravity';
      const isolatedWindowsProfile =
        antigravity &&
        process.platform === 'win32' &&
        target.configuration.get<boolean>(
          'antigravityIsolatedWindowsProfile',
          true,
        );
      const backendLabel = antigravity
        ? 'Antigravity CLI（90秒模型时限、95秒进程超时；结构化模式可能内部追加turn；观测用量上限40000 tokens，不是精确费用上限）' +
          (isolatedWindowsProfile
            ? '；本次使用独立Windows数据目录，保留原插件状态，不复制凭据'
            : '')
        : 'Codex（总时限60秒）';
      const choice = await vscode.window.showWarningMessage(
        `将以下已保存源码发送给本宿主配置的 ${backendLabel} 模型/提供方：\n${plan.files.map((file) => file.path).join('\n')}\n生成 ${plan.options.language} Wiki：最多 3 篇概述/架构/模块文章及 ${interaction.maxPages} 张关联卡片；一次CLI任务、输出64 KiB。仅保存独立候选，未迁移、未发布，不能单独发布关联卡片。不运行源码；失败不自动重试、不自动切换后端。是否开始？`,
        { modal: true },
        '生成 Wiki 候选 / Generate Wiki',
      );
      if (choice !== '生成 Wiki 候选 / Generate Wiki')
        return { cancelled: true };
      guard();
      const executable = antigravity
        ? {
            command:
              target.configuration.get<string>('antigravityExecutable', '') ||
              (process.platform === 'win32'
                ? join(
                    process.env.LOCALAPPDATA ??
                      join(homedir(), 'AppData', 'Local'),
                    'agy',
                    'bin',
                    'agy.exe',
                  )
                : join(homedir(), '.local', 'bin', 'agy')),
          }
        : await this.backend.executable(
            target.configuration.get<string>('codexExecutable', ''),
          );
      if (
        antigravity &&
        (!isAbsolute(executable.command) ||
          !(await stat(executable.command)).isFile())
      )
        throw new Error(
          '请设置当前宿主的 repoKnowledge.antigravityExecutable 为官方 agy 可执行文件绝对路径。',
        );
      const model = target.configuration.get<string>(
        'antigravityModel',
        'gemini-4-neon-low',
      );
      const env = { ...process.env };
      const proxy = vscode.workspace
        .getConfiguration('http', vscode.Uri.file(target.root))
        .get<string>('proxy', '');
      if (antigravity && proxy) {
        if (!['http:', 'https:'].includes(new URL(proxy).protocol))
          throw new Error('Unsupported HTTP proxy protocol.');
        env.HTTPS_PROXY = proxy;
        env.HTTP_PROXY = proxy;
        env.https_proxy = proxy;
        env.http_proxy = proxy;
      }
      guard();
      const storage = await resolveStoragePath(this.storage.fsPath);
      if (contains(target.root, storage) || contains(target.store, storage))
        throw new Error('Wiki scratch must be outside repository and store.');
      await mkdir(storage, { recursive: true });
      const profileDirectory = isolatedWindowsProfile
        ? join(storage, 'antigravity-windows-profile')
        : undefined;
      if (profileDirectory) await mkdir(profileDirectory, { recursive: true });
      const scratch = await mkdtemp(join(storage, 'wiki-generation-'));
      try {
        interaction.phase?.('running');
        const result = await vscode.window.withProgress(
          {
            location: vscode.ProgressLocation.Notification,
            title: 'Repo Knowledge: 生成 Wiki 候选',
            cancellable: true,
          },
          async (_progress, token) => {
            const cancelled = new AbortController();
            const listener = token.onCancellationRequested(() =>
              cancelled.abort(),
            );
            if (token.isCancellationRequested) cancelled.abort();
            try {
              return await generateWikiCandidate({
                command: executable.command,
                cwd: scratch,
                knowledge: target.knowledge,
                plan,
                maxPages: interaction.maxPages!,
                signal: AbortSignal.any([
                  cancelled.signal,
                  active.signal,
                  this.lifetime.signal,
                  interaction.signal,
                ]),
                assertReady: guard,
                ...(antigravity
                  ? {
                      antigravity: {
                        model,
                        env,
                        ...(profileDirectory ? { profileDirectory } : {}),
                      },
                    }
                  : {}),
              });
            } finally {
              listener.dispose();
            }
          },
        );
        this.workbench.scanning.consumeGenerationPlan(target);
        return result;
      } finally {
        await rmdir(scratch).catch(() => {});
      }
    } finally {
      this.active = undefined;
    }
  }
  dispose(): void {
    this.lifetime.abort();
    this.changes.forEach((listener) => listener.dispose());
    this.commands.forEach((command) => command.dispose());
  }
}
