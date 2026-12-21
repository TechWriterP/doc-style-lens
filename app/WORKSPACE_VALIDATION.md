# Workspace refresh and cleanup validation

The project owner requested a more attractive, user-friendly UI and a simpler project folder after Phase 8. Phase 9 has not started. Review detection, approved conventions, profile behavior, source protection, and optional AI behavior are unchanged.

## Interface changes

- Added a navy workspace navigation rail, clearer typography, consistent spacing, and source/findings panels with an explicit review action.
- Grouped secondary tools behind expandable sections and moved rule counts into an expandable summary below the workspace. Counts remain distinct from the number of findings.
- Added finding search by wording, rule, title, origin, and suggestion, combined with existing filters. Search changes the visible cards only; exports retain all findings.
- Added source/sample labeling, refresh feedback, keyboard hints, visible focus styles, a skip link, tool focus after navigation, reduced-motion support, and responsive navigation.
- Retained explicit previews and writer approval. Search preserves the correct finding-to-source mapping.
- Added names to dynamic assessment and layout controls and disabled irrelevant autofill on profile and reviewer name fields.

ui.css and workspace-ui.js are editable sources embedded by compile.py. The HTML remains a single offline file without external fonts or assets.

## Actual Chrome observations

Validated on December 19, 2026, on macOS 27.2.1 with installed Chrome 159.0.8154.110. OS and Chrome versions were checked from local system/application metadata. Opened a new Chrome tab and navigated to the local app/mswsg-reviewer.html through the address bar. Existing unrelated tabs were retained. Only the supplied sample was used; no content was sent to a service.

| Check | Observed result |
|---|---|
| Startup | Ready, visible source sample, and 17 findings. |
| Desktop display | Inspected screenshots of the initial design and final layout. The navigation, options, source editor, finding search, highlighted quotations, and review-change controls remain visible with consistent spacing. Moving rule counts below the workspace brought more source text into view. |
| Search | Entered VMWare. The heading remained 17 findings; the visible count became 1 shown and displayed VMware terminology. |
| Clear | Clear restored all 17 visible findings. |
| Navigation | Context review opened the contextual panel and moved keyboard focus to it. Source text and finding count remained unchanged. |
| Reload | Reloaded the rebuilt layout and observed Ready and 17 findings. |
| Console | DevTools reported 0 messages in console. Its separate Issues panel reported three unnamed form controls and one missing autocomplete attribute. Names and autocomplete metadata were added after this observation; the resulting Issues count was not independently rechecked. |
| Narrow layout | Used Chrome's Responsive device toolbar at 400 × 714 CSS pixels. Inspected screenshots of the top navigation/options and expanded contextual tool. The navigation scrolls horizontally, controls wrap, the source and findings stack, and the inspected panel text remains within the viewport. |
| Restoration | Disabled device emulation and closed DevTools. A final screenshot confirmed the desktop workspace was restored. |

Native automation initially reported an application-change error and later timed out, resetting its kernel. A fresh app binding and exposed window-raise action allowed the final visual, search, navigation, console, and responsive checks to complete. These failures are tooling observations, not evidence of an application error.

The final form-name/autofill changes affect metadata and passed automated checks; they were not separately rechecked in Chrome. No new desktop Word-export acceptance, actual import/export download acceptance, or complete accessibility audit was performed in this UI pass. The existing import, correction, profile, and Word workflows passed the automated suites. Historical Phase 6–8 browser evidence is preserved under archive/history and is not presented as a new acceptance run.

## Automated verification

The final [verification log](evidence/verify-workspace.txt) records a passing python3 verify.py run:

- 735 rule cases and 403 overlapping regression examples.
- All 245 rule IDs verified.
- Existing context simulation, DOCX import, and 19 Markdown scenarios.
- Strict standalone startup and UI events, including initial Ready and 17 findings.
- 17 correction/rewrite scenarios and writer UI workflow checks.
- 18 Word package/export scenarios and Word UI checks.
- 30 contextual scenarios and contextual UI checks.
- 43 organization-profile scenarios and profile UI checks.
- New workspace checks for navigation, search, combined filters, correct approval mapping after search, complete export scope, query escaping, refresh feedback, and startup.

The temporary build reproduced inventory.json, mswsg-reviewer.html, and mswsg-reviewer.zip byte for byte. The portable ZIP passed integrity checks, contains the HTML and both parser licenses, and embeds the exact standalone HTML.

## Cleanup and preservation

The active app folder now has one current HTML/ZIP pair with stable names. Moved 37 superseded releases, migration/startup compatibility tools, an obsolete optional browser smoke script, unused generated reports, and historical validation/evidence files to archive/history. No archived file was overwritten. Three small guide/example snapshots retain valid references from historical validation documents. Disposable Finder metadata was removed from the active root/app folders and ignored for future work.

The [cleanup manifest](evidence/cleanup.json) lists every move with its SHA-256 value. Verified each moved file unchanged, all 187 pre-existing archive files unchanged, and 23 critical active core/data files unchanged. These include the baseline inventories and source evidence, complete inventory, engine, importer, formats, context/AI logic, profile logic, writer approval logic, Word/ZIP export logic, fixture, case data, and CLI. Parser sources and licenses remain bundled. Historical materials are retained for reference and are outside the active build.

Tests, fixtures, parser libraries/licenses, baseline evidence, optional local AI helper, CLI, build sources, and current usage documentation remain because they support maintained features or verification. Updated build/test defaults and current documentation links to the stable release paths. Historical migration scripts must not be rerun against current sources.

## Workspace refresh release (superseded)

- mswsg-reviewer.html: 941,868 bytes; SHA-256 `3d78ce8d382f21a8fbaa8ad07a4f242d3a9d7a0e74c33a25f9f2ec89e4cb6586`. Preserved as archive/history/mswsg-reviewer-8-workspace.html.
- mswsg-reviewer.zip: 127,442 bytes; SHA-256 `6b72c37860da2852d81c35166240f89e046ed642265508ed9c5700f359e81aad`. Preserved as archive/history/mswsg-reviewer-8-workspace.zip.

The release contained the full 753-record catalog and all 245 rule IDs. Existing partial-coverage, Word desktop interoperability, and optional live-AI validation limitations remain. Other browsers and operating systems were not tested in this pass.

# Annotated review and views validation

The project owner approved the [annotated review design](../design/annotated-review-mockup.html) and requested a multi-page workspace. Phase 9 has not started. Detection, rules, inventories, profiles, importers, Word export, and the CLI are unchanged. Only ui.html, ui.css, workspace-ui.js, writer-ui.js, workspace-test.cjs, the new review-ui-test.cjs, and verify.py changed.

## Interface changes

- Replaced the expandable tool sections with seven hash-routed views: Review, Context, Changes, Export, AI, Coverage, and Settings. The browser Back and Forward buttons move between views. The HTML remains one offline file.
- Added an annotated Review mode that underlines each finding by severity, hatches protected and skipped lines, and highlights approved insertions. Underlines and finding rows select each other. Edit mode retains the source field.
- Replaced finding cards with compact rows, severity chips, a session progress line, and expandable details. Search, filters, severity chips, and Ignore affect only the visible list.
- Added one-click **Accept** for known literal replacements through the existing approval checks, session **Ignore** and **Ignore rule** with Restore, a change editor beside the findings, confirmations with Undo, keyboard shortcuts, a shortcuts dialog, light and dark themes, and Document and Findings tabs with bottom navigation below 900 pixels.
- Change-log events record their approval method. Previewed approvals, undo, protection, invalidation, and exports are otherwise unchanged.

## Simulated checks

verify.py ran the complete suite and reproduced inventory.json, mswsg-reviewer.html, and mswsg-reviewer.zip byte for byte. See the [verification log](evidence/verify-annotated-review.txt). The new review-ui-test.cjs adds positive, negative, and exception cases for the changed behavior. These checks run the bundled script in Node.js against simulated controls; they do not establish layout or browser behavior.

## Actual Chrome observations

Observed on December 19, 2026, on macOS 27.2.1 with Chrome 159.0.8154.110 in headless mode. The app was opened with its local file URL, app/mswsg-reviewer.html, and controlled through the Chrome DevTools Protocol with dispatched mouse and keyboard input. Viewports were 1440 × 900 and 500 × 900 CSS pixels, with light and dark color schemes emulated. Only the supplied sample was used, and no content was sent to a service. Screenshots of each state were inspected.

| Check | Observed result |
|---|---|
| Startup | Ready, Review mode, 17 findings, 17 underlines, 17 rows, and 0 console errors or warnings. |
| Underline selection | Selecting the VMWare underline selected the VMWare → VMware row. |
| Shortcuts | J and K moved the selection. A accepted real time monitoring → real-time monitoring: 16 findings, a highlighted insertion, a confirmation with Undo, and selection moved to the next finding. Command+Z restored 17 findings and the original text. ? opened the shortcuts dialog. |
| Ignore | I hid a finding: 1 ignored, 16 rows, and 17 findings in the heading. Undo in the confirmation restored it. Ignore rule and the Ignored chip showed and restored ignored rows. |
| Change editor | With the Major chip selected, Write a fix… opened the change editor for ORG-005 with the original sentence. Approve and apply remained disabled until preview. |
| Views | Each navigation button showed one view and set its address and page title, for example #export and Export · MSWSG Reviewer. The browser Back button returned to the previous view. |
| Rewrite selection | A selection in the annotated document mapped to the exact review-copy text: request will timeout after 60 seconds. |
| Exports | Downloaded CSV and JSON each contained 17 findings while one finding was ignored. |
| Themes | Light and dark screenshots were inspected for the Review and Context views. |
| Narrow layout | At 500 pixels, the page did not scroll horizontally. Bottom navigation, Document and Findings tabs, and all toolbar options were available. Selecting an underline opened the Findings tab with the selected finding visible. |
| Reload | Reload returned to Ready, Review mode, and 17 findings. |

The browser checks found and fixed four display defects before release: the Findings tab did not scroll to a finding selected from the document, the Audience and Cloud options were hidden below 900 pixels, spaces were marked in multiword suggestions, and the startup status used excessive space.

Not tested: a visible desktop Chrome window opened from Finder, the 400-pixel viewport (headless Chrome enforces a 500-pixel minimum), other browsers, a screen reader, Word or advanced.md imports in the browser, and Microsoft Word desktop. The automated suites cover the import and Word workflows.

## Markdown preview validation

Added on December 19, 2026, at the project owner's request. Only preview.js, ui.html, ui.css, workspace-ui.js, writer-ui.js, compile.py, review-ui-test.cjs, the new preview-test.cjs, and verify.py changed. verify.py passed with 22 preview scenarios and the new Preview UI checks. See the [verification log](evidence/verify-annotated-review.txt).

Observed with the same headless Chrome 159.0.8154.110 setup on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol. Screenshots were inspected.

