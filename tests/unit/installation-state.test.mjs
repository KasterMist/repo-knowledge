import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  installedExtension,
  assertNewerVersion,
} from '../../scripts/installation-state.mjs';

test('upgrade comparison refuses same version, downgrade and non-release version strings', () => {
  for (const [oldVersion, newVersion] of [
    ['0.1.9', '0.2.0'],
    ['1.9.9', '2.0.0'],
    ['0.1.9', '0.1.10'],
  ])
    assert.doesNotThrow(() => assertNewerVersion(oldVersion, newVersion));
  for (const [oldVersion, newVersion] of [
    ['0.1.0', '0.1.0'],
    ['1.9.9', '1.8.99'],
    ['1.0.0', '0.99.99'],
    ['0.1.0', '0.2.0-alpha.1'],
  ])
    assert.throws(() => assertNewerVersion(oldVersion, newVersion));
});

test('active version comes from VS Code index despite obsolete version directories', async () => {
  const base = await mkdtemp(join(tmpdir(), 'repo-knowledge-install-index-'));
  try {
    for (const version of ['0.1.0', '0.2.0']) {
      const directory = join(base, `kastermist.repo-knowledge-${version}`);
      await mkdir(directory);
      await writeFile(
        join(directory, 'package.json'),
        JSON.stringify({
          name: 'repo-knowledge',
          publisher: 'KasterMist',
          version,
        }),
      );
    }
    const entry = {
      identifier: { id: 'kastermist.repo-knowledge' },
      version: '0.2.0',
      relativeLocation: 'kastermist.repo-knowledge-0.2.0',
    };
    const index = async (entries) =>
      writeFile(join(base, 'extensions.json'), JSON.stringify(entries));
    await index([entry]);
    assert.equal((await installedExtension(base)).version, '0.2.0');
    for (const entries of [
      [entry, entry],
      [],
      [{ ...entry, relativeLocation: '../other' }],
      [{ ...entry, version: '0.1.0' }],
    ]) {
      await index(entries);
      await assert.rejects(installedExtension(base));
    }
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});
