# Contextual editorial review

Phase 7 added an offline pass and separate writer assessments. Since the context-checks update, the browser runs the pass with every review unless **Include context checks** is cleared in **Settings**; the CLI keeps it opt-in with `--context`. Each candidate offers a suggested draft that requires preview and approval. It does not replace the existing engine or certify semantic compliance. The compiled inventory remains 245 IDs. Microsoft guidance and team conventions retain separate authority and profile selection.

## Methods and evidence

Microsoft source topics were checked on December 19, 2026. New methods use existing IDs, reference links, and severity metadata; baseline inventories and evidence snapshots are unchanged.

| Method | Existing rule | Candidate pattern | Exclusions and editorial limits |
|---|---|---|---|
| Procedure introductions | MSWSG-RULE-0004 | A procedure/topic/section introduction or “Follow these steps” sentence exactly repeats the adjacent heading after normalization. | Keeps additional prerequisites, conditions, and useful information. Protected headings and text are excluded. Does not decide whether all introductions are useful. |
| Repeated adjacent actions | MSWSG-RULE-0008 | Adjacent sibling items repeat the same recognized direct action. | Excludes explicit repetition/retry wording, intervening actions, and multiline items. Required repetitions must be checked by the writer. |
| Sibling list phrasing | MSWSG-RULE-0019 | Siblings mix recognized direct actions and statements about the system. | Restricts matching to known forms; excludes action/result introductions, unknown forms, and different nesting groups. Intentional differences require judgment. |
| Actions across UI locations | MSWSG-RULE-0002 | One numbered item contains multiple action sentences and different named UI locations. | Explicit same/this-location references are excluded. Short actions in the same UI location may stay together. The pattern cannot establish product behavior. |

Microsoft [step-by-step instructions](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/writing-step-by-step-instructions) supports avoiding redundant introductions, reviewing repeated steps, splitting distinct actions with the same-location exception, and checking starting and completion context. The [lists](https://learn.microsoft.com/en-us/style-guide/scannable-content/lists) topic supports parallel items and sufficient introductory context, including a heading. The [tables](https://learn.microsoft.com/en-us/style-guide/scannable-content/tables) topic supports precise headers and parallel entries. These sources support editorial questions; the patterns implement only the narrow cases above.

Context patterns use existing protected-text masks, heading/block metadata, sibling indentation, and available Word story boundaries. Irregular markup, unusual verbs, wrapped headings, complex lists, and nonstandard continuations can be missed or misread. Matching is English-specific. Scanned (limited pattern) means only that the narrow scan ran. Not applicable describes the absence of a recognized structure. Neither means the rule has passed a complete semantic review.

Findings have Context pattern origin, Review confidence, exact review-copy coordinates, supporting lines, and a method key. A candidate is suppressed when the same rule already has a finding in the related passage; suppression does not establish semantic equivalence. Existing Failed statuses are retained; otherwise candidates require verification. The pass is idempotent for the same report and source.

## Writer assessments

The scan still builds questions for starting context (0009), completion behavior (0010), action grouping (0002), list meaning (0019/0027), table meaning (0042/0047), and actors and timing (0060/0061). A review with team conventions adds useful introductions under team conventions ORG-005 and ORG-006; Microsoft-only mode excludes it. Each question lists linked review-copy passages (at most 8) and a hint when the structure it needs is absent. The browser does not ask these questions or record answers: Doc Style Lens is a helper for technical writers and keeps no review record. JSON reports contain the questions in their Not reviewed state; CSV contains findings only. **Coverage** lists the same rules under **Check these yourself**, but only when at least one of an item's rules applies to the document.

A sign-off feature that recorded answers was built and then removed on December 20, 2026. It is preserved in archive/history/signoff-implementation for a later stage.

With context checks turned off in Settings, the scan adds no Context pattern findings; each check reports Off in Settings.

## Optional AI

No model is required for the offline pass or assessments. Optional requests contain up to 4,200 editable line characters, up to two prior visible lines totaling at most 1,000 characters, a heading, and block metadata. Substantial sections preferentially split at headings; boundaries remain heuristic. Individual lines longer than 4,200 characters are omitted and listed explicitly. Context is partial, and masking does not remove every sensitive fact.

Protected spans, which the review text blanks, are sent as placeholders such as UI-1, CODE-1, LINK-1, URL-1, EMAIL-1, and TERM-1 instead of spaces. Placeholder names that already appear in the source are skipped. Items that may be sensitive (IP addresses, host names, keys and secret values, and GUIDs) are detected locally in unprotected text and sent as placeholders, such as IP-1, when the caller passes them in options.mask, or all of them with mask: true. The text that placeholders stand for stays in the request binding and is never part of the request. A returned quotation may contain whole placeholders; the change must contain the same placeholders in the same order. Both are mapped back to the source before the finding is created, so the existing protection checks still apply. A focus can be a single rule ID or a theme: theme:clarity, theme:procedures, theme:lists, or theme:headings.

Nearby context and heading evidence are read-only. Returned findings must quote unique editable text, use supplied rule IDs, and reference only supplied supporting lines. Request validation rejects changed packets, source, or review settings in the browser and local helper. Legacy four-argument contextPacket callers validate masked visible text only and cannot detect changes confined to masked characters; pass full raw source as the fifth argument for strict binding. Rejections use plain reasons, such as a quotation that isn't on the line, a changed placeholder, or a rule that wasn't requested. Replies can contain text around the JSON object. Each accepted finding is checked against the topic of its rule: when the reason doesn't match the rule but matches another requested rule, the finding has ruleFit: uncertain and closerRule. Validation does not establish that an AI judgment is correct. Inspect requests before using any separately authorized service; suggestions use the existing preview and writer-approval protections.

## Exports and corrections

Supporting-passage navigation selects related review-copy lines. JSON and CSV preserve context provenance; native Word comments can include supporting review-copy line numbers while retaining their original paragraph anchor. New contextual or AI findings invalidate prepared Word output even when source text is unchanged. Context candidates use the existing correction workflow; open-ended advice starts from the existing wording. No candidate or assessment changes source text automatically.