| Check | Observed result |
|---|---|
| Sample | Preview showed the heading, paragraphs, 3 bold labels, the table, the code block, and inline code in light and dark themes. The findings list was unchanged and the legend was hidden outside Review mode. |
| Untrusted content | A pasted document with a script tag, an image with an onerror attribute, a javascript: link, a remote image, an MDX component, and an iframe rendered no script, image, or iframe elements and no event attributes. A test flag set by the script and handlers remained unset. Only the https link was active. |
| Network | No requests other than file, data, and blob URLs were observed during the session. |
| Inert link | Clicking the javascript: link did not run code or navigate. |
| Layout | At 1440 and 1100 pixels, the toolbar and document header each used one row. At 500 pixels, the page did not scroll horizontally. |
| Regression | The full review scenario and the relocated Load sample button behaved as before, with 0 console errors. |

Not tested: a visible desktop window, other browsers, a screen reader, and Preview of imported Word or MDX files in the browser. The automated suites cover plain-text Preview.

## Accept all validation

Added on December 20, 2026, at the project owner's request. Only ui.html, ui.css, workspace-ui.js, writer-ui.js, the new bulk-ui-test.cjs, and verify.py changed. verify.py passed, including bulk-ui-test.cjs. See the [verification log](evidence/verify-annotated-review.txt).

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol with dispatched mouse and keyboard input. Screenshots were inspected.

| Check | Observed result |
|---|---|
| Button and checklist | Accept all (15) opened a checklist of 15 changes. The summary reported 2 findings that need judgment. |
| Selection | Clearing one change showed Apply 14 changes. Esc closed the dialog with no source change. Shift+A reopened it with all 15 selected. |
| Apply | Applying left 2 findings (ORG-005 and MSWSG-RULE-0043), showed 13 highlighted insertions and 2 removals, and kept the code block and inline code unchanged. The confirmation read Applied 15 changes. |
| Undo | Undo in the confirmation restored 17 findings and the original text. |
| Narrow layout | At 500 pixels, the dialog fit within the viewport. |
| Console | 0 errors or warnings. |

The Word fixture gave the expected result in automated checks: 8 changes applied, tracked export refused because 3 edits touch fields or mixed formatting, and comment-only export available. Not tested in Chrome: Word files, a visible desktop window, other browsers, and a screen reader.

## Copy, Paste, and Clear validation

Added on December 20, 2026, at the project owner's request. Only ui.html, ui.css, workspace-ui.js, the new clipboard-ui-test.cjs, and verify.py changed. verify.py passed, including clipboard-ui-test.cjs. See the [verification log](evidence/verify-annotated-review.txt).

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol with dispatched mouse input and clipboard permission granted. Screenshots were inspected.

| Check | Observed result |
|---|---|
| Copy | After one Accept, Copy showed Copied 92 words with 1 approved change. The clipboard matched the 538-character review copy. |
| Paste | Paste over the edited copy asked for confirmation, then replaced the copy with 2 lines from the clipboard and showed 3 findings in Review mode. |
| Clear | Clear asked for confirmation, then showed an empty Edit view, the Findings heading, and unavailable Copy and Clear buttons. |
| Header layout | The document header used one row at 1440, 1300, and 1100 pixels in Review, Edit, and Preview modes, and wrapped at 1000 and 500 pixels. Below 1500 pixels, Rewrite selection shows Rewrite. Light and dark themes were checked. |
| Console | 0 errors or warnings and no network requests. |

The blocked clipboard fallbacks are covered only by simulated checks. Not tested: a visible desktop window, a browser prompt for clipboard permission, other browsers, and a screen reader.

## Top bar color validation

Added on December 20, 2026, at the project owner's request because the top bar was hard to distinguish from the content. Only ui.css changed. verify.py passed.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol. Screenshots were inspected.

| Check | Observed result |
|---|---|
| Light theme | The toolbar background was rgb(16, 44, 67), matching the navigation rail, with light text in the document label and the Profile, Audience, and Cloud selectors. |
| Dark theme | The toolbar background was rgb(29, 60, 88), distinct from the rail and the page. |
| Layout | The toolbar stayed on one row at 1440 and 1100 pixels and wrapped at 500 pixels, as before. |
| Console | 0 errors or warnings. |

Not tested: open native menus, a visible desktop window, other browsers, and Windows high-contrast mode.

## Rename validation

Added on December 20, 2026, at the project owner's request. The application is now Doc Style Lens. The previous current release, mswsg-reviewer.html (SHA-256 `b10a5067…`) and mswsg-reviewer.zip (SHA-256 `414bc235…`), was moved unchanged to archive/history as mswsg-reviewer-9-before-rename.html and .zip. verify.py passed with the new output names. Rule IDs and review results are unchanged.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol. The page title read Document review · Doc Style Lens and changed to Export · Doc Style Lens in the Export view. The home link was named Doc Style Lens home, the navigation rail showed the lens icon, and the default Word reviewer name was Doc Style Lens. The console showed 0 errors or warnings. Not tested: a visible desktop window and other browsers.

## Top bar product name validation

Added on December 20, 2026, at the project owner's request so users can identify the tool. Only ui.html and ui.css changed. verify.py passed.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol. Screenshots were inspected. The wordmark Doc Style Lens appeared at the left of the top bar in light and dark themes. The bar used one row at 1440, 1250, and 1100 pixels and wrapped at 1000 pixels, as before. At 700 and 500 pixels, the wordmark showed the lens icon; at 500 pixels it occupied its own first row. The console showed 0 errors or warnings. Not tested: a visible desktop window and other browsers.

## Top bar and document header redesign validation

Added on December 20, 2026, after a UI and UX audit requested by the project owner. See [the audit](../design/UX_AUDIT.md). Only ui.html, ui.css, workspace-ui.js, the new topbar-ui-test.cjs, and verify.py changed. verify.py passed, including topbar-ui-test.cjs.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol with dispatched mouse and keyboard input. Screenshots were inspected.

| Check | Observed result |
|---|---|
| Review settings | The button read Software documentation · Technical · All clouds. Clicking it opened the panel, set aria-expanded to true, and moved focus to Profile. Changing Cloud provider to AWS updated the summary and highlighted Review content. Esc closed the panel and returned focus to the button. |
| Document menu | The menu next to Open file listed Paste text from clipboard, Load sample document, and Clear document. A click outside closed it. Load sample document closed the menu and loaded the sample. |
| Review content | It was a secondary button after startup, became primary after a settings change, and returned to secondary after review. |
| Layout | The top bar and the document header each used one row at 1440, 1250, 1100, and 1000 pixels. At 500 pixels, the settings panel stayed within the viewport (12 to 312 pixels). Light and dark themes were checked. |
| Console | 0 errors or warnings. |

Not tested: a visible desktop window, other browsers, a screen reader, and Windows high-contrast mode.

## Suggested drafts validation

Added on December 20, 2026, at the project owner's request: Write a fix findings should suggest improved content. Only ui.html, ui.css, workspace-ui.js, writer-ui.js, compile.py, the new drafts.js and drafts-test.cjs, the updated ui-test.js, writer-test.cjs, and review-ui-test.cjs, and verify.py changed. verify.py passed, including drafts-test.cjs. Across the rule test cases, 178 of the 225 rules without a fixed replacement produce a draft.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol with dispatched mouse input.

| Check | Observed result |
|---|---|
| Finding card | After Accept all left 2 findings, selecting List and table introductions showed Suggested draft: Use the following table to find the action for each migration status. The action read Review draft…. |
| Change editor | Review draft… filled the replacement, showed the preview under After approval, and enabled Approve and apply. The panel offered two wordings and Start from the original text. Approving changed line 7 and left 1 finding. |
| Missing value | The draft was \| Pending \| Not applicable \|. Choosing None updated the replacement and the preview. Start from the original text restored the original row and disabled Approve and apply. |
| Heading | One remaining finding read 1 finding. |
| Console | 0 errors or warnings. |

The editorial quality of each draft is a judgment for the writer; the drafts are rule-based proposals, not verified content. Not tested: a visible desktop window, other browsers, and a screen reader.

## Document panel scrolling validation

Added on December 20, 2026, at the project owner's request. Only ui.css changed. verify.py passed.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1 at 1440 by 900 pixels, using the local file URL and the Chrome DevTools Protocol with dispatched mouse-wheel input on a 191-line document with 136 findings.

| Check | Observed result |
|---|---|
| Review and Preview | Scrolling moved only the document panel (2,500 and 2,939 pixels). The mode switch stayed at 69 pixels from the top, the legend stayed visible, and the page did not scroll. |
| Edit | The text box scrolled on its own (4,257 pixels), with the header and footer in place. |
| Finding selection | Selecting the last finding scrolled the document panel to its underline, which was in view. |
| Change editor | The editor fit within the findings panel, and the list kept 185 pixels. |
| Narrow layout | At 500 pixels, the page scrolled as before. |
| Console | 0 errors or warnings. |

Not tested: a visible desktop window, trackpad momentum scrolling, other browsers, and a screen reader.

## Document action icons validation

Added on December 20, 2026, at the project owner's request. Only ui.html, ui.css, workspace-ui.js, and topbar-ui-test.cjs changed. verify.py passed.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol with dispatched mouse input and clipboard permission granted.

| Check | Observed result |
|---|---|
| Order | The header read Review, Edit, Preview, Rewrite selection, Open file, Load sample document, Paste text from clipboard, Copy text, Clear document, and Review content. |
| Actions | Open file opened the file chooser. Copy text reported Copied 92 words with 1 approved change. Clear document emptied the text after confirmation and disabled Copy text. Load sample document restored 17 findings. Paste text from clipboard reviewed the pasted text. |
| Layout | The document header used one row at 1440, 1250, and 1100 pixels and two rows at 1000 and 500 pixels. The top bar used one row from 1000 pixels up. |
| Console | 0 errors or warnings. |

Not tested: a visible desktop window, other browsers, and a screen reader.

## Export icon validation

Added on December 20, 2026, at the project owner's request. Only ui.html, ui.css, and topbar-ui-test.cjs changed. verify.py passed.

Observed with headless Chrome 159.0.8154.110 on macOS 27.2.1, using the local file URL and the Chrome DevTools Protocol. The top bar no longer contained Export. The Export icon in the document header opened #export with the title Export · Doc Style Lens, and the browser Back button returned to the review. The document header used one row at 1440, 1250, and 1100 pixels and two rows at 1000 and 500 pixels. The console showed 0 errors or warnings. Not tested: a visible desktop window, other browsers, and a screen reader.

## Context checks with every review, and context drafts

