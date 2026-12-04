import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import {
  KnowledgeStore,
  KnowledgePublication,
} from '../../packages/core/dist/index.js';
import { createServer } from '../../packages/mcp-server/dist/index.js';
import { fixture, root } from '../helpers.mjs';

test(
  'v2 MCP supports six tools, full published articles and article-preserving publication; shipped CLI accepts reviewed v2',
  { timeout: 20000 },
  async () => {
    const f = await fixture();
    let server, client;
    try {
      const path = join(f.store, 'knowledge.json');
      const original = JSON.parse(await readFile(path, 'utf8'));
      const preview = JSON.parse(
        await readFile(join(f.repository, 'wiki-preview.json'), 'utf8'),
      );
      const wiki = {
        ...original,
        schemaVersion: 2,
        articles: preview.articles,
      };
      await writeFile(path, JSON.stringify(wiki, null, 2) + '\n');
      const before = await readFile(path);
      const knowledge = new KnowledgeStore(f.repository, f.store, 'wiki-v2');
      server = createServer(knowledge);
      client = new Client({
        name: 'wiki-runtime-self-authored',
        version: '1.0.0',
      });
      const [clientTransport, serverTransport] =
        InMemoryTransport.createLinkedPair();
      await server.connect(serverTransport);
      await client.connect(clientTransport);
      assert.equal((await client.listTools()).tools.length, 6);
      const call = async (name, args = {}) => {
        const result = await client.callTool({ name, arguments: args });
        assert.notEqual(result.isError, true);
        return JSON.parse(result.content[0].text);
      };
      assert.equal((await call('get_knowledge_status')).schemaVersion, 2);
      assert.ok(
        (await call('search_knowledge', { query: '读取' })).results.length,
      );
      const read = await call('read_knowledge', { id: 'read-fallback' });
      assert.equal(read.stale, false);
      const found = await call('search_wiki', { query: '设计说明' });
      assert.equal(found.results[0].id, 'cache-module');
      assert.match(found.freshness, /unchecked/u);
      const article = await call('read_wiki_article', { id: 'cache-module' });
      assert.equal(article.preview, false);
      assert.equal(article.sourceFreshness, 'current');
      const note = article.sections
        .flatMap((s) => s.blocks)
        .find((b) => b.kind === 'rationale');
      assert.equal(note.author, 'human');
      assert.match(note.body, /自编演示作者/u);
      assert.deepEqual(await readFile(path), before);
      const input = {
        id: read.card.id,
        baseRevision: read.card.revision,
        baseSnapshot: read.snapshotRevision,
        reason: '自编兼容测试',
        proposedCard: {
          ...read.card,
          revision: 2,
          body: read.card.body + '\n人工核对。',
        },
      };
      const pending = await call('propose_knowledge_update', input);
      assert.equal(pending.state, 'pending-review');
      assert.deepEqual(await readFile(path), before);
      const publication = new KnowledgePublication(knowledge);
      const review = await publication.previewProposal(pending.proposalId);
      await publication.publish(pending.proposalId, review.token);
      assert.equal(
        (await call('read_knowledge', { id: 'read-fallback' })).card.revision,
        2,
      );
      assert.deepEqual(
        (await knowledge.snapshot()).snapshot.articles,
        wiki.articles,
      );
      const wrong = await client.callTool({
        name: 'propose_knowledge_update',
        arguments: input,
      });
      assert.equal(wrong.isError, true);
      assert.equal(JSON.parse(wrong.content[0].text).code, 'REVISION_CONFLICT');
      const after = await readFile(path);
      const cli = new Client({ name: 'compatible-cli-test', version: '1.0.0' });
      try {
        await cli.connect(
          new StdioClientTransport({
            command: process.execPath,
            args: [
              join(root, 'packages/vscode-extension/dist/server.cjs'),
              '--repository',
              f.repository,
              '--store',
              f.store,
            ],
            stderr: 'pipe',
          }),
        );
        const status = await cli.callTool({
          name: 'get_knowledge_status',
          arguments: {},
        });
        assert.notEqual(status.isError, true);
        assert.equal(JSON.parse(status.content[0].text).schemaVersion, 2);
        const full = await cli.callTool({
          name: 'read_wiki_article',
          arguments: { id: 'overview' },
        });
        assert.notEqual(full.isError, true);
        assert.equal(JSON.parse(full.content[0].text).preview, false);
      } finally {
        await cli.close();
      }
      assert.deepEqual(await readFile(path), after);
    } finally {
      await client?.close();
      await server?.close();
      await f.cleanup();
    }
  },
);
