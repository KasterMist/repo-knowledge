import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import {
  installedExtension,
  assertNewerVersion,
} from './installation-state.mjs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [configuration, oldPackage, newPackage, mode = 'replacement'] =
  process.argv.slice(2);
assert.ok(['replacement', 'upgrade'].includes(mode));
const config = JSON.parse(await readFile(configuration, 'utf8'));
const base = await mkdtemp(join(tmpdir(), 'repo-knowledge-install-'));
const profile = join(base, 'profile'),
  extensions = join(base, 'extensions'),
  store = join(base, 'external-knowledge');
await mkdir(join(profile, 'User'), { recursive: true });
await mkdir(extensions);
await mkdir(store);
const fixture = JSON.parse(
  await readFile(
    new URL('../examples/demo/wiki-preview.json', import.meta.url),
    'utf8',
  ),
);
await writeFile(join(store, 'knowledge.json'), JSON.stringify(fixture));
await writeFile(
  join(store, 'retained-human-note.txt'),
  'Self-authored retention sentinel',
);
await writeFile(
  join(profile, 'User/settings.json'),
  JSON.stringify({
    'repoKnowledge.storeDirectory': store,
    'extensions.autoUpdate': false,
  }),
);
const digest = (b) => createHash('sha256').update(b).digest('hex');
const originals = await Promise.all(
  [
    join(store, 'knowledge.json'),
    join(store, 'retained-human-note.txt'),
    join(profile, 'User/settings.json'),
  ].map(async (path) => ({ path, hash: digest(await readFile(path)) })),
);
const invoke = (args) => {
  const r = spawnSync(
    config.command,
    [
      ...(config.prefix ?? []),
      '--user-data-dir',
      profile,
      '--extensions-dir',
      extensions,
      ...args,
    ],
    {
      env: { ...process.env, ...config.env },
      windowsHide: true,
      encoding: 'utf8',
      timeout: 60000,
    },
  );
  assert.equal(
    r.status,
    0,
    'Isolated VS Code CLI operation failed: ' + (r.stderr ?? '').slice(-500),
  );
  return r.stdout;
};
const retained = async () => {
  for (const x of originals)
    assert.equal(digest(await readFile(x.path)), x.hash);
};
const binary = async () => {
  const { directory } = await installedExtension(extensions);
  return digest(await readFile(join(directory, 'dist/extension.cjs')));
};
const installedVersion = async () => {
  return (await installedExtension(extensions)).version;
};
invoke(['--install-extension', resolve(oldPackage), '--force']);
await retained();
const oldBinary = await binary();
const oldVersion = await installedVersion();
invoke(['--install-extension', resolve(newPackage), '--force']);
await retained();
const newBinary = await binary();
const newVersion = await installedVersion();
if (mode === 'upgrade') {
  assertNewerVersion(oldVersion, newVersion);
}
assert.notEqual(oldBinary, newBinary);
invoke(['--uninstall-extension', 'KasterMist.repo-knowledge']);
await retained();
assert.doesNotMatch(
  invoke(['--list-extensions']),
  /KasterMist\.repo-knowledge/iu,
);
invoke(['--install-extension', resolve(newPackage), '--force']);
await retained();
assert.equal(await binary(), newBinary);
assert.equal(await installedVersion(), newVersion);
const result = {
  schemaVersion: 1,
  platform: process.platform,
  oldVsixSha256: digest(await readFile(oldPackage)),
  newVsixSha256: digest(await readFile(newPackage)),
  oldInstalled: true,
  developmentReplacementInstalled: true,
  differentBinary: true,
  uninstalled: true,
  reinstalled: true,
  externalKnowledgeUnchanged: true,
  userSettingsUnchanged: true,
  oldVersion,
  newVersion,
  sameProductVersionReplacement: oldVersion === newVersion,
  newerVersionUpgrade: mode === 'upgrade',
  modelRequests: 0,
  activationTested: false,
};
await writeFile(join(base, 'result.json'), JSON.stringify(result, null, 2));
console.log(
  JSON.stringify({ ...result, evidencePath: join(base, 'result.json') }),
);
