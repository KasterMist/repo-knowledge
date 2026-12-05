import { escapeHtml } from './home-view.js';
import { generationDefaults } from './generation-session.js';

// Kept as a separate pure string so the shipped browser event loop can be tested offline.
export const generationClient = `
const api = acquireVsCodeApi();
const form = document.getElementById('generation-form');
const fields = ['include', 'exclude', 'language', 'maxFiles', 'maxKiB', 'maxPages', 'output', 'backend'];
const read = () => Object.fromEntries(fields.map(name => [name, document.getElementById(name).value]));
let plan;
function invalidate() {
  plan = undefined;
  document.getElementById('generate').disabled = true;
  document.getElementById('summary').textContent = '表单已变更，请重新预览。';
  document.getElementById('files').replaceChildren();
  api.postMessage({ action: 'invalidate' });
}
form.addEventListener('input', invalidate);
document.getElementById('backend').addEventListener('change', () => {
  if (document.getElementById('backend').value === 'antigravity') document.getElementById('output').value = 'wiki';
});
form.addEventListener('change', invalidate);
form.addEventListener('submit', event => { event.preventDefault(); api.postMessage({ action: 'preview', form: read() }); });
document.getElementById('generate').addEventListener('click', () => {
  if (plan) api.postMessage({ action: 'generate', form: read(), planId: plan.id });
});
for (const action of ['cancel', 'recover', 'review', 'recoverWiki', 'reviewWiki'])
  document.getElementById(action).addEventListener('click', () => api.postMessage({ action }));
window.addEventListener('message', event => {
  const state = event.data;
  if (state?.type !== 'generation-state') return;
  const labels = { idle: '请填写范围并预览。', scanning: '正在静态扫描，未调用模型…', previewed: '请检查下方文件清单。', confirming: '等待源码发送确认…', running: '正在生成候选，可取消；尚未发布…', recovering: '正在检查已有任务；仅明确重试后才调用模型…', finished: '操作完成；如有候选，请另行审阅发布。', cancelled: '操作已取消。', failed: '操作失败，未自动重试或发布。' };
  document.getElementById('status').textContent = labels[state.phase] || state.phase;
  if (state.phase === 'finished' && state.result?.state === 'pending-review')
    document.getElementById('status').textContent = (state.result.recovered ? '已找回 ' : '已保存 ') + state.result.pages + ' 张待审阅卡片（一个批次）；尚未发布。';
  if (state.phase === 'finished' && state.result?.state === 'previously-published')
    document.getElementById('status').textContent = '该任务已进入发布历史，不会再次生成或发布。';
  if (state.phase === 'finished' && state.result?.state === 'wiki-preview')
    document.getElementById('status').textContent = (state.result.recovered ? '已找回 ' : '已保存 ') + state.result.articles + ' 篇 Wiki 文章与 ' + state.result.pages + ' 张关联卡片候选；未发布、未迁移。点击查看 Wiki 候选阅读。';
  fields.forEach(name => document.getElementById(name).disabled = state.busy);
  ['preview', 'recover', 'review', 'recoverWiki', 'reviewWiki'].forEach(name => document.getElementById(name).disabled = state.busy);
  document.getElementById('cancel').disabled = !state.busy;
  plan = state.phase === 'previewed' ? state.plan : undefined;
  document.getElementById('generate').disabled = state.busy || !plan || plan.summary.limited || !plan.files.length;
  document.getElementById('error').textContent = state.error || '';
  document.getElementById('result').textContent = state.result ? JSON.stringify(state.result, null, 2) : '';
  if (plan) {
    document.getElementById('summary').textContent = plan.files.length + ' 个文件 · ' + plan.summary.selectedBytes + ' bytes · ' + (plan.summary.limited ? '覆盖不完整，请缩小范围后重新预览' : '覆盖完整') + ' · 跳过统计 ' + JSON.stringify(plan.summary.skipped);
    const items = plan.files.map(file => {
      const item = document.createElement('li');
      item.textContent = file.path + ' · ' + file.bytes + ' bytes';
      return item;
    });
    document.getElementById('files').replaceChildren(...items);
  } else if (!state.busy) {
    document.getElementById('summary').textContent = '重新生成前请重新预览。';
    document.getElementById('files').replaceChildren();
  }
});`;

