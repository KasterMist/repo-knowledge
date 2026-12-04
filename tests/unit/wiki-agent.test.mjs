import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  KnowledgeStore,
  PublishedWikiReader,
} from '../../packages/core/dist/index.js';
import { fixture } from '../helpers.mjs';
async function setup(run) {
  const f = await fixture();
  try {
    const snapshot = JSON.parse(
      await readFile(join(f.repository, 'wiki-preview.json'), 'utf8'),
    );
    const path = join(f.store, 'knowledge.json');
    await writeFile(path, JSON.stringify(snapshot));
    await run(
      f,
      snapshot,
      path,
      new KnowledgeStore(f.repository, f.store, 'wiki-v2'),
    );
  } finally {
    await f.cleanup();
  }
}
test('Wiki agent retrieval searches human rationale and canonical facts, retains labels and checks live staleness', () =>
  setup(async (f, snapshot, path, knowledge) => {
    const reader = new PublishedWikiReader(knowledge),
      before = await readFile(path);
    const found = await reader.search('设计说明');
    assert.equal(found.results[0].id, 'cache-module');
    assert.equal(found.results[0].matches[0].author, 'human');
    const article = await reader.readForAgent('cache-module');
    assert.equal(article.sourceFreshness, 'current');
    assert.equal(article.preview, false);
    assert.equal(article.article.sections, undefined);
    assert.equal(
      article.sections[0].blocks.find((b) => b.kind === 'rationale').author,
      'human',
    );
    assert.deepEqual(await readFile(path), before);
    await writeFile(
      join(f.repository, 'src/cache.ts'),
      '// temporary self-authored changed fixture\n',
    );
    assert.equal(
      (await reader.readForAgent('cache-module')).sourceFreshness,
      'stale',
    );
    snapshot.cards.find((c) => c.id === 'cache-storage').body =
      'Unbound replacement unique-secret-word';
    await writeFile(path, JSON.stringify(snapshot));
    assert.deepEqual((await reader.search('unique-secret-word')).results, []);
    const broken = await reader.readForAgent('cache-module');
    assert.equal(broken.needsReview, true);
    assert.ok(!broken.sections[0].blocks.find((b) => b.type === 'card').card);
  }));
test('Wiki search rejects changed snapshots, invalid query/limit, and oversized full article output', () =>
  setup(async (_f, snapshot, path, knowledge) => {
    const reader = new PublishedWikiReader(knowledge);
    await assert.rejects(reader.search(''));
    await assert.rejects(reader.search('x', 21));
    const original = knowledge.snapshot.bind(knowledge);
    let calls = 0;
    knowledge.snapshot = async () => {
      const value = await original();
      if (++calls === 2) value.snapshotRevision = '0'.repeat(64);
      return value;
    };
    await assert.rejects(reader.search('缓存'), { code: 'REVISION_CONFLICT' });
    knowledge.snapshot = original;
    const article = snapshot.articles[0];
    for (let s = 0; s < 3; s++)
      article.sections.push({
        id: 'large-' + s,
        title: 'Large',
        blocks: Array.from({ length: 15 }, (_, i) => ({
          id: 'large-' + s + '-' + i,
          type: 'note',
          kind: 'context',
          author: 'human',
          body: 'x'.repeat(8000),
          references: [],
        })),
      });
    await writeFile(path, JSON.stringify(snapshot));
    await assert.rejects(reader.readForAgent('overview'), {
      code: 'WIKI_READ_LIMIT',
    });
  }));
