import {
  KnowledgePublication,
  WikiCandidates,
  WikiNoteCandidates,
  type KnowledgeStore,
} from '@repo-knowledge/core';

/** Read-only view inventory. Published candidate files stay archived, never pending again. */
export async function wikiReviewLists(knowledge: KnowledgeStore) {
  const entries = await new KnowledgePublication(knowledge).history();
  const published = new Set(
    entries
      .filter(
        (entry) =>
          entry.state === 'committed' &&
          entry.record.schemaVersion === 3 &&
          ['create-wiki', 'edit-note'].includes(entry.record.operation),
      )
      .map((entry) => entry.record.itemId),
  );
  const reversed = new Set(
    entries
      .filter(
        (entry) =>
          entry.state === 'committed' &&
          entry.record.schemaVersion === 3 &&
          ['restore-wiki', 'remove-wiki', 'rollback-note'].includes(
            entry.record.operation,
          ),
      )
      .map((entry) => entry.record.itemId),
  );
  const candidates = (await new WikiCandidates(knowledge).list())
    .filter((value) => !published.has(value.candidate.candidateId))
    .map((value) => ({
      id: value.candidate.candidateId,
      note: false,
      title: value.preview.articles.map((article) => article.title).join(' · '),
    }));
  const notes = (await new WikiNoteCandidates(knowledge).list())
    .filter((v) => !published.has(v.candidate.candidateId))
    .map((v) => ({
      id: v.candidate.candidateId,
      note: true,
      title:
        '人工说明 · ' +
        v.review.before.articles.find(
          (a) => a.id === v.candidate.request.articleId,
        )!.title +
        ' · ' +
        v.state,
    }));
  const history = entries
    .filter(
      (entry) =>
        entry.state === 'committed' && entry.record.schemaVersion === 3,
    )
    .map((entry) => ({
      id: entry.record.transactionId,
      title: entry.record.operation + ' · ' + entry.record.createdAt,
      note: entry.record.operation === 'edit-note',
      actionable:
        ['migrate-wiki', 'create-wiki', 'edit-note'].includes(
          entry.record.operation,
        ) && !reversed.has(entry.record.transactionId),
    }));
  return { candidates: [...candidates, ...notes], history };
}
