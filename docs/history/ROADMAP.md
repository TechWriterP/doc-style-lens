# Roadmap

> **Historical record.** This roadmap tracked the development phases before version 1.0.0. For current and planned changes, see the [changelog](../../CHANGELOG.md) and the [issues](https://github.com/TechWriterP/doc-style-lens/issues).

## Phase 4.2 • Approved

1. Confirmed a local startup failure in the supplied 4.1 HTML: the missing Review focus control caused an uncaught TypeError. The original completely blank display was not reproduced; the header, instructions, and sample remained visible.
2. Restored the control and validated startup, imports, navigation, editing, both profiles, exports, reload, and a 400-pixel viewport in Chrome. Compared Finder Quick Look with the extracted portable HTML.
3. Consolidated startup in ui.html and compile.py. The build produces self-contained HTML and a reproducible portable ZIP. DOM simulations now reject missing elements.
4. All required automated checks pass. See browser evidence and release recommendation (local archive: `archive/history/BROWSER_VALIDATION.md`).

The project owner approved Phase 4.2 on December 19, 2026. The release review prerequisite for Phase 5 is satisfied. Phase 5 is implemented below.

## Phase 5 • Approved

- Added finding corrections and selected-passage rewrites with editable replacements, exact previews, and explicit writer approval.
- Added sequential undo, a session change log, and Markdown or text review-copy exports. Original files remain intact.
- Preserved masked terms, labels, code, and skipped blocks. Source or option changes invalidate pending proposals. Approved edits refresh findings and remove stale Word coordinates.
- Kept AI optional. Imported suggestions use the same preview and approval workflow.
- Passed automated regression and new writer-workflow checks, plus desktop Chrome acceptance. See Phase 5 validation (local archive: `archive/history/PHASE5_VALIDATION.md`).

The project owner authorized Phase 6 on December 19, 2026. Phase 5 review is complete; Phase 6 is implemented below.

## Phase 6 • Approved

- Added offline export of native Word comments and supported writer-approved tracked changes to a separate DOCX copy.
- Preserved original files, existing comments and revisions, formatting, and unrelated package parts. Added exact text mapping, paragraph-level anchors, package wiring, unique IDs, and tracking settings.
- Reported unsupported mappings and refused partial tracked exports. Comment-only and Markdown outputs remain available where appropriate.
- Passed the existing automated suites, 18 Word package and export scenarios, Word UI download simulations, desktop Chrome downloads, and structural checks of the actual downloaded files. Rendered and inspected both downloaded examples with the bundled document renderer.
- Fixed and visually verified a narrow-layout overflow when multiple panels are expanded. See Phase 6 validation (local archive: `archive/history/PHASE6_VALIDATION.md`) for supported structures and remaining limitations.

The project owner authorized Phase 7 on December 19, 2026. Microsoft Word desktop acceptance remains untested.

## Phase 7 • Approved

- Added an optional offline contextual pass for procedure introductions, repeated adjacent actions, sibling phrasing, and actions across UI locations. Candidates use existing rules and require editorial verification.
- Added separate writer assessments for starting context, completion behavior, action grouping, list and table meaning, actors and timing, and software-profile team introductions. JSON retains states and evidence notes.
- Added supporting-passage navigation, context provenance in findings exports and Word comments, and CLI `--context`.
- Improved optional AI requests with bounded surrounding context, structure metadata, supporting lines, omitted-line reporting, and stale-request checks. No live service was used.
- Passed the automated suites and the contextual assessment, export, navigation, and explicit approval workflow in desktop Chrome. Additional native browser checks were blocked. See Phase 7 validation (local archive: `archive/history/PHASE7_VALIDATION.md`).

The project owner authorized Phase 8 on December 19, 2026. Phase 7 browser and Word desktop limitations remain documented.

## Phase 8 • Ready for owner review

- Added named organization profiles that select existing team conventions and protect literal phrases, retaining immutable approved defaults.
- Added local profile JSON import/export, validation, session management, and CLI --organization support. Microsoft-only review ignores organization settings.
- Added exact profile provenance to review JSON and writer approval logs, with profile columns in findings CSV. Profile changes refresh review and invalidate pending work without changing source text.
- Added automated profile and UI integration checks and verified the main workflow, Microsoft-only separation, defaults restoration, and profile export/import in desktop Chrome. See Phase 8 validation (local archive: `archive/history/PHASE8_VALIDATION.md`).

The project owner requested UI/UX improvements and project cleanup after Phase 8. That work adds a responsive editorial workspace, navigation, finding search, and clearer review feedback. Active release names are now stable; historical files are preserved in archive/history. See [workspace validation](WORKSPACE_VALIDATION.md).

The project owner approved an annotated review design and multi-page workspace. The current release adds document underlines, compact findings, one-click acceptance of known literal replacements, session Ignore, keyboard shortcuts, dark mode, and seven hash-routed views in the single HTML file. Detection and export semantics are unchanged. Phase 9 has not started.

## Proposed milestones

| Phase | Scope |
|---|---|
| 5 | Writer-approved corrections and rewrites |
| 6 | Word comments and tracked changes in a copy |
| 7 | Broader contextual editorial review |
| 8 | Configurable organization profiles |
| 9 | VS Code extension |
| 10 | Enterprise deployment and team collaboration |
