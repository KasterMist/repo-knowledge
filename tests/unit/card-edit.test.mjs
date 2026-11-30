import test from 'node:test';
import assert from 'node:assert/strict';
import { safeMarkdown } from '../../packages/vscode-extension/dist/safe-markdown.js';
import {
  cardEditHtml,
  cardEditMessage,
} from '../../packages/vscode-extension/dist/card-edit-view.js';
test('card editor accepts only body/reason and escapes stored text without command or identity injection', () => {
  for (const value of [
    null,
    { action: 'submit', body: 'x', reason: 'r', id: 'other' },
    { action: 'submit', body: '', reason: 'r' },
    { action: 'submit', body: 'x'.repeat(16001), reason: 'r' },
    { action: 'publish', body: 'x', reason: 'r' },
  ])
    assert.equal(cardEditMessage(value), undefined);
  assert.deepEqual(
    cardEditMessage({ action: 'submit', body: '正文', reason: '澄清' }),
    { action: 'submit', body: '正文', reason: '澄清' },
  );
  const html = cardEditHtml(
    { title: '<img>', revision: 1, body: '</textarea><script>bad()</script>' },
    '<root>',
    'a'.repeat(32),
  );
  assert.match(html, /&lt;\/textarea&gt;/u);
  assert.doesNotMatch(html, /<script>bad|<img>|command:/u);
  assert.match(html, /form-action 'none'/u);
});

test('saved draft action is distinct from candidate submission', () => {
  assert.deepEqual(
    cardEditMessage({ action: 'saveDraft', body: '保存', reason: '稍后继续' }),
    { action: 'saveDraft', body: '保存', reason: '稍后继续' },
  );
  assert.equal(
    cardEditMessage({
      action: 'saveDraft',
      body: '保存',
      reason: '理由',
      path: 'elsewhere',
    }),
    undefined,
  );
});

test('preview accepts bounded body without a save reason and never enables source links or raw HTML', () => {
  const body = '**正文** <img src=x onerror=bad()> [运行](command:bad)';
  assert.deepEqual(cardEditMessage({ action: 'preview', body, reason: '' }), {
    action: 'preview',
    body,
    reason: '',
  });
  assert.equal(
    cardEditMessage({ action: 'submit', body, reason: '' }),
    undefined,
  );
  assert.equal(
    cardEditMessage({ action: 'preview', body: 'x'.repeat(16001), reason: '' }),
    undefined,
  );
  assert.equal(
    cardEditMessage({ action: 'preview', body, reason: '', path: 'other' }),
    undefined,
  );
  const html = safeMarkdown(body);
  assert.match(html, /<strong>正文<\/strong>/u);
  assert.doesNotMatch(html, /<img|<a|command:/u);
});

// The note form cannot submit card draft actions or client-supplied identities.
test('human note form enforces its narrower bound and escapes note bodies', async () => {
  const { noteEditMessage } =
    await import('../../packages/vscode-extension/dist/card-edit-view.js');
  for (const value of [
    { action: 'saveDraft', body: 'x', reason: 'r' },
    { action: 'submit', body: 'x'.repeat(8001), reason: 'r' },
    { action: 'submit', body: 'x', reason: 'r', articleId: 'forged' },
    { action: 'submit', body: 'x', reason: 'r', baseSnapshot: 'forged' },
  ])
    assert.equal(noteEditMessage(value), undefined);
  assert.equal(
    noteEditMessage({ action: 'preview', body: 'x', reason: '' }).action,
    'preview',
  );
  const html = cardEditHtml(
    {
      title: '人工说明',
      revision: 1,
      body: '</textarea><script>bad()</script>',
    },
    'root',
    'a'.repeat(32),
    '',
    true,
  );
  assert.match(html, /编辑人工文章说明/u);
  assert.match(html, /maxlength="8000"/u);
  assert.match(html, /id="saveDraft" hidden disabled/u);
  assert.doesNotMatch(html, /<script>bad/u);
});