Simulated checks: editorial-ui-test.cjs covers automatic context with every review, a document without context patterns, the Settings toggle off with the manual Run context checks button, and the existing assessments, exports, approval, undo, and Word invalidation. drafts-test.cjs adds positive, negative, and exception cases for the four context drafts and the change editor flow, including a draft that covers a continuation line and undo. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL at 1440 × 900 pixels. After context-sample.md was pasted and Review content was clicked, the Findings list showed 5 findings, 4 labeled Context pattern, without opening the Context view. The Ln 12 card showed a suggested draft with two numbered steps. Review draft… showed both source lines under Before, the split-step draft in the replacement, and its note. Approving it replaced lines 12 and 13 with the two steps. The Context view reported the context findings and hid Run context checks. No console errors or network requests occurred.

Editorial judgment: the drafts are starting points. Removing an introduction or a repeated step is not right when it carries a prerequisite or a required repetition; the notes say so. Following steps are not renumbered automatically.

## Sign-off tab replaces the Context view

Simulated checks: editorial-test.cjs adds passage, hint, and patterns-off scenarios (34 scenarios). editorial-ui-test.cjs covers the 7-question sign-off at startup, linked passages and selection, the Not applicable hint, answers, counts and badge, JSON and CSV contents, persistence when passages only move (negative), the changed-text flag and Still accurate (positive), filters, approval and undo, removing an answer, the Settings toggle off with the manual run, Microsoft-only questions, clearing on document load, and Word summary and Needs revision comments. workspace-test.cjs confirms that the Context view is gone and #context opens the Sign-off tab. writer-test.cjs expects the added sign-off summary comment. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL. At 1440 × 900 pixels, the rail showed Review, Changes, Export, AI, Coverage, and Settings, with a badge of 7 on Review. After context-sample.md was reviewed, the Sign-off tab showed 0 of 7. Clicking the Ln 12–13 passage of Completion behavior highlighted lines 12 and 13. Answering Needs revision with a note changed the count to 1 of 7 and the badge to 6. After "click Save" was changed and the text reviewed again, the answer was kept and marked "Text changed since you answered (Ln 12)", with the earlier text; the count was 0 of 7 with 1 to recheck. Still accurate restored 1 of 7. The Left Arrow key moved between the panel tabs. #context opened the Review view on the Sign-off tab. Coverage listed the four context checks. Light and dark screenshots were inspected. At 800 pixels, the Sign-off tab appeared inside the Findings pane, and a passage click switched to the Document pane with the line highlighted. No console errors or network requests occurred.

Editorial judgment: passage links are structural heuristics. They point the writer to likely places to check; they do not limit what the writer should read.

## Sign off all

Simulated checks: editorial-ui-test.cjs covers the dialog proposals (a flagged Needs revision answer is confirmed, and answered questions are excluded), clearing one question, the shared evidence note, the Sign off all method in JSON, an individual answer clearing that method, Undo restoring earlier answers and the changed-text flag, Not applicable proposals for questions with hints, the unavailable button when every question is answered, and an empty selection. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL at 1440 × 900 pixels, with context-sample.md reviewed. Sign off all… appeared beside the sign-off summary. The dialog listed 7 questions, with Table meaning proposed as Not applicable ("No tables found in this document") and the others as Verified, with linked passage counts. Signing off showed 7 of 7, hid the badge, and showed a toast with Undo. Undo returned to 0 of 7. Escape closed the dialog. No console errors or network requests occurred.

Editorial judgment: Sign off all is a convenience for a writer who has already checked the document. The dialog text and the JSON method keep bulk answers distinguishable from individual ones.

## Sign-off removed

Simulated checks: editorial-ui-test.cjs confirms that the Context view, the Sign-off tab, the badge, and the Sign off all dialog are absent, and it covers automatic context checks, Coverage status, drafts, JSON and CSV exports, approval and undo, the Settings toggle with the manual run, profile separation, and Word invalidation. A Word copy has no sign-off comments. workspace-test.cjs confirms that #context opens the Review view. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL at 1440 × 900 pixels. The rail showed Review, Changes, Export, AI, Coverage, and Settings, with no badge. After context-sample.md was reviewed, the Findings panel showed 5 findings with no panel tabs. #context opened the Review view. Coverage showed the Context checks card and Rules that need your judgment with 7 items. No console errors or network requests occurred.

## Review copy file name

Simulated checks: writer-test.cjs clears the document, pastes text, exports the review copy, and expects docstylelens-reviewed.md with the pasted text, and no download name that starts with mswsg. Opened files keep their names, for example notes-reviewed.txt. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt. No browser check was needed: the change affects only the download name.

## Compare mode replaces the Changes view

Simulated checks: compare-test.cjs covers the Compare model, rendering, and view, with positive, negative, and exception cases. It undoes 15 Accept all changes one at a time in a different order and checks that the approval history replays to the review copy after each undo and ends at the original sample. It undoes one change in fixture.docx and expects 1 approved change as a tracked revision in the Word copy. The writer, review, bulk, workspace, profiles, context, and draft tests no longer use the removed Changes view, undo button, or change log export. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL at 1440 × 900 pixels in the light and dark themes, and at 1100 and 520 pixels wide. The rail showed Review, Export, AI, Coverage, and Settings. After Accept all, Compare showed a count of 15 and "15 changes · 15 approved · 0 typed · compared with the original text", with green insertions and red deletions in both themes, the Compare legend in place of the severity legend, and a sticky toolbar on one row at 1440 pixels. Typed text showed as a purple dashed insertion and "16 changes · 15 approved · 1 typed"; its card showed Typed edit and Restore original text, which restored 15 changes. The card for change 3 showed Concise wording, MSWSG-RULE-0008 · Microsoft · Approved with Accept all, In order to → To, and the rule guidance; Undo this change left 14 changes and the message "Change undone. Findings refreshed." N moved from change 3 to 5, and Shift+N moved back to 4. Side by side showed Original and Current columns without horizontal scrolling, and Changed lines only showed collapsed "1 unchanged line" rows. #changes opened Compare mode. No console errors or network requests occurred. At 520 pixels, the toolbar wrapped to two rows. The page is 532 pixels wide at that width, both before and after Compare opens; the extra 12 pixels come from the visually hidden status element, not from Compare. The C shortcut typed into the text box when Edit mode had focus, as shortcuts are paused in text fields.

## Preview layout in Compare

Simulated checks: compare-test.cjs renders formatted comparisons with the bundled Marked parser. Positive cases confirm headings, bold text, list items, and table cells keep their structure on both sides with each change highlighted inside them, and that the Preview layout opens change cards and supports undo. Negative cases confirm no highlights without changes and that scripts and javascript: links stay inert. Exception cases cover changes that end on a code fence, table delimiter row, or rule; a change inside a link destination; a pure insertion shown as ∅; whitespace-only changes; marker characters already in the text; and plain-text documents. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, after Accept all and a typed edit, at 1440 × 900 pixels in the light and dark themes and at 1100 and 520 pixels wide. Preview was pressed and Changed lines only was disabled. Original and Current each showed one heading, one table, and one code block, rendered as in Preview mode, with all 16 changes highlighted: approved changes in green and red, the typed edit in purple with a dashed underline. No highlight was moved out of a table. The typed change opened its card; N moved from change 8 to 10 with both columns marked; undoing change 2 kept the Preview layout and showed 15 changes. Returning to Inline enabled Changed lines only. The columns were 437 pixels wide at 1440 pixels and 267 pixels at 1100 pixels, without horizontal scrolling; at 520 pixels they stacked. No console errors or network requests occurred.

## Preview is a toggle for every mode

Simulated checks: review-ui-test.cjs confirms that the Preview mode button and the Compare Preview layout button are gone. It turns Preview on in Review and expects formatted text with clickable finding marks, then switches to Edit and expects the split editor with a preview that updates after typing, then to Compare and expects the formatted comparison with the layout options and Changed lines only unavailable. P turns Preview off in any mode, but not while typing. Rewrite selection is refused in Review with Preview and works in Edit; related lines turn Preview off. Scripts, javascript: links, and remote images stay inert. compare-test.cjs uses the toggle for the formatted comparison. python3 verify.py passed; the log is in evidence/verify-annotated-review.txt.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, at 1440 × 900 pixels in the light and dark themes. The mode switch showed Review, Edit, and Compare, followed by the Preview toggle. Review with Preview showed the formatted sample with 18 underline segments for 14 findings; clicking one selected its finding, and J moved the selection. Of the 15 findings underlined in the annotated view, the colon on line 7 was not underlined because it falls inside the longer list-introduction finding. Edit with Preview showed the editor and the preview side by side, 437 pixels each, and the heading updated after typing. Compare with Preview showed the formatted comparison with Side by side and Changed lines only unavailable; P turned Preview off and Compare returned to Inline, and Review then showed the annotated view. No console errors or network requests occurred. The document header was one row at 1600, 1440, and 1250 pixels; at 1100 pixels, Review content moved to a second row. At 1100 pixels the split editor and preview were 267 pixels each; at 700 pixels they stacked.

## Export follows the open file

Simulated checks: writer-test.cjs exports the Word copy in one click and checks the summary, the Added as a comment instead list, that Don't export; let me fix it first downloads nothing, and the not-revised note when tracked changes are off. compare-test.cjs checks that typed edits become tracked insertions and deletions with a Tracked change from the writer comment, that a change undone in Compare is left out, that two typed regions in one edit stay separate from an approved change between them, and that a stale review disables the export. bulk-ui-test.cjs covers the fallback, stop, and tracked-off cases after Accept all. review-ui-test.cjs confirms that reports leave out ignored findings by default (16 JSON findings, 17 CSV rows with the header) and include them, marked as ignored, when Include ignored findings is selected. topbar-ui-test.cjs checks the Export menu, Esc, Reports and options…, Command+S while typing, and that Export rule status is in Coverage.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, at 1440 × 900 pixels in the light and dark themes and at 760 pixels wide. For the sample, the Export view showed the review copy as the main card with Copy text and a slim Word line with Open Word file; the reports note read "Reports contain the 17 findings you haven't ignored." Command+S in the source text box downloaded docstylelens-reviewed.md and showed the toast "Exported docstylelens-reviewed.md."; Chrome did not open its own Save Page dialog. After fixture.docx was opened, the Word copy became the main card with the Markdown copy below it. Export Word copy downloaded fixture-reviewed.docx and showed 0 approved changes tracked, 0 typed edits tracked, and 10 finding comments. After Accept all applied 8 changes, Don't export; let me fix it first downloaded nothing and listed 3 changes with plain-language reasons; Add it as a comment instead exported 5 tracked changes and Added as a comment instead (3). The header Export menu listed Export Word copy with ⌘S, Export review copy, Copy text, and Reports and options…; arrow keys wrapped through the items, and Esc closed the menu and returned focus to the icon. Coverage showed Export rule status. No page had horizontal overflow, console errors, or network requests.

Display fix found in Chrome: the menu items first laid out in one row, because the document header's inline-flex button rule outranked the menu rule. The menu rule now uses the menu ID, and the items show the name above the file name, as in the mockup.

Editorial judgment: in the dark theme, the yellow reason chips in the fallback list are strong but readable.

