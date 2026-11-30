import test from 'node:test';
import assert from 'node:assert/strict';
import { symlink, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fixture } from '../helpers.mjs';
import { matchWorkspaceRoot } from '../../packages/vscode-extension/dist/workspace-root.js';

test('workspace repository lookup accepts a filesystem alias but never an adjacent root', async () => {
  const f = await fixture();
  try {
    const alias = join(f.directory, 'workspace alias');
    await symlink(
      f.repository,
      alias,
      process.platform === 'win32' ? 'junction' : 'dir',
    );
    const folder = { uri: { fsPath: alias } };
    assert.equal(await matchWorkspaceRoot([folder], f.repository), folder);
    const adjacent = join(f.directory, 'other');
    await mkdir(adjacent);
    assert.equal(await matchWorkspaceRoot([folder], adjacent), undefined);
  } finally {
    await f.cleanup();
  }
});
