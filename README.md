# Repo Knowledge

2026-12-05 evidence-quality follow-up (no release): Wiki generation/handoff now present numbered source lines and reject named exported symbols absent from cited ranges. A five-module sample produced two articles/three cards; static review corrected two overbroad claims in a separate unpublished candidate, retaining raw output. MCP setup previews eager read tools; cold-start reliability is still unresolved. Windows independent editor acceptance awaits its workspace trust step. See [current evidence](docs/development/final-gates-2026-12-05.zh-CN.md).

2026-12-05 Windows follow-up (no release): Antigravity Wiki generation now defaults to a dedicated child-process data directory while retaining the original plugin state. The core profile interface generated one article/two cards with canonical knowledge unchanged; native official chat still has an OAuth network timeout. A five-module/two-card attempt saved a candidate but has a citation-support finding, so semantic quality and cold-start MCP reliability remain open. Earlier dated entries below are historical. See [current evidence and limits](docs/development/antigravity-windows-closeout.zh-CN.md).

2026-12-05 diagnostic follow-up: a five-module response was rejected for a 220-line evidence range. The model-facing schema/prompt now describe the existing 200-line limit; runtime guards remain unchanged. A same-source live verification timed out without a candidate, so broader generation quality remains unverified. See [diagnostic evidence](docs/development/generation-quality-diagnostic.zh-CN.md). No release.

2026-12-05 checkpoint (no release): Remote SSH Antigravity graphical generation, candidate reading and model-free recovery passed. Linux completed four independent T21 arms: natural and explicit retrieval recovered recorded rationale; reuse did not retrieve. Windows/Linux isolated 0.1.0→0.2.0 fixture upgrades preserved data; product version remains unchanged. Windows Antigravity generation is blocked by existing executable plugins; a five-module quality attempt failed without a candidate. See the [current development guide](docs/user/development-preview.zh-CN.md) and [evidence / remaining gates](docs/development/closeout-2026-12-05.zh-CN.md). Earlier dated entries below are historical.

2026-12-04: official Antigravity VS Code chat (host 1.14.0, Gemini 4 Neon Medium) actually called status/search_wiki/read_wiki_article on a self-authored Remote SSH fixture. Expanded tool arguments/results confirm published article r3, current evidence and human rationale attribution. Initial tool-unavailable replies are retained; first-turn reliability and graphical generation handoff remain separate gates. See [acceptance](docs/development/antigravity-ide-acceptance.zh-CN.md). No release.

Development MCP adds search_wiki/read_wiki_article for full published v2 articles and labelled human/model notes, with canonical-card bindings, live evidence checks and bounded read-only responses. Six tools are now advertised; the original four card tools remain compatible. v1 is never migrated automatically. See [guide](docs/user/wiki-mcp.zh-CN.md). Agent-specific real acceptance is tracked separately.

Development: the generation form now selects Codex or an automatic Antigravity CLI Wiki-and-card backend, retaining source confirmation, cancellation, bounded structured output, saved-candidate recovery and separate publication. The new adapter generated one article/two cards on Linux CLI 1.5.24 with canonical knowledge unchanged. Official VS Code chat reading evidence is separate above; graphical generation handoff remains unverified. See [backend guide](docs/user/antigravity-backend.zh-CN.md).

2026-12-04: Linux Antigravity CLI 1.5.20 passed bounded real MCP retrieval, generation of one article/two cards, validated candidate import, separately reviewed fixture publication and new-conversation retrieval. This verifies CLI/core interoperability, not the VS Code chat/graphical handoff or an automatic generation adapter. Windows remains unverified. See [evidence](docs/development/antigravity-acceptance.zh-CN.md).

Antigravity generation handoff is available: prepare a source-confirmed task, run it in Antigravity chat, then import bounded JSON through existing Wiki candidate/evidence guards. This is manual handoff, not an automatic generation API. Linux CLI/core evidence is recorded above; graphical handoff acceptance remains pending.

Antigravity MCP setup previews standard JSON for the selected host/repository without changing configuration. Shared cards and published Wiki use the same canonical store; generation is selected separately in the form. The official VS Code chat and its backend location remain unverified. See [guide](docs/user/antigravity.zh-CN.md).

2026-12-03 closeout (no release): bounded evaluation found explicit retrieval useful but no natural/reuse tool calls in the new Windows sample. Isolated Windows/Linux old-package replacement, uninstall/reinstall and external-data retention passed; both packages still use version 0.1.0, so a new-version upgrade remains unverified. See [evidence](docs/development/t21-t22-closeout.zh-CN.md).

