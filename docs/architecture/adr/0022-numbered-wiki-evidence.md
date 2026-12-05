# ADR 0022: Numbered generation context and named-symbol support

Status: accepted for development. Date: 2026-12-05.

## Decision

A real five-module candidate named generateWikiCandidate while citing ranges that did not include that function. Current hashes, valid ranges and JSON validation did not establish support for the prose.

Wiki generation and manual handoff now present numberedContent with explicit 1-based line prefixes, replacing the raw content field only in the model-facing presentation. The original packet, fingerprint, source bytes, canonical knowledge and saved-candidate schema are unchanged. The numbered JSON representation has its own 128 KiB bound; exceeding it requires a narrower reviewed scope before any model request.

New candidate validation conservatively checks names found in line-leading exported function/class declarations in selected text (ASCII identifiers of at least four characters). When one of those exact identifiers is mentioned in card prose, it must also occur in that card's cited ranges. Article inference uses the union of its referenced cards' ranges. Missing support returns WIKI_EVIDENCE_SYMBOL_MISSING without saving a candidate. This lexical rule is not a language parser, does not cover all languages/aliases/exports and may require narrower claims. Symbol occurrence, including occurrence in comments or strings, is not proof of semantic entailment.

Human/assistant static review remains necessary: the numbered live sample fixed the original missing-function citation but still conflated search with evidence validation and extended an Agent-response size limit to ordinary reading. These two errors were retained, corrected in a separate development-assistant-reviewed candidate and not published. No automatic model retry or repair was added.

## Compatibility and rollback

No persistent format or migration is introduced. Historical candidates remain readable; publication already revalidates their output against a current packet and can now refuse old unsupported claims. Do not rewrite an old candidate silently. Review and prepare a separate corrected candidate or explicitly generate within a narrower scope. Canonical snapshots and historical publication records are not rewritten by this guard.

Downgrading to an earlier compatible build removes this additional generation/publication check; it does not change source or knowledge formats. Keep full-store backups and the stricter review findings when evaluating such a downgrade.

## Evidence

The original five-module response is rejected by an offline replay with identical source bytes and unchanged prose/ranges, after rebinding the packet identity for an independent fixture. A synthetic wrong-range test fails on the prior implementation and passes after the guard. Tests also cover corrected ranges, inference references, exact identifier matching, unchanged packet/hashes and presentation-size refusal.

The real numbered sample produced two articles/three cards from 53,775 bytes in 41,993ms with 36,236 observed tokens, one invocation/observed turn and unchanged canonical data. This is a bounded subsystem overview and reviewed-candidate result, not exhaustive repository documentation or a claim that raw model output is automatically correct. See the final-gates quality evidence.