## Ask AI for a second opinion

Simulated checks: ai-test.cjs covers 9 context scenarios with positive, negative, and exception cases. Protected text becomes placeholders (UI-1, CODE-1, LINK-1) that map back to the source; changed, reordered, or cut placeholders are rejected; and text that already reads UI-1 stays text. IP addresses, host names, keys, secret values, and GUIDs are found and masked only on request, while version numbers, file names, and code spans are not listed. Focus themes limit the rules, and unknown themes are refused. A reason that matches another requested rule marks the suggestion ruleFit uncertain; a matching reason or an unrelated reason does not. Replies wrapped in prose and code fences are read, and each rejection has a plain reason. The AI view checks cover the empty state, section cards, preview highlights, masking, focus chips, the rule search, copy, results, Next section, Review N suggestions, the finding card note, and clearing after an edit. ui-test.js, bulk-ui-test.cjs, editorial-ui-test.cjs, profiles-ui-test.cjs, review-ui-test.cjs, and writer-test.cjs now open the request without the removed Prepare request button.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, with a pasted 21-line text at 1440 × 900 pixels in the light and dark themes and at 760 pixels wide. The AI view showed two section cards, In progress and Not sent. The preview showed URL-1, EMAIL-1, UI-1, and UI-2 as placeholders and highlighted 10.20.4.15 and build01.contoso.local; the box read "2 items may be sensitive". Mask removed 10.20.4.15 from the raw request. Clarity listed 6 rules. Copy request showed "Copied. Paste it into your approved AI chat, then paste the reply below.", marked steps 1 and 2 done, and set the card to Copied. A reply wrapped in a sentence and a code fence added 2 suggestions; the summary showed AI-assigned rule, "Rule may not fit: the reason sounds like When the implied actor is ambiguous", and "Line 5: the quoted text “select the West region” isn’t on line 5." The card changed to Reply added (2). Review 2 suggestions opened Review with the AI suggestion card, which named the rule chosen by the AI. No page had horizontal overflow, console errors, or network requests.

Editorial judgment: the request counts include "0 read-only context lines" for the first section; it is accurate but could be hidden in a later change.

## Coverage shows what was checked