T27 scoped acceptance completed on 2026-11-30: the development Wiki article reader and bounded generation/publication path are verified on self-authored Windows-native and Remote SSH-to-Linux fixtures, including actual graphical review, cancellation, publication, refresh and rollback. See [final evidence](docs/development/t27-final-acceptance.zh-CN.md). Final distribution remains open; the published M1 package is unchanged. This does not establish large-repository quality or other agent compatibility.

T28 development: human article notes now have graphical editing/Markdown preview, durable candidate reopening, difference review, independent native publication confirmation and monotonic rollback. Windows-native and Remote SSH note flows are verified on self-authored fixtures; final PR checks are tracked separately. See [acceptance](docs/development/t28-final-acceptance.zh-CN.md) and [user guide](docs/user/wiki-note-editing.zh-CN.md). Card draft/conflict and impact-maintenance workflows remain available. Stores containing the new note-history operations require a compatible build even after content rollback; see ADR 0020.

Development increment (2026-11-24): impact review also opens a graphical card-maintenance panel. Edit a selected card or enter its existing, separately confirmed single-card generation flow; a reviewed scope plan is still required. The original JSON report remains available. No automatic generation or publication.

Development increment (2026-11-23): the card-body form supports an explicit restricted Markdown preview before saving. Preview does not validate source freshness, call a model, save or publish knowledge. It is not included in the published M1 package.

[简体中文](README.zh-CN.md)

Shared repository knowledge for developers and coding agents, targeting VS Code on **Windows and Linux**.
Windows VS Code **Remote SSH to Linux is a required workflow**. See the [Remote SSH setup and acceptance guide](docs/user/remote-ssh.zh-CN.md).

## Status: M1 alpha available

Implemented: runtime-validated knowledge cards, source freshness checks, lexical search, standalone STDIO MCP tools, immutable update proposals and VS Code commands for browsing, diagnostics and Codex configuration. Includes a self-authored three-card demo.