export function generationHtml(
  repository: string,
  host: string,
  nonce: string,
) {
  if (!/^[a-f0-9]{32}$/u.test(nonce)) throw new Error('Invalid webview nonce');
  const input = (
    name: keyof typeof generationDefaults,
    title: string,
    extra = '',
  ) =>
    `<label for="${name}">${title}</label><input id="${name}" name="${name}" value="${escapeHtml(generationDefaults[name])}" ${extra}>`;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'">
<title>生成知识候选</title><style nonce="${nonce}">
body { font-family:var(--vscode-font-family); color:var(--vscode-foreground); background:var(--vscode-editor-background); max-width:960px; margin:auto; padding:24px; }
p { line-height:1.65; } .path, li, pre { overflow-wrap:anywhere; } pre { white-space:pre-wrap; } .muted { color:var(--vscode-descriptionForeground); }
form { display:grid; grid-template-columns:minmax(160px, 1fr) minmax(180px, 3fr); gap:14px; padding:20px; border:1px solid var(--vscode-panel-border); }
input, select { font:inherit; min-width:0; color:var(--vscode-input-foreground); background:var(--vscode-input-background); border:1px solid var(--vscode-input-border, transparent); padding:8px; }
button { font:inherit; cursor:pointer; color:var(--vscode-button-foreground); background:var(--vscode-button-background); border:1px solid transparent; padding:9px 14px; margin:4px 8px 4px 0; }
button:hover { background:var(--vscode-button-hoverBackground); } button:disabled { opacity:.5; cursor:default; } :focus-visible { outline:2px solid var(--vscode-focusBorder); outline-offset:2px; }
#error { color:var(--vscode-errorForeground); } #files { max-height:320px; overflow:auto; } .full { grid-column:1 / -1; }
@media (max-width:600px) { form { grid-template-columns:1fr; } }
</style></head><body><h1>生成知识候选 / Generate knowledge</h1>
<p class="path">${escapeHtml(repository)}</p><p class="muted">${escapeHtml(host)}</p>
<p>选择后端、填写范围并预览源码清单，再单独确认发送给模型。Antigravity CLI 当前生成 Wiki 与关联卡片。结果只保存候选；请另行图形审阅并确认发布，不会自动迁移或发布。</p>
<form id="generation-form">
<label for="backend">生成后端</label><select id="backend"><option value="codex">Codex</option><option value="antigravity">Antigravity CLI（Wiki＋卡片）</option></select>
<label for="output">生成内容</label><select id="output"><option value="cards">Agent 卡片候选</option><option value="wiki">Wiki 文章＋关联卡片候选</option></select>
${input('include', '包含范围 / Include', 'required maxlength="8192"')}
${input('exclude', '排除范围 / Exclude', 'maxlength="8192"')}
<label for="language">语言 / Language</label><select id="language"><option value="zh-CN">简体中文</option><option value="en">English</option></select>
${input('maxFiles', '最多文件数', 'type="number" min="1" max="200" required')}
${input('maxKiB', '总读取上限 KiB', 'type="number" min="1" max="2048" required')}
<label for="maxPages">最多候选卡片</label><select id="maxPages"><option value="2">2</option><option value="4">4</option><option value="8">8</option></select>
<p class="full muted">相对 POSIX glob，以逗号分隔，支持 *、**、?。每文件最多 64 KiB，敏感路径和符号链接始终排除。Codex 单次模型任务最多 60 秒；Antigravity CLI 模型时限 90 秒、进程上限 95 秒、完整链路约 100 秒。输出上限 64 KiB；不是精确费用上限。</p>
<div class="full"><button id="preview" type="submit">预览源码范围</button></div></form>
<h2>本次源码清单</h2><p id="summary">尚未扫描；打开页面不会请求模型。</p><ul id="files"></ul>
<button id="generate" type="button" disabled>确认并生成候选</button><button id="cancel" type="button" disabled>取消当前操作</button>
<button id="recover" type="button">找回结果 / 明确重试</button><button id="review" type="button">查看新增待审阅</button>
<button id="recoverWiki" type="button">找回已保存 Wiki（不重试）</button><button id="reviewWiki" type="button">查看 Wiki 候选</button>
<p id="status" role="status" aria-live="polite">请填写范围并预览。</p><pre id="error" role="alert"></pre><details><summary>任务详情 / Task details</summary><pre id="result"></pre></details>
<p class="muted">预览只静态读取文件。生成前另有源码发送确认；已有结果找回不请求模型。卡片无结果时明确重试需要再次确认。Wiki 每次最多 3 篇文章，一次受限模型任务；失败不自动重试，无已保存结果时须重新预览生成。Wiki 文章事实引用同批卡片，推测标为模型；不替代正式卡片，也不能单独发布。关闭页面取消活动任务，已保存结果仍可找回。</p>
<script nonce="${nonce}">${generationClient}</script></body></html>`;
}