Simulated checks: coverage-ui-test.cjs covers the empty state; the plain answer for the sample (245 rules, 16 with 17 findings, 199 with none, 3 that need input, and 27 that don't apply) and the AI line; Check these yourself with table items for the sample and step items for context-sample.md; the note that names hidden items; Useful introductions hidden in Microsoft-only mode; the rule table with 245 rows, group filters, search, plain reasons, guidance links, high-confidence order, and findings links that open Review filtered to the rule; plain context-check results; Not reviewed with fenced code and inline code lines; table layout answers that rerun the review; and consistency, so a rule in the checklist is never marked Doesn't apply. ui-test.js and editorial-ui-test.cjs now assert the new text.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, with the sample at 1440 × 900 pixels in the light and dark themes and at 760 pixels wide. Coverage read "245 rules checked · 16 rules found 17 issues · 199 found nothing · 30 not checked: 3 need your input, 27 don’t apply". Check these yourself listed Table layout, Table meaning, Actors and timing, and Useful introductions, and named the four step checks that weren't shown. Clicking Yes for column widths reran the review, changed the answer to 2 need your input, and kept focus on the answer. Found issues showed 16 rules. The findings link for Period spacing opened Review with the search MSWSG-RULE-0016. Show under Not reviewed highlighted lines 18 to 20. No page had console errors or network requests.

Display fixes found in Chrome: the hidden radio inputs made the page 16 pixels wider than the window; they now sit inside their labels, and the page has no horizontal overflow. Answer controls with fewer choices are right-aligned.

## Settings in one place

Simulated checks: profiles-ui-test.cjs was rewritten for the new Settings view. It checks the Reviewing as summary and the ten conventions with their guidance, examples, IDs, and findings counts. After a review, turning off ORG-001 keeps the findings and shows the Settings changed banner. It also disables the CSV, JSON, and rule status exports and clears a prepared change and the AI request. A JSON export attempt downloads nothing, and Re-run review applies the change and records the profile as "(edited)". Protected names apply only when added, with Enter or a pasted list, and carry This session or Team profile. Duplicates, blank text, and names longer than 120 characters are refused. Save as profile asks for a name, refuses the built-in name, and saves the conventions. Switching profiles with unsaved changes asks first, and declining keeps the edits; Discard changes restores the profile. Microsoft only disables team settings with an explanation and keeps the page and top-bar controls in step. A cloud provider shows Not checked for the other providers' conventions. The Word import option doesn't mark the review out of date. Import escaping, refused files, the 20-profile and 32 KiB limits, Word export waiting for a rerun, and approval provenance are also covered. editorial-ui-test.cjs, topbar-ui-test.cjs, and writer-test.cjs pass with the new behavior.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, with the sample at 1280 × 900 pixels in the light and dark themes and at 760 pixels wide. Settings read "Reviewing as: Software documentation · Technical audience · All clouds · 10 of 10 team conventions · 0 protected names · Context checks on". Clicking the ORG-001 switch kept 17 findings in Review, showed "Settings changed. Click a control turned off.", disabled Export CSV, made Review content the primary action, and kept focus on the switch. Review read "… · Settings changed. Click Review content to update these findings." Typing Migration Plan and pressing Enter added a This session chip and kept focus in the field. Save as profile… showed the name field with focus. Microsoft only showed the explanation and the dimmed cloud provider. The bottom bar stayed visible while scrolling. No page had horizontal overflow, and the console showed no errors.

Display fixes found in Chrome: the Software documentation button wrapped to two lines at 1280 pixels, so the profile column is wider. While a profile is being named, the bottom bar shows a short prompt and hides Discard changes, so it fits on one line.

Editorial judgment: the findings counts in the conventions list come from the last review, so after a change they describe the previous settings until the review is rerun. The banner says so.

## Centered page width

The Export, AI, Coverage, and Settings views were capped at 1,000 pixels and aligned to the left, which left empty space on the right of wide windows. At the project owner's request, these views now use a centered column up to 1,280 pixels wide. The Export cards and reports also had their own 980-pixel limits, which were removed so that they fill the column. The Review view is unchanged.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, with the sample. At 1,920 × 1,000 pixels, each of the four views was 1,280 pixels wide, with 284 pixels on each side. At 1,280 and 760 pixels, the views filled the space beside or above the navigation. No view had horizontal overflow, and the console showed no errors. The 12-pixel overflow of the Review view at 760 pixels comes from the visually hidden startup status and was not changed.

Simulated checks: python3 verify.py passed; no test depends on the page width.

## Review view overflow at narrow widths

The startup status message, "Ready.", is visually hidden but read by screen readers. A layout rule for the document area set its width to 100 percent, and because that rule used the element ID, it outranked the 1-pixel width of the hidden-text class. The message became as wide as the window and started 12 pixels in, so the Review view scrolled 12 pixels sideways on narrow screens. The hidden-text size now always applies.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, with the sample. At 760 pixels, the page was 760 pixels wide (previously 772), and no element extended past the window. The Review view had no horizontal overflow at 1,920, 1,280, 760, or 400 pixels. The status element is 1 × 1 pixel, still reads "Ready.", and keeps role status. A screenshot of the Review view at 760 pixels showed no visible change. The console showed no errors.

Simulated checks: python3 verify.py passed, including the top-bar check that the startup message stays in the page for assistive technology.

## Review layout redesign

Added on December 20, 2026, after the project owner approved design/review-mockup.html. Only ui.html, ui.css, workspace-ui.js, writer-ui.js, word-ui.js, editorial-ui.js, ai-ui.js, dashboard.js, profiles-ui.js, the affected UI tests, the new review-flow-test.cjs, and verify.py changed. Detection, rules, profiles, and export formats did not change.

The Review view keeps findings while the writer types, marks findings on edited lines as Text changed, and refreshes the review before it applies a finding from an unchanged line. Severity has a shape and line weight as well as a color. The header is one row, findings start collapsed, one row of filter chips replaces the severity chips and the filter list, change lines for punctuation and spacing are in words, and each finding has a plain rule line. Ignore rule asks first and shows the count. The change editor opens inside the finding. The document actions are labeled Open, Copy, Export, and More menus. An All findings handled panel lists the next steps. The High confidence and Needs review filters were removed; confidence appears under Exceptions.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, with the sample.

- At 1,440 × 900 pixels, light and dark: no finding was selected at startup, and the filter chips (Major 1, Minor 12, Suggestion 4, Microsoft 11, Team 6) fit on one row after the findings column was widened to 490 pixels. The markers measured 14 pixels square for Major, a 9-pixel circle for Minor, and a rotated 8-pixel diamond for Suggestion.
- Write a fix… on List and table introductions placed the change editor inside the finding, with Approve and apply visible at the bottom of the window.
- Changing web site to website on line 3 kept 17 findings, marked line 3, showed "Text changed on line 3. Findings on changed lines are marked. Others still apply.", and tagged the four line 3 findings.
- The Open and More menus opened below their buttons inside the window. Ignore rule… showed "Ignore all 1 finding for Choose one option in this session?". After Accept all and ignoring the rest, the list showed All findings handled.
- At 1,920 × 1,080 pixels, the same flow behaved the same way. At 760 × 1,000 pixels, the findings tab and the Document tab menus fit the window.
- No horizontal overflow and no console errors appeared at any size.

Simulated checks: python3 verify.py passed. review-flow-test.cjs adds positive, negative, and exception cases for typing, line mapping, filters, plain change lines, Ignore rule, the done panel, keyboard selection, and the menus. Ten existing UI tests were updated for the filter chips, collapsed findings, and kept findings. See the [verification log](evidence/verify-annotated-review.txt).

Editorial judgment: the plain change lines and next steps follow the approved mockup wording.

## Rule library

Added on December 20, 2026, after the project owner approved design/rules-mockup.html and asked for Microsoft and Team rules only, with the structure ready for later style guides. Only ui.html, ui.css, compile.py, the new rules-ui.js, workspace-ui.js, dashboard.js, coverage-ui-test.cjs, review-flow-test.cjs, the new rules-ui-test.cjs, and verify.py changed. Detection, rule data, profiles, and report formats did not change.

The Rules view lists the 245 rules from db.rules: 235 Microsoft Writing Style Guide rules and 10 team conventions. A style guide registry assigns each rule to a guide by its ID prefix. Google and Apple appear as Planned with no rules. Fix types are derived in the browser from each rule's flagged example, using the same Accept and draft logic as Review.

Actual browser observations: headless Chrome 159.0.8154.110 on macOS, opened through the file URL, with the sample.

- At 1,440 × 900 pixels, light and dark: the view showed 245 rules from 2 sources and Heading capitalization with its examples and evidence. Within 2.5 seconds, the chips showed One-click fix 17, Suggested draft 172, Needs your judgment 56, and In this document 16.
- Word list with W listed 24 rules, and website showed 1 finding in this review. Click a control showed 2 findings and its status.
- The Style guides, Compare guides, Product names, and Other checks tabs opened. Product names listed 753 names with Vendor and Domain columns and Cloud services, AWS, Azure, Google Cloud, and VMware chips, and the Download rule catalog menu opened below its button.
- Selecting the rule ID on the multi-cloud finding opened #rules at multicloud. Selecting a rule ID in the Coverage table opened the library at that rule. Show in Review returned to #review with the rule ID in the search and 1 shown. Pressing / focused the rule search.
- At 1,920 × 1,080 and 760 × 1,000 pixels, the same flow worked. At 760 pixels, the guides and topics wrap above the list and the navigation has six items at the bottom.
- No horizontal overflow and no console errors appeared.

Simulated checks: python3 verify.py passed. rules-ui-test.cjs adds positive, negative, and exception cases, including a temporary second-guide rule that joins by its prefix and appears in Compare guides, and a temporary second product name domain. coverage-ui-test.cjs and review-flow-test.cjs were updated for the linked rule IDs. See the [verification log](evidence/verify-annotated-review.txt).

Editorial judgment: topics come from the Microsoft guide section that each rule links to, so a few rules, such as Heading capitalization, appear under Formatting and accessibility instead of Capitalization. A curated shared topic list is needed before a second guide is added.

## Document name in the editor footer

The document name and the word and line counts moved from the top bar to the left of the Review editor footer, before the legend.

- Automated (simulated): topbar-ui-test.cjs checks that the name and counts are absent from the top bar and are the first item in the editor footer. It also checks the counts for pasted text (4 words · 2 lines), single counts (1 word · 1 line), and empty text (0 words · 1 line).
- Actual Chrome observations: headless Chrome 159 on macOS, opened through the file URL at 1440 × 900 in light and dark themes and at 760 × 1000. In Review, Edit, and Compare modes the footer showed "Sample document · 92 words · 23 lines" at the left, before the legend. The top bar showed only the product name, Review settings, the offline indicator, and the theme switch. In the Rules view the document details didn't appear. Horizontal overflow was 0 and there were no console errors.

## Independence and trademark notice

Added an **About Doc Style Lens** card at the end of Settings, a short notice on the Style guides tab of the Rules view, and an "Independence and trademarks" section in both READMEs.

- Automated (simulated): rules-ui-test.cjs checks the notice text in Settings and on the Style guides tab, including the link to Settings. It also checks that the notice doesn't appear in the top bar or the Review view.
- Actual Chrome observations: headless Chrome 159 on macOS, opened through the file URL at 1440 × 900 in light and dark themes and at 760 × 1000. The About card appeared after Importing Word files and above the team profile bar, without overlap. The Style guides tab showed the short notice under How style guides work together, and its link opened Settings. Horizontal overflow was 0 and there were no console errors. Screenshots were inspected at 1440 light (Settings) and 760 (Style guides); the dark theme was checked by measurement only.
- Editorial judgment: the wording follows Microsoft's trademark guidance to avoid implying endorsement. It isn't legal advice; legal or compliance review is still recommended before public or commercial distribution.

## Online version

Changes: the Private badge, remembered settings (device-ui.js and the Saved on this device card), the installable online build in app/site (manifest, icons, and sw.js), a Content Security Policy in both builds, the GitHub Actions workflow, and PUBLISHING.md.

- Automated (simulated): device-ui-test.cjs runs the page script in a fresh context for each simulated reload, with shared in-memory storage. It checks restored settings and profiles; that session-only names, document text, and findings aren't stored; that invalid values, unknown fields, other versions, and malformed JSON are ignored and stored profile names are escaped; blocked and full storage; turning Remember off and on; the install button; service worker registration only for the online build over HTTP or HTTPS; the policy in both builds; and the site files. verify.py now compares every file in app/site.
- Actual Chrome observations, standalone file: headless Chrome 159 on macOS, opened through the file URL at 1440 × 900 in light and dark themes and at 760 × 1000. The badge read Private (hidden at 760, as before). After changing the audience to General, the cloud provider to Azure, and the theme, a real page reload (navigation type "reload") restored all three, and the review used them. With Remember off, local storage held only `{"version":1,"remember":false}`, and a reload showed the defaults. Every view and the Compare mode opened with no policy violations and no console errors. The Saved on this device card was inspected in a screenshot at 1440.
- Actual Chrome observations, online version: app/site served by `python3 -m http.server` at http://localhost:8765/ in headless Chrome 159 at 1440 × 900. The service worker activated and controlled the page after a reload, and its cache held the start page and the eight site files other than sw.js. Chrome reported the manifest with no errors and no installability errors. With the network emulated as offline, a reload opened the app with Ready and 17 findings. The first run found that the policy blocked the app's own icons, so Chrome refused installation; `img-src 'self'` fixed it, and the rerun showed no violations.
- Not observed: the Install as an app button appearing, because headless Chrome didn't fire the browser's install event; the button logic is covered by the simulated test. The GitHub Actions workflow hasn't run, because the project isn't in a GitHub repository yet. Safari and Firefox weren't tested.

## Empty document at startup

The app opens with an empty document and a Start a review panel instead of the reviewed sample.

- Automated (simulated): start-ui-test.cjs checks the empty start, the start panel and its three buttons, the quiet Review content button, Review content on an empty document ("Enter content first."), Clear, Paste with an allowed and a blocked clipboard, and typing then reviewing. The test found that the findings list attaches its click handler only after a review, so the start panel's buttons did nothing on a fresh start; the start panel now attaches its own handler. The other UI simulations now load the sample first.
- Actual Chrome observations: headless Chrome 159 on macOS, opened through the file URL at 1440 × 900 in light and dark themes and at 760 × 1000. The page opened in Edit mode with an empty text box showing its paste hint, the cursor in the text box, No document in the footer, a quiet Review content button, and the Start a review panel (in the Findings tab at 760). Load sample document showed 17 findings in Review mode; Clear document returned to the start panel; Paste text with clipboard access blocked kept Edit mode and showed the clipboard message. Typing a sentence made Review content primary, and Command+Enter reviewed it (2 findings). Horizontal overflow was 0, with no policy violations and no console errors.

## Fix: change editor deleted by list updates

Reported: after opening a Markdown file, reviewing, and fixing one finding, the findings disappeared, the app asked for a new review, and Review content and Accept all did nothing.

- Cause: the change editor moves inside the active finding card. reset() (run by Review content), the empty-document start panel, and settings changes before a review replaced the findings list without first moving the editor out, which deleted it. render() then failed in parkChangeEditor with "Cannot read properties of null (reading 'closest')", and every later review failed the same way. The simulated tests missed it because their stand-in page never removes elements.
- Fix: every write to the findings list now goes through setCards(), which parks the editor first. parkChangeEditor() also tolerates a missing editor.
- Automated (simulated): review-flow-test.cjs replaces the findings list with a stand-in that deletes the editor if it is still inside. It checks Review content, typing, a settings change, Clear document, Load sample document, and a settings change before a review, and that only setCards writes the list. Run against the previous build, the check fails with the reported TypeError.
- Actual Chrome observations: headless Chrome 159 on macOS, opened through the file URL at 1440 × 900. Before the fix, the error reproduced with all 12 Markdown files tried after Write a fix…, Review draft…, or Edit… followed by Review content. After the fix, 7 of those files (CHANGELOG.md, TESTING.md, app/README.md, advanced.md, sample.md, context-sample.md, and UX_AUDIT.md) were rerun with no errors. A mouse-and-keyboard walk-through with advanced.md (Review content, Write a fix…, typing, Preview change, Approve and apply, Review content, Accept all) kept the findings (10, then 9), opened the Accept all dialog, and logged no errors. With the editor open, Review content, Clear document, Load sample document, and a settings change also worked, and the editor opened again afterward.

## Real-browser tests

browser-test.cjs drives headless Chrome through the Chrome DevTools Protocol with real input events. It needs no packages.

- Actual Chrome observations (automated): Chrome 159.0.8154.110 on macOS, opened through the file URL and, for the online version, from a local web server. All 10 scenarios passed in about 20 seconds: Empty start; Type and review; Sample: accept, ignore, and undo; Markdown file: Write a fix, Review content, Accept all (reported defect); Change editor survives Review content, Clear, and settings; Word file: import and export the Word copy; Every view, Compare, and Preview; Narrow window: no sideways scrolling; Remembered settings across a reload; Online version: service worker, install, and offline.
- Against the build before the change editor fix, the reported-defect scenario failed and listed the script errors ("Cannot set properties of null").
- While the test was written, three test-side issues were corrected: a helper that closed an already open finding card, the wrong Export menu item for the Word copy, and a hard reload that bypasses the service worker. None was an app defect.

## Fix: damaged Word files were imported in part

Found by the independent quality assessment of December 20, 2026 (defect DSL-001, priority P1).

- Cause: the bundled sax parser reports malformed XML through an onerror callback. docx.js and word-export.js didn't set one, so a Word part cut off mid-element was parsed up to the break and the rest was silently dropped. The Word export rewrote that partial XML.
- Fix: both parsers now treat any parser error, an unclosed element, or content after the root as "damaged or incomplete" and stop. sax.js is unchanged.
- Automated: word-export-test.cjs adds one scenario: a complete document imports (positive); truncated, mismatched, and trailing-content XML are refused at import and by the export parser (negative); XML comments, a processing instruction, and trailing whitespace still import (exception). With the previous docx.js and word-export.js, the scenario fails with "Missing expected rejection."
- Actual browser observations: Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, opened through the file URL at 1440 × 900. Opening a .docx whose document.xml is cut at its midpoint shows "Could not review this file. This Word file is damaged or incomplete. Open it in Word, save a new copy, and try again." The review copy stays empty and **Export Word copy** stays unavailable. A valid .docx with a table and tracked changes then imports with 4 findings. No script errors.
- python3 verify.py passed on Node.js 24.18.0, including the real-browser checks in Chrome 159.0.8154.110.

## Fix: text color contrast

Found by the independent quality assessment of December 20, 2026 (defect DSL-004, priority P2).

- Changes in ui.css. Light theme: `--teal` #087c70 → #08786d, `--faint` #8a97a8 → #67717e, `--minor` #a86a12 → #9c6311. Dark theme: `--faint` #6f8297 → #8394a6. New `--toast-link` token: #7ee0cf in the light theme (8.62:1 on the notification) and #05685f in the dark theme (5.49:1). The app icon keeps #087c70; white on it measures 5.1:1.
- Automated: contrast-test.cjs checks 52 text and background token pairs. It's included in python3 verify.py.
- Actual browser observations (automated): axe-core 4.14.1 with WCAG 2.1 A and AA tags in Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, opened through the file URL. Covers 50 states: light and dark themes; 1440 × 900 and 390 × 844; empty start, Edit and Review modes, an active and an ignored finding, Compare, Preview, every view, and the Accept all dialog. Before the change, the QC scan found 18 light-theme color-contrast nodes in four views at 1440 × 900, and the first full scan after the light-theme change found 82 dark-theme nodes in Chromium. After the change: 0 in both browsers.
- Remaining, not part of this fix: axe reports `scrollable-region-focusable` for the side-by-side Preview panes and the narrow-window AI request preview. These scroll areas can't be reached with the keyboard.
- Visual inspection: Review mode with an active finding and an ignored finding in both themes at 1440 × 900. Layout and colors match the previous design; line numbers and accents are slightly stronger.
- python3 verify.py passed on Node.js 24.18.0, including the real-browser checks in Chrome 159.0.8154.110.

## Fix: keyboard scrolling in Preview

Found by the accessibility scan after the contrast fix (axe rule `scrollable-region-focusable`, WCAG 2.1.1).

- Change: keyboardScroll() in workspace-ui.js gives each overflowing code block (role region) or table in Preview a Tab stop and a name, and removes them when the box fits. It runs after each Preview and formatted Compare render and, through ResizeObserver, when either container changes size or becomes visible. The focus outline is drawn inside the box so the scroll area doesn't clip it.
- Automated: browser-test.cjs adds "Preview: scrollable code blocks are reachable and scrollable by keyboard" (Chrome 159.0.8154.110). It checks that a long code block gets a Tab stop, name, and role; that a short one gets none; that ArrowRight scrolls the focused block; and that in Compare every code block is a Tab stop exactly when it overflows. Against the previous build, the scenario fails with "Timed out waiting for a Tab stop on the long code block".
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL, at 1440 × 900 and 390 × 844. The long code block received the Tab stop and the short one didn't. In Chromium, ArrowRight scrolled the focused block 393 to 400 px. In headless WebKit, focus moved to the block, but synthetic arrow keys scrolled it only partly or not at all; this wasn't checked in Safari. axe-core 4.14.1 over 50 states in both themes reports no `scrollable-region-focusable` nodes in Preview or Compare.
- Remaining, not part of this fix: the AI view's request preview (`#aiPreview`) at 390 × 844 still reports `scrollable-region-focusable`. Also seen during testing, and not changed: in Review mode with Preview on, a finding underline that covers a Markdown table's header row makes the table render as plain text. Edit mode renders it as a table.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: keyboard scrolling in the AI request preview

Remaining from the Preview keyboard fix (axe rule `scrollable-region-focusable`, WCAG 2.1.1).

- Change: `#aiPreview` now has role region with its existing name, "Text that will be sent", and the attribute data-scroll-box. keyboardScroll() gives a box with that attribute a Tab stop when its content overflows and removes it when it fits. It runs after each AI preview render and, through ResizeObserver, when the box changes size.
- Automated: browser-test.cjs adds "AI view: the request preview is reachable and scrollable by keyboard" (Chrome 159.0.8154.110). A 32-line request overflows and gets the Tab stop, role, and name, and ArrowDown scrolls it. A one-line request gets no Tab stop. Against the previous build, the scenario fails.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL, at 1440 × 900 and 390 × 844. The long request received the Tab stop and a visible focus outline at both sizes, and the short one didn't. In Chromium, ArrowDown scrolled the preview 270 to 320 px. In headless WebKit, ArrowDown scrolled it 40 px; this wasn't checked in Safari.
- axe-core 4.14.1 over 50 states (light and dark, 1440 × 900 and 390 × 844, every view, Compare, Preview, active and ignored findings, and the Accept all dialog) reports no WCAG 2.1 A or AA violations in Chromium or WebKit.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: tables in Review-mode Preview

Seen during the Preview keyboard testing on December 20, 2026.

- Cause: Compare.markdown() inserts private-use marker characters into the Markdown before rendering. place() kept markers off delimiter rows and block prefixes but not off the end of a table row, so a highlight that ended at the row's closing pipe put the marker after it. The parser read the marker as an extra cell, the header no longer matched the delimiter row, and the table was rendered as a paragraph.
- Fix: in compare.js, a marker that would land after a row's closing pipe (an unescaped pipe followed only by spaces, with another pipe earlier on the line) is placed at the end of the last cell's text.
- Automated: compare-test.cjs adds checks with the real Preview renderer: a header row, a body row, and a row without a leading pipe still render as tables with each cell marked (positive); a line that only contains a pipe keeps its full highlight (negative); an escaped pipe stays cell text (exception). With the previous compare.js, the first check fails.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL, 1440 × 900. A two-column table with a MSWSG-RULE-0047 finding on its header row renders as a table in Review-mode Preview, with Name and Value underlined and no pipe characters shown. Clicking an underline opens the Specific column headers finding. No script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: plain messages for text encoding and profile JSON errors

Found by the independent quality assessment of December 20, 2026 (defects DSL-005 and DSL-006, priority P3).

- Cause: importFile() in formats.js showed the TextDecoder error from the browser, and OrganizationProfiles.parse() in profiles.js showed the JSON.parse error. Both are browser-specific and don't say what to do.
- Fix: formats.js reports a UTF-16 byte-order mark (either byte order) as "This file is saved as UTF-16 text. Save it as UTF-8, and then open it again." Any other decoding failure, or a NUL character, reports "This file isn't UTF-8 text. Save it as UTF-8, and then open it again." profiles.js reports invalid JSON as "The profile file isn't valid JSON. Export the profile again, or fix the file in a text editor." Valid JSON that doesn't match the profile format still gets the existing schema message.
- Automated: format-test.js checks UTF-8 text (positive); Windows-1252 bytes, a NUL character, and UTF-16 LE and BE (negative); and a UTF-8 byte-order mark and an ArrayBuffer input (exception). profiles-test.cjs checks four invalid JSON inputs and keeps the schema message for valid JSON. Both files fail with the previous formats.js and profiles.js. The CLI prints the new UTF-8 message for Windows-1252 input on stdin.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. Both browsers show the same messages for a Windows-1252 file, a UTF-16 file, and an invalid profile JSON file. A valid Markdown file then opens with 4 findings and no message. No script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: heading capitalization check

Found by the independent quality assessment of December 20, 2026 (defect DSL-002, priority P2, false negatives).

- Cause: the title-case test in extended.js matched only headings whose last capitalized word was one of about 40 nouns, and skipped any heading that contained a brand.
- Fix: headingTitleCase() in extended.js runs in addition to the earlier test, so nothing that was flagged before is dropped. After the first word and the first word after a colon, it flags a heading that has a capitalized small word (An, The, With, Your, and similar) together with another capitalized word, or that starts with an action verb and capitalizes every later word. It skips the 753 product names in the cloud catalog, brands and the capitalized words that continue them, acronyms and words with digits, mixed-case names, and protected text, which is already blank in the review text. drafts.js uses the same brand and small-word lists, so drafts keep brands, the names that follow them, and acronyms.
- Precision check (editorial judgment): the new test was run on the repository's 200 Markdown headings. Before the action-verb condition, it flagged 10, including unknown names such as "Doc Style Lens" and "Blue Oak Model License". With it, 2 are flagged: "Copy, Paste, and Clear" (UI button names in title case) and "Publish Doc Style Lens on GitHub Pages" (an unprotected product name). Adding the product name to protected names removes the second.
- Automated: heading-case-test.cjs adds 41 scenarios (positive, negative, exception, protected names, and drafts). Against the previous extended.js and drafts.js, it fails on "# Book An Appointment". All existing case, regression, sample, and UI counts are unchanged.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. The QC file appointment-booking.md now has 7 findings, including Heading capitalization on line 1, "# Book An Appointment". **Review draft…** proposes "# Book an appointment". No script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: "please" in routine requests

Found by the independent quality assessment of December 20, 2026 (defect DSL-003, priority P3, false negatives).

- Cause: the pattern in engine.js required one of eight verbs after "please".
- Fix: PLEASE_REQUEST in engine.js keeps the eight verbs and adds requests that start a clause with "please", follow "can you", "could you", "would you", or "will you", come before a common action verb, or end with ", please". PLEASE_JUSTIFIED extends the existing exception for apologies and product errors. Rule ID, severity, evidence, and guidance are unchanged.
- Limits (editorial judgment): the product-error exception applies to the whole line, so a routine request in a paragraph that mentions an error isn't flagged. A mid-sentence "please" before an uncommon verb, without a comma, can also be missed.
- Automated: please-test.cjs adds 41 scenarios. Against the previous engine.js, it fails on "Please type a name." All existing case, regression, sample, and UI counts are unchanged.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. The QC file employee-directory.md now has the finding at line 5, column 1.

## Fix: ask before replacing a saved team profile

Found by the independent quality assessment of December 20, 2026 (recommendation UX-03).

- Cause: installOrganization() in profiles-ui.js replaced a custom profile with the same name without asking.
- Fix: installWithConsent() holds the profile and opens a dialog when a different saved profile has the same name. The dialog lists the protected names removed and added, the conventions turned off and on, and a change in the capitalization of the name. The saved profile changes only after **Replace profile**.
- Automated: profiles-ui-test.cjs covers import and **Save as profile…**: replace, cancel, close, identical content, a new name, escaped names, and saving the selected profile.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL, light and dark themes, 720 by 450 window. Importing a profile that drops 39 of 40 protected names opens the dialog with **Cancel** focused and both buttons visible. Escape and Enter keep all 40 names. **Replace profile** applies the import, which is still present after a reload. An axe-core WCAG 2.1 A and AA scan of the dialog found no violations. No script errors.
- python3 verify.py passed on Node.js 24.18.0 with both fixes.

## Fix: "please" drafts, profile removal, and Escape in search

Found by the exploratory session of December 21, 2026 (defects DSL-007, DSL-008, and DSL-009).

- DSL-007: please() in drafts.js returns a draft with a wider range: the word and the next word, or the comma before a closing ", please". The finding itself, its location, and its severity are unchanged. No draft is offered when code or other marked-up text follows.
- DSL-008: the **Remove profile** handler in profiles-ui.js asks for confirmation and names the profile, the number of protected names, and any unsaved changes. ORGANIZATION_PROFILES.md no longer says that removal affects only the current session.
- DSL-009: workspaceKey() in workspace-ui.js clears a search box and refreshes its results on Escape.
- Automated: new cases in drafts-test.cjs, profiles-ui-test.cjs, and topbar-ui-test.cjs. All three files fail with the previous build. Finding counts are unchanged.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. "Please type a name" became "Type a name", and "Open Settings, please." became "Open Settings." In booking.docx, the exported copy has a tracked change from "Please confirm" to "Confirm", and its document XML is well formed. It wasn't opened in Microsoft Word. Escape restored all 5 findings in Review and all 245 rules in Rules. Declining the question kept the profile, and accepting it removed the profile. No script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Warning before unexported changes are lost

Found by the exploratory session of December 21, 2026 (recommendation UX-11).

- Change: workspace-ui.js keeps the text that was last opened, pasted, exported, or copied, and handles beforeunload when the review copy differs from it. Nothing is stored on the device.
- Limits: the browser supplies the wording of the question, and some mobile browsers don't show it. Copying a selection with the keyboard doesn't count as keeping the text. A download counts as an export when it starts; the page can't tell whether the file was saved.
- Automated: unexported-test.cjs adds 18 scenarios. It fails with the previous build, which has no beforeunload handler.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. Reloading an empty page, the unchanged sample, an exported copy, or text pasted with the keyboard asked nothing. Reloading or closing after an approved change, and reloading after typing, asked once. Staying kept the text; leaving opened an empty page. No script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: keyboard focus follows J and K

Found by the exploratory session of December 21, 2026 (recommendation UX-12).

- Cause: moveFinding() in workspace-ui.js changed the highlight only, and redrawing the findings list removed the focused button.
- Fix: finding cards can take focus from script, and focusFindings() moves focus to the selected card. setCards() notes when the list has focus, and restoreCardFocus() returns it after the list is redrawn. Each card has a label with the rule, severity, line, and replacement.
- Automated: a new scenario in browser-test.cjs. It fails with the previous build.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. J, J, and Tab reached the second finding's first button (Option+Tab in WebKit). Focus stayed on the selected finding after K, A, I, Undo, and **Approve and apply**. Clicking **Accept** with a mouse shows no focus outline on the next finding. No script errors.
- Not tested: speech output from a screen reader.
- Known issue, also in the previous build: an axe-core WCAG 2.1 A and AA scan reports that the document pane in Review mode (#documentPaper) scrolls but isn't a Tab stop.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: keyboard scrolling in the document pane

Found by an axe-core scan on December 21, 2026 (scrollable-region-focusable, WCAG 2.1.1).

- Cause: #documentPaper scrolls the annotated, preview, and comparison views, but had no Tab stop.
- Fix: paperScroll() in workspace-ui.js adds a Tab stop, a group role, and the name "Document text, scrollable" when the pane overflows outside Edit mode, and removes them otherwise. The side-by-side preview uses the existing data-scroll-box check. The checks run again when the mode, the content size, or the window size changes.
- Automated: a new scenario in browser-test.cjs. It fails with the previous build.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. With a 60-paragraph document, one Tab from **Review content** (Option+Tab in WebKit) reached the pane, and Page Down scrolled it by 521 pixels. J still moved focus to the first finding. Axe-core WCAG 2.1 A and AA scans found no violations in Review, Preview, Edit with Preview, Compare, and a 700-pixel-wide window. No script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Word import summary

Requested in the independent quality assessment of December 20, 2026 (recommendation UX-02).

- Change: docx.js returns a summary of counts with the imported text, and wordSummary() in ui.html shows it above the document. The imported text, locations, and findings are unchanged. Comments, headers, and footers are read only to describe them; if one can't be read, the import continues.
- Limits: neighboring tracked elements of the same kind count as one change, so counts can differ from the number of revisions that Word lists. Tracked table rows and formatting changes aren't counted. The counts weren't compared with Microsoft Word. The summary goes away when the text changes.
- Automated: word-summary-test.cjs adds 16 scenarios.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. For fixture.docx, the summary says "imported 13 paragraphs (1 heading, 4 in tables), 1 table, and 0 images", 1 insertion included, 1 deletion left out, and header and footer text left out. A copy of booking.docx with 2 comments and a header reports both as left out. No sideways scrolling at 390 pixels, no violations in an axe-core WCAG 2.1 A and AA scan, and no script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Coverage limits in the Rules view

Requested in the independent quality assessment of December 20, 2026 (recommendation UX-04).

- Change: rule-limits.js holds the limit of each check, and rules-ui.js shows it after the exception. All 72 formatting and grammar rules, all 10 team conventions, and 32 word list rules have their own text. The other word list rules share a general statement. No check, finding, severity, or evidence changed.
- Limits: the text was written from the patterns in the code. The test confirms the examples and some of the stated conditions, not every sentence.
- Automated: rule-limits-test.cjs reviews every problem listed as not flagged. rules-ui-test.cjs covers the section, the general statement, escaping, and the catalog column.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. The section showed the expected text for five rules, including multiline examples. No violations in an axe-core WCAG 2.1 A and AA scan at 1,280 and 390 pixels wide, no sideways scrolling at 390 pixels, and no script errors.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: more room for the page at 200% zoom

Found by the independent quality assessment of December 20, 2026 (recommendation UX-01).

- Cause: the top bar, the bottom navigation, and the sticky team profile bar in Settings kept their full height in short windows. In Review, the document footer also took space from the document.
- Fix: styles in ui.css for windows up to 600 pixels high. The bars are smaller, the team profile bar scrolls with the page, and the findings list is narrower between 901 and 1,100 pixels. No control or text is hidden.
- Automated: a new scenario in browser-test.cjs. It fails with the previous build.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL, with the window set to the size that zoom produces. Both browsers gave the same results.

| Window | Page height in Settings, before | After | Visible document in Review, before | After |
|---|---|---|---|---|
| 640 by 360 | 46% | 80% | 154 px | 211 px |
| 720 by 450 | 61% | 84% | 244 px | 301 px |
| 960 by 540 | 79% | 93% | 242 px | 344 px |
| 320 by 256 | None | 70% | See note | See note |

- Note: at 320 by 256 (400% zoom), the bars covered all of Settings before. The document scrolls with the page at this size, so its height isn't comparable.
- No sideways scrolling in any view, the last item in the Review settings, Open, and More menus could be reached, and no script errors, also at 844 by 390 and 1,280 by 600 pixels.
- Known issue, also in the previous build: an axe-core scan reports that the table layout questions in Coverage are list items outside a list (listitem, WCAG 1.3.1).
- Not tested: the browser's own zoom command and a phone.
- python3 verify.py passed on Node.js 24.18.0.

## Fix: Coverage questions are a list for screen readers

Found by an axe-core scan during the 200% zoom work (listitem, WCAG 1.3.1).

- Cause: #layoutInputs in ui.html was a div, but dashboard.js fills it with list items.
- Fix: it is now a list named "Table layout questions". The list below it is named "Other checks to make yourself". Both have an explicit list role, because Safari can drop the list meaning when the bullets are hidden.
- Automated: a new scenario in browser-test.cjs. It fails with the previous build.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL, sample document. Axe-core WCAG 2.1 A and AA scans found no violations in any of the six main views in light and dark themes; the previous build had this one violation. The accessibility tree shows both lists with their names and items. The card height is unchanged, and there were no script errors.
- Not tested: speech output from a screen reader.
- python3 verify.py passed on Node.js 24.18.0.

## Faster long reviews and three small improvements

Requested in the independent quality assessment of December 20, 2026 (UX-06, UX-08, UX-09) and the exploratory session of December 21, 2026 (UX-13).

- UX-09, cause: openFindings() in word-ui.js and exportFile() in ui.html built the ignore keys for the whole review once for each finding. They now build them once. whileReviewing() in workspace-ui.js shows "Reviewing…" on the button and in the findings heading for documents of 100,000 characters or more.
- UX-06: openBulk() lists the findings that Accept all leaves out in a collapsed section. Selecting one closes the dialog and opens the finding.
- UX-13: the Rules detail panel always shows a listed rule. Opening a hidden rule from another place clears the search and filters.
- UX-08: README.md and the Export view state the column unit. Column values are unchanged, so existing reports stay comparable.
- Automated: new cases in bulk-ui-test.cjs, rules-ui-test.cjs, and regression.js, and two new scenarios in browser-test.cjs. The new bulk-ui-test.cjs and rules-ui-test.cjs cases fail with the previous build. The column case records existing behavior.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL. The left-out finding opened with keyboard focus on it. The dialog fit a 390-pixel window. No violations in axe-core WCAG 2.1 A and AA scans of the dialog and the Rules view, and no script errors.

Times for a 5,000-line document made from repeated sample text (about 3,700 findings), one measurement each, before the "Reviewing…" state was added:

| Action | Chromium, before | Chromium, after | WebKit, after |
|---|---|---|---|
| First review | 3.4 s | 0.6 s | 0.9 s |
| Review again | 4.7 s | 0.4 s | 1.1 s |
| Accept one finding | 6.3 s | 0.7 s | 1.0 s |
| Export CSV | 1.4 s | 0.02 s | 0.01 s |

- Known limit: a 20,000-line document with about 14,800 findings still took 11 to 12 seconds to review in Chromium and 3 to 5 seconds in WebKit, mostly to lay out the findings list. Accepting a finding took about 5 seconds, and it doesn't show "Reviewing…".
- python3 verify.py passed on Node.js 24.18.0.

## Sensitive items are masked by default in AI requests

Requested in the independent quality assessment of December 20, 2026 (recommendation UX-07). The project owner chose masking as the default on December 21, 2026.

- Change: ai-ui.js asks contextPacket() to mask every sensitive item except those that the writer chooses to send as written. The choices reset when another document opens. What counts as sensitive hasn't changed.
- Unchanged: local-ai.js still sends text as written, because it connects only to a model on the same computer.
- Limits: the check finds IP addresses, host names, keys, labeled secret values, and GUIDs by pattern. It can't find names, customer details, or every secret.
- Automated: new cases in ai-test.cjs, which fail with the previous build, and a new scenario in browser-test.cjs.
- Actual browser observations (automated): Playwright Chromium 161.0.8219.4 and WebKit 27.2 on macOS, file URL, with invented values. The copied request contained none of an IP address, a host name, a password, a GUID, and an email address. A pasted reply with IP-1 and HOST-1 came back with the original values. **Send all as written** put back the four sensitive items; the email address stayed a placeholder. No network requests, no violations in an axe-core WCAG 2.1 A and AA scan, no sideways scrolling at 390 pixels, and no script errors.
- Not tested: a request in a live AI chat.
- python3 verify.py passed on Node.js 24.18.0.

## Write Markdown with a live preview

Requested by the project owner on December 21, 2026. Validated on December 21, 2026, on macOS 27.2.1.

- Change: Edit mode has labeled Markdown and Preview panes with a divider, Write and Preview tabs when only one pane fits, a formatting toolbar, and optional synchronized scrolling. New modules: markdown-edit.js and markdown-edit-ui.js. preview.js has a new blocks function, a plain-text fallback, and names for task list check boxes.
- Unchanged: the 150-millisecond preview delay, rule detection, inventory.json, profiles, exports, and the CLI.
- Simulated checks: markdown-edit-test.cjs (86 checks) and markdown-edit-ui-test.cjs (20 scenarios). These run in Node.js without a browser layout.

Actual browser observations (automated). All browsers ran without a visible window and opened docstylelens.html through the file URL:

| Check | Browser | Observed result |
|---|---|---|
| Start panel, typing, and toolbar | Chrome 159.0.8154.110 | **Write with live preview** opened both panes with the cursor in the text box. The preview followed typing, composed Japanese text, toolbar changes, and Undo. |
| Clipboard paste with the keyboard | Playwright Chromium 161.0.8219.4 and WebKit 27.2 | Pasted Markdown appeared in the text box and the preview. |
| Divider | Chrome 159 | It followed the mouse and the arrow keys, stopped at the minimum pane widths, and saved its position. |
| Sync scrolling | Chrome 159 | Headings and a table row were within 12 pixels of the matching place at the top of the preview, and the middle of a 70-line code block was within 6% of the block height. Both panes reached their ends together and came to rest. With the setting off, each pane scrolled alone. |
| Cursor, selection, and place in the text | Chrome 159 | They stayed the same after turning Preview off and on, using Compare, moving the divider, and changing between 1440 and 700 pixels. |
| Untrusted content | Chrome 159 | Script, event attribute, javascript: link, remote image, iframe, and MDX samples stayed inactive. No network requests. |
| 4,800-line document | Chrome 159 | Preview 20 ms, scroll map 17 ms, and one toolbar change 7 ms. |
| Light and dark themes at 1440 × 900, 390 × 844, 720 × 450, and 960 × 540 | Chromium 161 and WebKit 27.2 | No sideways scrolling at the three smaller sizes and no script errors or console warnings. axe-core WCAG 2.1 A and AA scans of 9 states in each theme found no violations. The first scan found 60 check boxes without names in the preview; they now have names. |

720 × 450 stands for a 1440 × 900 window at 200% zoom. The browser's zoom command itself wasn't used.

Editorial judgment, from screenshots: the panes, labels, toolbar, tabs, and heading menu are legible and aligned in both themes. **Sync scrolling** is off by default, and .txt files have no toolbar, because Markdown markers would be literal characters.

- Known limits: positions between matched points are estimates. Formatting that starts on one line and ends on another isn't recognized as existing formatting. In WebKit automation, Undo cleared all earlier typing in one step; a plain text box without the app did the same.
- Not tested: Firefox, because the installed test build didn't start; desktop Safari; Windows; touch devices; a real input method; screen readers; and Microsoft Word.
- python3 verify.py passed on Node.js 20.20.2.

## Create documentation with two-way editing

- Change: the **Create** navigation tab opens a session draft with Markdown and rich text editors. Markdown changes refresh rich text after 150 ms. Rich text edits immediately update Markdown without rebuilding the active rich text DOM. Unchanged blocks keep their original source; unsupported blocks remain source-only. The draft has formatting controls, shared undo and redo, Markdown import, copy, export, and an explicit copy-to-Review action.
- Automated conversion checks: compose-test.cjs has 31 positive, negative, and exception scenarios. They cover source preservation, unsupported content, rich text conversion, safe links, tables, nested tasks, temporary browser list markup, code, Unicode, new block boundaries, minimal escaping, and spaces beside emphasis. One scenario converts 20,000 sets of random text in seven structures (140,000 conversions at most) and checks that the rendered text is unchanged.
- Simulated UI checks: compose-ui-test.cjs has 23 scenarios for navigation, draft isolation, formatting, undo and redo, the cursor position after them, pending-render cancellation, composition boundaries, replacement cancellation, failed copy, unexported changes, imports, stale asynchronous reads, export, and Review handoff. These do not establish actual layout or native editing behavior.
- Actual browser observations, automated: Chrome 159.0.8154.110 on macOS 27.2.1, opened from the standalone docstylelens.html through a file URL in a temporary browser profile. Ten creation scenarios exercised actual typing and selection, both synchronization directions, rich text formatting controls, table editing, paragraph insertion, undo and redo, view navigation, Markdown download, and Review handoff. Source-only front matter, definitions, scripts, remote images, and MDX stayed inert. Pasting was exercised with a constructed clipboard event containing both plain text and HTML; only the plain text was inserted. No external network requests or script errors were observed in these scenarios.
- Corrections before release: editing a paragraph in rich text changed `multi-cloud` to `multi\-cloud` in the Markdown, which hid findings from the review; bold text that ended with a space didn't render as bold; and Undo moved the cursor to the start of the draft. In the browser, a rich text edit now keeps the same two findings, bold with a trailing space exports as `**bold** word`, and typing after Undo or Redo continues at the change.
- Actual browser observations, separate automated probe: Playwright Chromium 161 and WebKit 27.2, opened from docstylelens.html through a file URL, gave the same results for these three corrections, with no script errors. WebKit is the Safari engine, not desktop Safari.
- Known limit, observed in the probe: in a draft of about 4,800 lines, 10 keystrokes in rich text took about 9.5 seconds in Chromium and 0.1 seconds in WebKit. Corrected later; see [Rich text typing in long drafts](#rich-text-typing-in-long-drafts).
- Visible results: at 1440 × 900, both editors were visible. At 390 × 844, Markdown and Rich text tabs switched between editors, keyboard arrows moved between the tabs, and the page did not scroll horizontally. At 640 × 360, the editor area retained at least 180 pixels of height. This smaller viewport approximates zoom; the browser zoom command was not used.
- Editorial judgment from inspected screenshots: the toolbar, pane labels, editable content, status, and navigation are legible and aligned in the light and dark themes. The narrow layout provides space for one editor at a time.
- Limits: an edited rich text block can normalize Markdown markers and spacing. The draft does not support arbitrary rich document styles. Images, HTML, MDX, reference-style links, and other unsupported constructs are edited in Markdown. Review corrections do not flow back into the separate creation draft. Draft text is not persisted after the page closes.
- Not tested for this feature: desktop Safari, Firefox, Windows, touch devices, screen reader speech, an operating-system clipboard paste, a real input method, or browser-command zoom. Composition boundaries were checked in simulation.
- Final verification: python3 verify.py passed on Node.js 20.20.2, including the full Chrome suite and byte-for-byte comparisons of the inventory, standalone HTML, portable ZIP, and online site.

## Rich text typing in long drafts

- Cause: each key in rich text replaced the whole Markdown text. In a draft of about 4,800 lines, Chromium 161.0.8219.4 took about 0.3 to 1.2 seconds to recalculate styles after each replacement, and the time grew with each one. A page with only a text box did the same, so the cause is in that browser version. Chrome 159.0.8154.110 took about 22 ms per key and was not noticeably affected.
- Change: in drafts of 20,000 characters or more, the Markdown editor updates at a typing pause of 300 ms. The pause grows to four times the duration of the last update, up to 3 seconds. All other actions use the newest text.
- Simulated checks: compose-ui-test.cjs, now 24 scenarios, covers the delayed update, export, undo, redo, Review handoff, focus in the Markdown editor, a replaced draft, a canceled update, a slow update, and a short draft that updates immediately.
- Actual browser observations, automated: the standalone HTML opened through a file URL on macOS. Typing took about 6 ms per key in Chrome 159.0.8154.110, 6 ms in Playwright Chromium 161.0.8219.4, and 14 ms in Playwright WebKit 27.2, with no script errors. browser-test.cjs, now with 11 Create scenarios, confirms in Chrome that the Markdown text is not replaced during continuous typing and is current after a pause, Undo, or a click in the Markdown editor.
- Limits: Chromium 161 can still stall for about 0.1 to 0.4 seconds, and possibly longer, when the Markdown editor catches up. Typing directly in the Markdown editor was not changed. Not tested: desktop Safari, Firefox, and Windows.

## Relative links and bare addresses in rich text

- Change: blocks with relative links, section links, bare web or email addresses, or addresses in angle brackets can be edited in rich text in the Create view. compose.js reads a relative address from the inert text that preview.js already produces; preview.js and its sanitization are unchanged.
- Still edited in Markdown: links with other schemes, such as javascript:, data:, or file:; addresses that start with two slashes or backslashes; addresses with character entities; empty and reference-style links; and relative links with a title.
- Conversion checks: compose-test.cjs, now 35 scenarios, covers the allowed and excluded addresses, address preservation, and bare addresses. The random text test now includes web and email addresses, link text, and text beside code (nine structures, up to 180,000 conversions).
- Actual browser observations, automated: the standalone HTML opened through a file URL on macOS. A probe with real key presses typed before, inside, and after each type of link, pressed Enter, deleted a link, undid typing, and applied bold. Chrome 159.0.8154.110, Playwright Chromium 161.0.8219.4, and Playwright WebKit 27.2 gave the same Markdown. Clicking the links, with and without the Command key, didn't leave the page or request anything, and there were no script errors. browser-test.cjs, now with 12 Create scenarios, repeats the main cases in Chrome.
- Correction found by these tests: all three browsers left nonbreaking spaces in the Markdown after some typing, for example after Undo or beside a link, which could hide a phrase from the review. Between words, compose.js now writes ordinary spaces, unless the block's source already has nonbreaking spaces. This also applies to a nonbreaking space that the writer types in rich text.
- Limits: editing a block can change an address in angle brackets to a bare address. The **Link** control accepts only web and email addresses. Not tested: desktop Safari, Firefox, Windows, and a real input method.

## MDX file names and blank drafts in Create

- Change: Export Markdown keeps the .md, .markdown, or .mdx extension of an opened file. Blank lines at the start of a draft belong to the first block, and a draft with only blank lines shows an empty paragraph.
- Simulated checks: compose-ui-test.cjs, now 25 scenarios, covers the exported names, including uppercase extensions, text files, and new drafts. compose-test.cjs, now 36 scenarios, covers empty and blank drafts, leading blank lines before text, headings, and source-only blocks, and exact source preservation.
- Actual browser observations, automated: the standalone HTML opened through a file URL on macOS. In Chrome 159.0.8154.110, browser-test.cjs, now with 13 Create scenarios, typed in a blank draft and opened and downloaded an MDX file with the same name and content. A probe in Playwright WebKit 27.2 and Chromium 161.0.8219.4 typed in blank drafts and downloaded page.mdx, with no script errors.
- Test correction: browser-test.cjs sometimes kept running after every check had passed, because Chrome's error output stayed open. It now exits when the checks finish. The checks and the exit code are unchanged.
- Not tested: desktop Safari, Firefox, and Windows.

## Current release

- docstylelens.html: 1,319,176 bytes; SHA-256 `1cf0e1c1d4c53e478b485a9f26a4f37d886eca08591337e6201997f42c38ed1f`.
- docstylelens.zip: 238,926 bytes; SHA-256 `8371678cc8a551d30f387f5197870f4976dfdd2a7ee1f0562a128f35d3f71f4c`. It contains the HTML and both parser licenses.
- site/index.html: 1,319,357 bytes; SHA-256 `84168ab1a5350a4c2491f7f3ddd517ff85919855ed432e0f3584959817e42433`. The site folder also contains the manifest, four icons, sw.js, and both parser licenses.

The release contains the full 753-record catalog and all 245 rule IDs.