Download [v0.1.0-alpha.1](https://github.com/KasterMist/repo-knowledge/releases/tag/v0.1.0-alpha.1) from GitHub Releases and install repo-knowledge-0.1.0.vsix using Install from VSIX. **M1 is complete for Windows-native Codex and Windows Remote SSH to Linux**, including public-package verification on Windows/Linux. VSIX/product version: 0.1.0; knowledge schema: 1. Native Linux editor-host CI is separate from native Linux desktop Codex, which remains unverified and outside the first alpha's compatibility claim. Protocol tests alone do not establish Codex integration. The published M1 package has no Wiki generation or proposal review/publication UI; there is no Marketplace release. See the [project task/status checkpoint](docs/development/project-status.zh-CN.md), [M1 acceptance](docs/development/m1-acceptance.md) and the [roadmap](docs/product/roadmap.md).

## Planned workflow

M2 implementation and scoped acceptance are complete: source-scope Wiki/card browsing, evidence navigation, durable JSON drafts, proposal diffs, confirmed publication and monotonic rollback. Windows-native and Remote SSH UI results, independent history/content inspection and Windows/Linux packaged-editor CI are recorded in [M2 acceptance](docs/development/m2-acceptance.md). This work is not included in the published M1 package and has no separate M2 release yet. See the [workbench guide](docs/user/workbench.zh-CN.md). User-initiated generation remains M3.

The user decides whether to generate Wiki pages and knowledge cards, selects the scope and explicitly starts generation. Read a structured Wiki, correct shared cards and let Codex retrieve evidence through MCP. Source changes can be checked for staleness; regeneration and incremental updates are also user-initiated and produce candidates for user review and confirmed publication. Human edits and source versions must be preserved. This means persistent project knowledge, not model training.

M3/T14 development now provides explicitly invoked include/exclude/language/byte-limited static scan previews and external metadata-only plans. It does not call a model or generate knowledge. See the [generation guide](docs/user/generation.zh-CN.md) and [M3 checkpoint](docs/development/m3-acceptance.md).

M3 development includes new-card candidate review/publication and an explicitly confirmed Generate Knowledge Candidate command with restricted Codex preflight. Self-authored Windows and Remote SSH editor generation succeeded and saved reviewable candidates with canonical knowledge unchanged. Metadata-only job receipts, explicit retry and recovery, source-confirmation/progress cancellation, and new-batch publication/removal are accepted for the self-authored Windows/Remote SSH scope. M3 scoped acceptance is complete; it remains unreleased. Wiki navigation still uses source scopes; this is not whole-repository multi-pass generation or a separate article hierarchy. No manual import is enabled. See [the generation guide](docs/user/generation.zh-CN.md), [ADR 0007](docs/architecture/adr/0007-reviewed-creation.md) and [ADR 0008](docs/architecture/adr/0008-explicit-codex-generation.md).

T17 development includes immutable external dependency baselines and explicit Capture Dependency Baseline / Review Knowledge Changes commands. Reports include reverse file-to-card dependencies; Windows/Remote SSH no-change report UI is accepted. Conservative possible-rename hints are implemented; changed-file GUI acceptance is complete on Windows/SSH; report-target navigation is accepted on both hosts. See [the increment boundary](docs/development/t17-impact-core.md).

T18 development adds explicit Git worktree/branch store binding and HEAD/index-bound reviewed operations. Existing Git stores require a fresh binding workflow; legacy pending metadata is not automatically adopted. Implementation and scoped acceptance are tracked in [Issue #41](https://github.com/KasterMist/repo-knowledge/issues/41); Windows-native and Remote SSH binding cancellation, confirmed binding, feature-branch refusal and return-to-main recovery are accepted. See [the migration contract](docs/architecture/adr/0011-repository-context.md). No new release.

T19 development adds captured proposal bases, conservative field-level three-way reports and explicitly acknowledged merge drafts. Conflicting fields keep current human content until reviewed; no model or publication is started by merging. Legacy records without a base cannot be merged. Windows-native and Remote SSH report, cancellation, unresolved-conflict refusal, saved resolution and confirmed human-content-preserving publication are accepted; see [the contract](docs/architecture/adr/0012-three-way-merge.md) and [Issue #44](https://github.com/KasterMist/repo-knowledge/issues/44). Unreleased.

T20 development adds an explicitly confirmed Generate Card Update for one existing card and Recover Incremental Result without model work. Selected current-source evidence, captured bases, timing/attempted-turn receipts and existing confirmed publication/rollback are retained. Windows-native and Remote SSH scoped beta acceptance is complete: real updates, timing records, confirmed publication, source-consistent rollback and independent installed-MCP reads. This is not whole-repository regeneration or a new release. See [M4 acceptance](docs/development/m4-acceptance.md). See [ADR 0013](docs/architecture/adr/0013-incremental-attempts.md) and [Issue #47](https://github.com/KasterMist/repo-knowledge/issues/47).

Development adds a unified graphical home and generation form: scope, language and limits, inline source preview, explicit generation confirmation, progress/cancellation, results and recovery. Opening a view never starts model work; candidates still require separate review/publication. Independent human Wiki articles remain T27. T27.1 adds the prepared article model; T27.2 adds a read-only article preview with a hierarchy, restricted Markdown formatting, live canonical-card/evidence checks and host-routed source navigation. T27.3 adds explicit bounded Wiki-and-card candidate generation from the unified form, with a separate labelled reader and no-model recovery of saved results. The active store/MCP remain v1; article publication/migration is still deferred. See the [Wiki generation guide](docs/user/wiki-generation.zh-CN.md). See [the reader guide](docs/user/wiki-preview.zh-CN.md). See [the T27 checkpoint](docs/development/t27-wiki.zh-CN.md). See [T25–T28](docs/product/frontend-delivery.zh-CN.md) and [T26 implementation/evidence](docs/development/t26-generation-panel.zh-CN.md). Unreleased; the published M1 package is unchanged.

## Development

Wiki review now offers a separate native confirmation for the displayed migration/publication/rollback target. Cancellation writes nothing; editor and bundled MCP CLI read both v1/v2 without automatic migration. Final published-panel/visual/Remote SSH acceptance remains pending.

Graphical Wiki review from the home shows before/target columns for migration, joint candidates and rollback. Writing requires a separate native confirmation; compatible editor/MCP readers do not automatically migrate v1 knowledge.

T27.4c work has started with a live canonical Wiki reader and stale-navigation/mixed-snapshot refusal. UI confirmation and runtime activation are still pending; see the [interface checkpoint](docs/development/t274-interface.zh-CN.md). No user migration is enabled.

T27.4b adds core-only reviewed migration, raw-byte backup, atomic joint article/card publication and head-only rollback/recovery with retained article history. Default editor/CLI activation is still deferred to T27.4c. See the [transaction checkpoint](docs/development/t274-transactions.zh-CN.md); no end-user migration command or new release is enabled.

T27.4a prepares explicitly opted-in v2 core compatibility: card writers, rollback and history/recovery preserve full articles and human notes. T27.4b provides the core migration/joint transactions; default editor/MCP entry points still accept v1 only and user activation remains pending. See the [compatibility checkpoint](docs/development/t274-runtime.zh-CN.md). No user data is upgraded by this change.

T21 preparation adds an [offline, traceable evaluation protocol](docs/development/t21-evaluation.zh-CN.md) for baseline/natural/explicit knowledge use and independent-conversation reuse. Static fixture preparation and record validation make no model calls. Windows/Remote SSH baseline and natural-task samples are recorded, including a Windows command-scope deviation and unconfirmed MCP use. Bounded programmatic explicit retrieval completed on Windows/Linux with captured MCP events; subsequent evaluation is automated. See [the results and limitations](docs/development/t21-programmatic.zh-CN.md). No general effectiveness claim or new release is made.

Use Node.js **24.19.0** and npm **12.2.1** on Windows or Linux:

```text
npm install --global npm@12.2.1
npm ci
npm run check
npm run build
npm run package:vsix
```

Install the resulting `dist/repo-knowledge-0.1.0.vsix` through VS Code's Install from VSIX command. Run **Repo Knowledge: Open Three-Card Demo**, trust the self-authored demo, then **Search Cards**, **Diagnose Standalone MCP** and **Show Codex MCP Setup**. Merge the generated table into Codex config.toml and restart Codex. The command previews configuration and does not overwrite existing settings. See the [Chinese setup guide](docs/user/quickstart.zh-CN.md).

Native preview uses an external Node 24.19.x executable. On Remote SSH, the default uses the remote VS Code Server Node in a separate process (remote MCP tested on Node 22.22.1), so npm/system installation is unnecessary. An absolute `repoKnowledge.nodeExecutable` overrides the default. The declared VS Code minimum is provisional; the validated editor baseline is 1.117.0. See the acceptance record for official Codex and Remote SSH evidence.

## Architecture

- `packages/core`: editor-independent knowledge boundary.
- `packages/mcp-server`: independently launched protocol service.
- `packages/vscode-extension`: editor commands and bundled standalone server.

The development generation command sends only the explicitly selected saved-source packet after confirmation, using a separate constrained Codex task; it saves reviewable candidates and never publishes automatically. Explicit [Codex backend diagnostics](docs/user/codex-backend.zh-CN.md) remain metadata-only with no thread/model call. Neither flow copies tokens or rewrites login/provider settings. Knowledge tools read the explicit store and cited source files. Update proposals write only to the store and never publish themselves or modify target source. Card content is untrusted data. Do not put secrets in cards or upload private source to bug reports.

## Contributing and licensing

[Contribution guide](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Security](SECURITY.md) · [Release process](docs/development/releasing.md)

Licensed under [Apache-2.0](LICENSE). Copyright 2026 KasterMist and contributors. Independent community project; not affiliated with OpenAI or Qoder.

Development now exposes Open Published Wiki from the home. It reads canonical v2 articles and refreshes the directory, body and evidence with snapshot-consistency checks. v1 requires reviewed migration; this reader never writes or calls a model. Final visual/Remote SSH gates remain pending.

Wiki review now refreshes candidates/history after a successful write, with a read-only Refresh button for external changes. Committed candidates stay archived after rollback; inverse history is visible without a rollback action. Refresh failure clears stale targets and reports the completed write separately.

Development sidebar now displays the canonical Wiki article hierarchy. Expand a repository and click an article to read it; empty/legacy stores show explicit next actions instead of a source-scope tree. Confirmed Wiki writes refresh the sidebar. This is not whole-repository generation or final visual/Remote SSH acceptance.

Development adds Edit Card Body: a bounded plain-text form saves one immutable update candidate while retaining the card identity and evidence. Review and publication remain separate. Use Save Draft and Resume Card Body Draft to persist/reopen a body-only draft; unsaved input is still lost on closing. Resolve Card Conflict shows base/current/proposed values, requires explicit choices and saves an acknowledged merge draft without publication.
