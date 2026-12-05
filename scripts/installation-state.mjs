import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export function assertNewerVersion(previous, next) {
  const parts = (version) => {
    assert.match(version, /^\d+\.\d+\.\d+$/u);
    return version.split('.').map(Number);
  };
  const oldParts = parts(previous),
    newParts = parts(next);
  const changed = newParts.findIndex(
    (value, index) => value !== oldParts[index],
  );
  assert.ok(
    changed >= 0 && newParts[changed] > oldParts[changed],
    'Upgrade requires a strictly newer installed version',
  );
}

// VS Code can retain obsolete version directories until its next restart.
// extensions.json, rather than a directory count, identifies the installed version.
export async function installedExtension(extensions) {
  const index = JSON.parse(
    await readFile(join(extensions, 'extensions.json'), 'utf8'),
  );
  assert.ok(Array.isArray(index));
  const entries = index.filter(
    (entry) =>
      entry.identifier?.id?.toLowerCase() === 'kastermist.repo-knowledge',
  );
  assert.equal(entries.length, 1);
  const entry = entries[0];
  assert.match(entry.version, /^\d+\.\d+\.\d+$/u);
  assert.equal(
    entry.relativeLocation,
    `kastermist.repo-knowledge-${entry.version}`,
  );
  const directory = join(extensions, entry.relativeLocation);
  const manifest = JSON.parse(
    await readFile(join(directory, 'package.json'), 'utf8'),
  );
  assert.equal(manifest.version, entry.version);
  assert.equal(manifest.name, 'repo-knowledge');
  assert.equal(manifest.publisher.toLowerCase(), 'kastermist');
  return { directory, version: entry.version };
}
