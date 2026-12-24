# Doc Style Lens UI and UX audit

December 20, 2026. Requested by the project owner, who found the top bar and the document header cluttered.

## Scope and method

The audit covered all seven views (Review, Context, Changes, Export, AI, Coverage, and Settings) in light and dark themes at 1440, 1250, 1100, 1000, 700, and 500 pixels. Each view was inspected in headless Chrome 159.0.8154.110 through the local file URL. The review used common heuristics: visibility of system status, recognition over recall, consistency, minimal design, error prevention, and accessibility. The findings below are editorial and design judgments, not measured usability results; no user testing was done.

Severity: **High** blocks or slows a frequent task, **Medium** adds friction or confusion, and **Low** is polish.

## Findings and changes

### Top bar

| # | Finding | Severity | Change |
|---|---|---|---|
| 1 | The top bar had 10 competing controls: product name, document name, three setting pills, Offline badge, theme switch, Open file, Load sample, and Export. Nothing stood out, and the bar felt crowded. | High | Reduced to five groups: product, document, **Review settings**, file actions, and **Export**. |
| 2 | Profile, Audience, and Cloud are set once per document but took a third of the bar. | High | Replaced the three pills with one **Review settings** button that summarizes the choices, for example Software documentation · Technical · All clouds. It opens a panel with labeled fields and short explanations. |
| 3 | Load sample, Paste, and Clear were scattered between the top bar and the document header. | Medium | Grouped as a menu next to **Open file**: Paste text from clipboard, Load sample document, and Clear document. Each item has a one-line description, and Clear document is styled as a destructive action. |
| 4 | The document label repeated onboarding text ("Try the review, or open your own file.") that was already in the startup message. | Low | The label now shows only the document name. |
| 5 | The Offline badge looked like a button. | Low | Shown as a quiet status indicator. |

### Document header

| # | Finding | Severity | Change |
|---|---|---|---|
| 6 | The header had 8 items, including a legend that is reference information, not an action. | High | Moved the legend below the document, where it explains the underlines without competing with actions. Added a swatch for protected lines. |
| 7 | Copy, Paste, and Clear were unlabeled icons. | Medium | Kept only **Copy text** in the header, with a label on wide screens; Paste and Clear moved to the document menu. |
| 8 | **Review content** was always a bright primary button, even when the findings were current, so it competed with Accept and Accept all. | Medium | It is highlighted only when the findings are out of date, after an edit or a settings change. Otherwise it is a quiet secondary button. |
| 9 | "Rewrite" was ambiguous. | Low | Restored **Rewrite selection** with a pencil icon; the label hides only below 1150 pixels, and the tooltip explains how to use it. |
| 10 | The "Ready · Start with the sample below…" line stayed on screen after startup. | Low | It is still announced to screen readers but no longer shown once the app is ready. |

### Accessibility

| # | Finding | Severity | Change |
|---|---|---|---|
| 11 | The new menus needed keyboard support. | High | Menu buttons report aria-expanded and aria-controls. Opening a menu moves focus into it; Esc closes it and returns focus to its button; clicking outside closes it. Review shortcuts pause while a menu is open. |
| 12 | Icon-only buttons on medium screens need accessible names. | Medium | Each keeps a visually hidden label or aria-label and a tooltip. |

### Results

- The top bar and the document header now fit on one row down to 1000 pixels, where both previously wrapped.
- Every control that left the bars is at most two clicks away, in Review settings or the document menu. Review keyboard shortcuts are unchanged.

## Recommendations not yet implemented

These were observed but left for later, because they change workflows rather than layout:

1. **Settings view:** the 10 team-convention checkboxes form a long, dense list. Group them by type (UI terms, cloud terminology, and structure) and add Select all and Clear all.
2. **AI view:** the steps (prepare, copy, paste reply, add) are not numbered. A numbered stepper would make the order clear.
3. **Context view:** before a review runs, the view shows only instructions. Add an empty state with a single **Review context** action.
4. **Findings list:** the summary line ("17 shown · 215 of 245 rules assessed · 3 whole lines skipped · Organization: …") is long. Move rule and organization details to the Coverage view, or show them on hover.
5. **Content width:** secondary views use about two-thirds of wide screens, leaving empty space on the right. Center them, or use the space for help text.
6. **Validation:** test with a screen reader (VoiceOver and NVDA), in Safari, Firefox, and Edge, and in Windows high-contrast mode, and run a short usability session with two or three writers.
