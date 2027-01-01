# Doc Style Lens · Editorial workspace

Extract docstylelens.zip, then open docstylelens.html in a recent browser that supports DecompressionStream with deflate-raw. It includes the parser libraries and rule inventory. No installation or network access is needed for local checks. The reference links open external websites. Before interaction, expect Ready and an empty document; **Load sample document** shows the sample text and 17 findings. Finder previews show the static sample and startup instructions. See [current workspace validation](../docs/history/WORKSPACE_VALIDATION.md).

## Find your way around

The navigation rail opens ten views: Review, API files, Create, Export, AI, Coverage, Rules, Quiz, Settings, and Help. Each view has its own address, such as #review, #create, or #export, so the browser Back and Forward buttons work. Switching views does not reload the page or change the review. The top bar is available on every view. From left to right, it shows the product name, **Review settings**, the **Private** badge, and the theme switch. The Private badge means reviews run in your browser and documents are never sent to a service. The name of the current document and its word and line counts appear in the footer under the text in the Review view, like a status bar, for example Sample document · 92 words · 23 lines.

## Check your knowledge

**Quiz** (#quiz) has 240 questions, 30 beginner and 30 advanced ones for each of four topics: general practices, the Microsoft guide, the Google guide, and OpenAPI. A quick check asks ten, new ones first. After each answer, the page explains the reason and links to the rule and the published guidance. **Practice my mistakes** repeats missed questions until they're answered correctly. **Learn from my document** makes up to ten questions from the open Microsoft and Google findings of the current review, and never stores them. The questions are in quiz.js, and the view is in quiz-ui.js. Team conventions aren't included, because they differ by organization. Progress is two lists of question IDs and the level in local storage, kept only while **Remember settings on this device** is on.

## Help and the tour

**Help** opens the user guide on its home page: a search box, a task card for each of the eight pages, and popular topics. The pages cover getting started, reviewing, fixing findings, creating documentation, exporting, context checks and AI, customizing reviews, and reference material. Search runs in the page and sends nothing. Each page has a breadcrumb, a lead, the page contents, and **On this page**, which marks the topic being read. Each page and topic has its own address, such as #help, #help/fix-findings, or #help/fix-findings/accept-a-suggestion. **Show me** buttons in a page open the Review view and highlight the control that the text describes. In every other view, **Help for this view** (**?**) in the top bar opens the matching guide topic; VIEW_HELP in workspace-ui.js lists them.

The guide source is in guide/, one Markdown file per page. The first paragraph under the title is the lead. Write `> [!NOTE]`, `> [!TIP]`, or `> [!IMPORTANT]` to start a callout, `++Ctrl+S++` for keys, and `[Show me](#show/export)` for a Show me button; the controls are listed in SHOW_ME in tour-ui.js. Raw HTML is shown as code.

The tour points out the main parts of the Review view in eight steps. The start panel of an empty document offers it once; **Not now** hides the offer. To replay it, select **Take the tour** on the Help home page or in the keyboard shortcuts list. Every other view except Help has a shorter tour: select **Tour this view** under the view's title, or a view under **View tours** at the bottom of each of those views or on the Help home page. In Review, **Tour** in the shortcut bar and **Review** under **View tours** start the main tour. The steps are in VIEW_TOURS in tour-ui.js. The AI and Coverage tours use the sample for an empty document and ask for a review when the document hasn't been reviewed. Press Esc to close it, and use the Left Arrow and Right Arrow keys to move between steps. Page shortcuts are paused while it runs. For an empty document, the tour uses the sample and clears it at the end. It never replaces a document that has content, and it restores the view and selection when it ends.

## Create documentation

Select **Create** to write a separate documentation draft. The Markdown editor and rich text editor appear side by side on wide screens. Markdown changes appear in rich text after a short pause. Rich text changes update the Markdown immediately without replacing the rich text selection. In a draft of 20,000 characters or more, the Markdown catches up when you pause typing; copy, export, and **Review draft** always include your latest changes. On narrow screens, select the **Markdown** or **Rich text** tab. The draft remains available when you switch workspace views.

Use the formatting controls for headings, emphasis, code, lists, quotes, links, and tables. The controls act on the editor you used most recently. Select text or place the cursor in that editor first. **Undo** and **Redo** work across both editors; Command+Z or Ctrl+Z and Command+Shift+Z or Ctrl+Shift+Z use the same draft history. After you undo or redo, the cursor is where the text changed. Composition input is synchronized when composition ends.

Markdown is the saved format. Unchanged blocks retain their original source. Editing a rich text block can normalize its Markdown markers and spacing. A backslash is added only where Markdown would otherwise read a character as formatting, for example a number sign and a space at the start of a paragraph. Front matter, HTML, MDX, images, reference-style links, relative links with a title, links to unsupported addresses, and definitions appear as source-only blocks labeled **Edit in Markdown**. Change those blocks in the Markdown editor. Imported content is never executed. Rich text paste inserts plain text; it does not import clipboard HTML or files. Links in the rich text editor do not navigate away. A relative link, such as a link to another file, shows its address in a tooltip; change that address in Markdown. A bare web address follows its text: edit the text to change where it goes. To add a nonbreaking space, use the Markdown editor; in rich text, it becomes an ordinary space.

**Open Markdown…** opens a Markdown, MDX, or text file. **New draft** clears the creation draft. Both actions ask before replacing unexported work. **Copy Markdown** and **Export Markdown** save the current draft text. The exported file keeps the name of an opened Markdown or MDX file; a text file or new draft is saved as .md. Command+S or Ctrl+S exports the draft while Create is open. The browser asks before closing or reloading when there are unexported draft changes, subject to browser restrictions. Draft text is kept only in the current page session; it is not stored in browser settings.

Select **Review draft** to send a copy to Review. Replacing an existing review copy uses the existing confirmation. The creation draft remains separate: subsequent corrections in Review do not change it. Export the revised review copy from Review if you approve corrections there. Creating a draft does not run editorial checks or send content to AI.

- **Review settings** names the selected style guides, and then only the settings that differ from the starting ones, for example Microsoft + Google · General audience. Its tooltip lists them all. Click it to change the style guides, audience, or product-specific terms. **Done** closes the panel; after a change to a finished review, the same button is **Re-run review**. **Reset** returns these settings to their starting values.
- Press Esc to close the Review settings panel. Review shortcuts are paused while it is open.

Doc Style Lens opens with an empty document in Edit mode, with the cursor in the text box. Paste or type your content, then click **Review content** (or press Command+Enter or Ctrl+Enter). The Findings panel shows **Start a review** with **Open file…**, **Paste text**, and **Load sample document**. **Review content** becomes the highlighted action once the document has text. The footer shows **No document** until there is text. **Clear document…** returns to this start.

The document header has the **Review**, **Edit**, and **Compare** switch, the **Preview** toggle, the document actions, and **Review content**. The document actions are labeled buttons: **Open**, **Copy**, **Export**, and **More** (⋯). **Open** opens a menu with **Open file…**, **Paste text**, and **Load sample document**. **Copy** places the review copy on the clipboard. **More** contains the less frequent actions **Rewrite selection…** and **Clear document…**. On screens narrower than 1,150 pixels, the buttons show icons only and keep their names for screen readers. **Export** opens a menu: the main export for the open file, the other copy, **Copy text**, and **Reports and options…**, which opens the Export view. The main export is the Word copy for a Word file and the review copy otherwise. Press Command+S or Ctrl+S to run it from anywhere, even while you type. Use the arrow keys to move through a menu and Esc to close it.

The Review view shows the document and its findings side by side. In **Review** mode, each finding is underlined in the document by severity. Severity is shown by line style and shape as well as color, so it remains clear in grayscale and for readers with color vision deficiency: Major findings have a thick underline and a square marker with an exclamation point, Minor findings have a thin underline and a round marker, and Suggestions have a dashed underline and a diamond marker. Hatched lines are protected or skipped and are not reviewed. Approved text is highlighted while the review copy still matches the approval history. Select an underline to open its finding. Select a finding to scroll the document to it. Switch to **Edit** mode to type in the source text. Turn on **Preview** to see the Markdown formatted as readers see it, with headings, lists, tables, code blocks, and links. The document scrolls inside its panel, so the mode switch and document actions stay visible. The legend for underlines and hatching appears below the document in Review mode. **Review content** is highlighted when the findings are out of date, for example after you edit the text or change a review setting.

Typing keeps the findings. After you edit the text in Edit mode, findings move with their lines, and the edited line numbers are marked. A bar above the findings names the edited lines, for example "Text changed on line 3. Findings on changed lines are marked. Others still apply.", and offers **Re-run review**. Findings on an edited line show **Text changed** and can't be accepted or edited until you rerun the review. Findings on other lines still apply: when you accept one, the review reruns first and then applies the change, keeping your typed edits. If the finding no longer applies, a message says so and the list updates. Until the review is rerun, the CSV, JSON, rule status, and Word exports wait, and Coverage asks you to rerun the review. If you type the text back to what was reviewed, the bar closes and exports are available again.

**Preview** is a toggle, separate from the mode switch. It stays on or off as you change modes, and P turns it on or off:

- **Review** with Preview shows the formatted document with findings underlined by severity. Select an underline to open its finding. When findings overlap, the formatted view underlines the first; turn off Preview to see every underline and the hatching for protected lines.
- **Edit** with Preview shows the Markdown source on the left and a live formatted preview on the right. On narrow screens, **Write** and **Preview** tabs replace the two panes. See [Write Markdown with a live preview](#write-markdown-with-a-live-preview).
- **Compare** with Preview shows the original and the current text formatted side by side, with every change highlighted. Inline, Side by side, and Changed lines only apply when Preview is off.

To rewrite a passage, select it in Review with Preview off, or in Edit. Preview is read-only and shows the current review copy, including approved changes. It treats the source as data. Raw HTML and MDX components appear as code and are never run. Web and email links open in a new tab, while relative, anchor, and other links are not opened. Images from the web or from relative paths are not loaded and appear as labeled placeholders; only embedded PNG, GIF, JPEG, and WebP data images are displayed. Front matter appears as a labeled block. Plain-text files appear without Markdown formatting, and Word imports show the Markdown review copy rather than the Word page layout. Findings remain in the list.

The findings header shows the count, the progress for this session, and **Accept all** on one row. Each finding appears as a collapsed row until you select it. Rows for known literal replacements show the original and suggested wording, for example web site → website. Punctuation and spacing changes are described in words, for example "Remove the period after migration", "Use one space after the period", or "Replace the colon with a period". Other rows show the rule title. Select a row to show the passage, the reason, and the rule line: the rule title, the rule ID, the source (Microsoft Writing Style Guide or Team convention), and a **Guidance ↗** link. The suggested wording appears once. **Exceptions** lists when the rule does not apply and shows the confidence (High confidence or Needs review) and the severity. **Edit…**, **Write a fix…**, and **Review draft…** open the change editor inside the finding, with **Approve and apply** always visible.

One row of filter chips narrows the list: severity (Major, Minor, Suggestion), source (Microsoft, Team), and origin (AI suggestions and Context checks, when present). Chips in the same group widen the list; chips in different groups narrow it. For example, Minor and Team shows Minor team conventions only. Search combines with the chips. **Clear filters** clears the chips and the search. Filters stay in place when you rerun the review; a filter that no longer matches any finding is removed. **What was checked** opens Coverage. When some checks depend on the writer’s judgment, **Check N yourself** beside it opens **Check these yourself** in Coverage. The filters affect only the visible list; the heading count and all exports retain every finding.

When every finding is approved or ignored, the list shows **All findings handled** with next steps: check the items that need your judgment in Coverage, review every change in Compare, and export the review copy.

Click Review content after review-option changes. Rule results are in the Coverage view; they describe rules rather than findings. Keyboard users can skip to the findings and use these shortcuts in the Review view:

| Action | Shortcut |
|---|---|
| Next or previous finding | J or K |
| Accept the suggested wording (selects the first finding if none is selected) | A |
| Review and accept all suggested wording | Shift+A |
| Ignore or restore the finding (selects the first finding if none is selected) | I |
| Edit the change before approving it | Enter |
| Undo the last accept or ignore | Command+Z or Ctrl+Z |
| Search findings | / |
| Switch between Review and Edit | E |
| Turn Preview on or off in Review, Edit, or Compare | P |
| Bold or italic, while you type in Edit mode | Command+B or Ctrl+B, Command+I or Ctrl+I |
| Show all shortcuts | ? |
| Review content | Command+Enter or Ctrl+Enter |
| Export the main copy for the open file | Command+S or Ctrl+S |

J and K also move keyboard focus to the finding, so Tab goes to its buttons next. After you accept, ignore, or cancel, focus moves to the selected finding. Shortcuts are inactive while you type in a field. Press Esc to leave the field. On screens narrower than 900 pixels, the navigation moves to the bottom of the window and Document and Findings tabs replace the side-by-side layout. The theme follows the system setting; use the theme button to switch between light and dark. In short windows, such as at 200% zoom, the bars are smaller, and the team profile bar in Settings scrolls with the page.

## Write Markdown with a live preview

To start from an empty document, click **Write with live preview** in the **Start a review** panel. In an open document, switch to **Edit** and turn on **Preview**. Turn off **Preview** to see only the source.

The preview updates a moment after you type, paste, use the toolbar, approve a correction, or undo a change. It doesn't rerun the review: after an edit, the bar above the findings tells you to rerun it. Task list check boxes in the preview are read-only. A wide table or code block scrolls inside its own box; press Tab to reach the box and use the arrow keys to scroll it.

**Resize the panes.** Drag the divider, or press Tab to reach it and use these keys: Left Arrow and Right Arrow for small steps, Page Up and Page Down for large steps, and Home and End for the smallest and largest Markdown pane. Double-click the divider to make the panes equal. Your cursor, selection, and place in the text stay the same when the layout changes.

**Use one pane at a time.** When the window is 900 pixels wide or less, or the document area is too narrow for two panes, **Write** and **Preview** tabs replace the panes. The **Document** and **Results** tabs work as before.

**Scroll both panes together.** Select **Sync scrolling** above the preview. It's off by default and is available when both panes show. The app matches the start and end of each block, and each list item and table row. Between those points, the position is an estimate, so a long wrapped paragraph or code block can be a few lines apart. Plain-text files and content that can't be matched scroll in proportion to their length.

**Format with the toolbar.** The toolbar in Edit mode has a heading level menu and buttons for bold, italic, inline code, a code block, bulleted, numbered, and task lists, a block quote, a link, and a table.

- Bold, italic, inline code, and links apply to the selected text. If you select several lines or table cells, each one is formatted. If nothing is selected, the app inserts a placeholder and selects it, so you can type over it.
- Headings, lists, block quotes, and code blocks apply to every selected line, or to the current line.
- If the text already has the format, the button removes it, so markers don't pile up. For an existing link, **Link** selects the address.
- **Table** inserts a table with placeholders. If lines are selected, they become rows, and tabs separate the cells.
- The toolbar is one Tab stop. Use the arrow keys to move between its buttons.

A toolbar change is the same as typing. Compare shows it as a typed edit, exports include it, and it's never recorded as an approved correction. Use your browser's Undo command in the text box to reverse it.

Plain-text (.txt) files have no toolbar, because Markdown markers would show as ordinary characters. For a Word file, the preview shows the Markdown review copy, not the Word page layout. Editing it removes the Word locations from the findings, as any other edit does.

If **Remember settings on this device** is on, the pane sizes and the **Sync scrolling** choice are remembered. The document text is never saved.

## Change review settings

Open **Settings** to see every setting in one place. The **Reviewing as** line summarizes the settings in effect.

- **Review settings.** Select one or more style guides, Microsoft or Google. Then choose the audience and the product-specific terms. **All products** checks your own product names and the names of cloud services. **Your products only** leaves out the cloud names, and a cloud provider keeps the names of that provider only. Your own names are always checked. These are the same controls as **Review settings** in the top bar; a change in either place appears in both. When both guides are selected, **If guides disagree, follow** decides which guide wins, and shared findings are shown once. Google checks cover 384 word list entries and 243 rules from other topics. The audience, context checks, and AI suggestions need the Microsoft guide.
- **Your product names.** Enter the correct name and, optionally, the forms to avoid, separated by commas. The review flags each form to avoid and any other capitalization of the name (ORG-011), and offers the correct name as a one-click fix, with any style guide. It skips code, bold text, link targets, web addresses, and text that says *formerly* or *previously*. Other rules leave the correct name alone. Add a name to the **Team profile**, or to **This session only**. To add several products, paste one per line, as in `Contoso Backup = Contoso Saver, CB`. A form in capitals, such as CB, is matched only in capitals. If a name is also an ordinary word, add the ordinary form to **Protected names**.
- **Protected names.** Type a product name or UI label and press Enter, or paste a list separated by commas or line breaks. Each name shows its scope: **This session** or **Team profile**. A name applies when you add it, not while you type. Protected names are exact, case-sensitive text; they can hide findings and aren't replacement rules.
- **Team conventions.** Each convention shows its guidance, an example, its ID, and how many findings it produced in the last review. Select a findings count to open Review filtered to that convention. Turn a convention on or off with its switch. When **Product-specific terms** is set to one cloud provider or to **Your products only**, the other providers' terminology conventions show **Not checked**.
- **Review options.** **Don't flag former product names** suits release notes and history pages. **Context checks** runs the context checks with every review.
- **Importing Word files.** Include headers, footers, footnotes, and endnotes. This applies the next time you import a file.
- **Saved on this device.** **Remember settings on this device** is on by default. It keeps the style guides, audience, product-specific terms, review options, theme, and saved team profiles in this browser, so they're still there the next time you open Doc Style Lens. Document text, findings, decisions, and names added for this session only are never saved. Turn the setting off on a shared computer; turning it off removes the saved settings. If the browser doesn't allow saving, the card says so and settings last until you close the page. In the online version, **Install as an app** appears here when the browser offers installation.
- **About Doc Style Lens.** The independence and trademark notice.

After a review, a settings change keeps the current findings visible and marks them out of date. A banner names the change and offers **Re-run review**, and **Review content** becomes the primary action. Until the review is rerun, the CSV, JSON, rule status, and Word exports wait, and a prepared change or AI request is cleared. The source text, approved changes, and Ignore decisions are kept. A Word import option change doesn't mark the review out of date.

## Configure organization conventions

Convention switches and team protected names apply to the session at once. The bar at the bottom of Settings shows the team profile and whether it has unsaved changes. Use **Save as profile…** to name the conventions you chose, **Save profile** to update a custom profile, or **Discard changes** to return to the saved profile. Unsaved edits are recorded in reports and change records with "(edited)" or "(unsaved changes)" after the profile name. Approved software conventions are the read-only built-in profile. Switching profiles with unsaved changes asks first.

Saved profiles are remembered in this browser when **Remember settings on this device** is on. Export profile JSON to share a profile or to keep it when that setting is off. Review JSON retains the exact configuration; CSV adds profile columns; writer approval logs retain the profile used for each change. The CLI accepts `--organization=organization-profile.example.json`. See [the profile guide](ORGANIZATION_PROFILES.md) for the schema, examples, protection behavior, and limits.

## Review a Word file

1. Choose one or more style guides, then choose the audience and product-specific terms.
2. If required, enable headers, footers, footnotes and endnotes before opening the file.
3. Click **Open** in the document header, click **Open file…**, and choose an unencrypted .docx. The local review begins automatically. A summary above the document counts the paragraphs, headings, tables, and images that were imported, and the tracked insertions, deletions, and moves. **Left out** names content that isn't in the review copy, such as comments, header text, footnotes, text boxes, and hidden text. Paragraphs without text aren't counted. Compare the summary with your original, and expand **Import notes** for details. The summary goes away when you change the text.
4. Use the location button on a finding to select text in the review copy. Body paragraph numbers include paragraphs in cells, including empty paragraphs. Table locations use physical row and cell positions. A finding about an entire row may omit the column. A source line is a line of the review copy, not a Word page.
5. Export CSV for findings or JSON for the review and structure map from the Export view. Export the rule status CSV from the Coverage view. In the CSV and JSON reports and the command-line tool, columns start at 1 and count UTF-16 code units, as most code editors do. An emoji usually counts as 2 or more, so a column after an emoji is higher than the number of characters you see. Editing the review copy removes its Word mapping to avoid stale references. Reopen the original to restore the mapping.

The original remains untouched. The review copy uses Markdown markers for headings, reconstructed lists, bold text and tables. The Markdown view is not a visual reproduction. Use the separate Word export below for supported changes in a formatted DOCX copy. Bold spans are treated as protected labels. The importer joins ordinary split runs, uses visible hyperlink text, and reads revision insertions while excluding deletions. It does not accept revisions in the file. It ignores macros, external link targets and embedded files. Existing comments, text boxes, equations, nested tables, field results and some content controls can be omitted. Complex styles, line breaks, merged cells, list restarts, punctuation and literal Markdown in Word can affect analysis. Paragraph numbers are reviewer coordinates.

The first table row is treated as a header. Word's repeat-header setting is included as metadata, not proof of actual page layout. Check the rendered table before you answer the table layout questions in **Coverage**. Questions answered **Not sure** remain unevaluated. Word files are limited to 32 MiB, 4,096 ZIP entries and 24 MiB of selected uncompressed XML in aggregate. Use standard UTF-8 XML Word packages with stored or DEFLATE entries. Legacy .doc, macro-enabled .docm, encrypted files and ZIP64 are unsupported.

## Markdown and text

Open a UTF-8 .md, .markdown, .mdx or .txt file, or paste text directly. A text file in another encoding, such as UTF-16 or Windows-1252, isn't opened; the message asks you to save it as UTF-8. Try advanced.md for a ten-finding example. Markdown uses a block lexer and column-preserving masks. Supported cases include Setext and ATX headings, task lists, nested lists, blockquotes, pipe tables, inline code, reference links, nested URL parentheses, YAML and TOML front matter, display math and Mermaid fences. Simple MDX imports, attributes, expressions and custom tags are masked without evaluating them. Complex JavaScript, HTML, multiline constructs, deeply nested markup and irregular tables may be skipped or misread. Plain text uses the original text patterns. Pasted input uses Markdown-aware review. Coordinates are one-based UTF-16 indices.

## Topic structure

The **Structure** tab on the Review page checks whether a topic has the sections that its type usually has. It suggests a type (how-to, concept, reference, troubleshooting, quickstart, or tutorial) and waits for you to confirm it. The list then shows every section, with its line or the text to add. **Add section** makes one approved change to the review copy and selects the placeholder. Items can be dismissed, restored, and undone in the session.

The 16 rules, STR-RULE-0001 to 0016, are separate from the style guides. For how-to, concept, quickstart, and tutorial topics, they follow the public Microsoft Learn templates and link to them. For reference and troubleshooting topics, no public template was found, so they follow common practice on Microsoft Learn. They never join the findings, the number of findings, or Accept all.

On the command line, add `--structure` to use the type that the document looks like, or name one, such as `--structure=how-to`. The JSON report then has a `structure` part. OpenAPI files aren't covered.

Limits: the checks find sections, not mistakes in their content. A document with several titles isn't checked unless you select **Check as one topic**. In Word files, the text can only be copied. The type suggestion can be wrong, so confirm it.

## OpenAPI files

Open an OpenAPI file, version 2.0, 3.0, 3.1, or 3.2, on the **API files** page, as a UTF-8 .yaml, .yml, or .json file, or paste it. A file that's opened on the Review page moves there. Click **Load sample** or open openapi-sample.yaml to try it.

71 checks (OAS-RULE-0001 to 0071) use the rules of the version that the file names. They cover the fields of every object, required fields, types, allowed values, references, and the relations between objects, such as path parameters, examples and their schemas, and security scopes. 16 of the checks are about the documentation itself, such as missing descriptions. Findings link to the matching section and version of the specification. The [OpenAPI rule book](../docs/development/openapi/README.md) lists every field and statement of the specification and says which check covers it.

11 more checks (OAS-RULE-0072 to 0082) give advice about style: descriptions that repeat a name, the wording and length of summaries, and names that don't follow the main style of the file. When Google is a selected guide, 11 Google rules for API reference text also run, such as GDSG-RULE-0535, which asks for *Creates*, not *Create*. On the command line, add them with `--guides=google,openapi`.

With **Check the writing** on, each title, summary, and description is also reviewed on its own as Markdown, with the selected style guides and team conventions. Names, values, examples, extensions, and code aren't reviewed as writing.

A suggested change is applied only if the file still reads correctly and nothing outside the text field changed. References to other files aren't opened. The checks cover the common keywords of JSON Schema, not all of its rules. The reader supports the YAML that API files use; it stops with a line number at keys that start with a question mark and at files with more than one document. A file with 294,000 lines took about four seconds to open and review in Chrome. Context checks and AI requests don't cover API files.

On the command line, an API file gets the OpenAPI checks together with the Microsoft guide. To choose the guides yourself, use `--guides`.

## Context checks

Context checks run offline with every review. **Review content** adds narrow candidates for redundant procedure introductions, repeated adjacent actions, inconsistent sibling phrasing, and actions across UI locations to the Findings list, labeled **Context pattern**. Each candidate offers a suggested draft that you preview and approve; nothing changes automatically. Try context-sample.md: one review shows 5 findings, 4 of them from context checks. To turn the checks off, clear **Include context checks** in **Settings**. The **Context checks** section in **Coverage** then shows **Run context checks** for a manual pass. That section lists each check's status, and **Show context findings** filters the Findings list to the candidates. **View supporting passage** selects the related review-copy lines. Review each candidate against actual product behavior and approve changes through the existing workflow.

Some rules depend on meaning and on how the product behaves, so no pattern can confirm them: starting context, completion behavior, action grouping, list structure, table meaning, actors and timing, and useful introductions. **Coverage** lists the ones that apply to your document under **Check these yourself**. Check them yourself; a clean review does not cover them. The app does not record these checks.

No pattern establishes semantic compliance or verifies the product. See [context methods and limits](CONTEXT_REVIEW.md). The CLI keeps the pass opt-in:

```sh
node cli.js context-sample.md --context
node cli.js context-sample.md --context --microsoft
node cli.js context-sample.md --guides=microsoft,google --first=google
```

## Ask AI for a second opinion

The optional **AI** view asks an AI chat that your organization approves to find issues that rules can't, such as unclear references, wordy passages, unclear outcomes, and inconsistent steps. Doc Style Lens never connects to an AI service. You copy each request and paste the reply.

1. Click **Review content**, and then open the **AI** view. The document is divided into sections. Each section card shows its lines and status: **In progress**, **Copied**, **Reply added (N)**, or **Not sent**. Select a card to work on that section.
2. Under **Check what will be sent**, read the section as the AI will see it. Lines from earlier sections are marked read-only. To see the exact request, select **Show the raw request (JSON)**.
   - Protected text is sent as placeholders, so sentences still make sense. For example, "select **Save**" is sent as "select UI-1". Code is sent as CODE-1, link targets as LINK-1, URLs as URL-1, email addresses as EMAIL-1, and protected terms as TERM-1. Suggestions come back with your original text.
   - The view looks for IP addresses, host names, keys and secrets, and IDs on this computer and sends them as placeholders, such as IP-1, by default. If your AI chat is approved for the content, click **Send as written** on an item, or **Send all as written**. **Mask** hides an item again. Your choices apply to every section of the document. Opening another document, pasting a new one, clearing, or reloading the page masks everything again. The check can't find every sensitive fact, so read the text before you copy it.
3. Choose a **Focus**: **Suggested** rules for the section, **Clarity**, **Procedures**, **Lists and tables**, **Headings**, or **One rule…**, which lets you search for a rule.
4. Click **Copy request** and paste it into the AI chat. If the browser blocks the clipboard, the request is selected; press Command+C or Ctrl+C.
5. Paste the whole reply under **Paste the reply** and click **Add suggestions**. Text around the JSON, such as a code fence or a sentence, is ignored. The summary lists each suggestion with its line and change, and each item that wasn't added with a plain reason, such as a quote that isn't on the line or a placeholder that was changed.
6. Click **Review N suggestions** to see them in the findings list, or **Next section** to continue.

Each AI suggestion is labeled **AI-assigned rule**, because the AI chose the rule. When the reason doesn't mention the rule's topic but does mention another requested rule's topic, the suggestion shows **Rule may not fit** and names the closer rule. AI suggestions are never accepted in one click or by **Accept all**; use **Review AI suggestion** to preview and approve each one.

Lines longer than 4,200 characters are omitted and reported. A reply can contain at most 12 suggestions. A request becomes invalid after you change the text or a review setting.

## Approve corrections and rewrites

1. Run a review. On a finding, click **Edit…** for a known literal replacement or **Write a fix…** for editorial advice. Imported AI findings show **Review AI suggestion**. To rewrite a passage, select it in the document, in Review or Edit mode, and click **More** (⋯) > **Rewrite selection…**. The change editor opens inside the selected finding, or above the findings for a rewrite.
2. Edit **Replacement text**. Known literal alternatives are prefilled. For findings without a fixed replacement, the field starts with a **suggested draft** when the rule can produce one, and the change is previewed for you. Otherwise, the editor says that no automatic draft is available, shows the rule guidance, and starts from the original wording. Optional imported AI alternatives are proposals for review. Check facts, technical meaning, official product names, and requirements yourself.
3. Click **Preview change**. Compare **Before** with **After approval**. Empty replacement text explicitly previews removal. Protected names, labels, inline code, and complete skipped blocks must remain unchanged and in order. The protection follows the existing masks; it does not recognize every fact or product name.
4. Click **Approve and apply**. Only the selected occurrence in the review copy changes. Findings refresh, overlapping proposals are invalidated, and Word coordinates are removed. Source or option changes require a new proposal and preview.
5. Use **Undo** in the confirmation message, or Command+Z or Ctrl+Z, to undo approved changes in reverse order. This undo is unavailable if the source differs from the last approved result, including after manual edits. To undo one specific change, even after typing, use Compare mode. Undo does not restore Word coordinates; reopen the original Word document to restore them.
6. Click **Export review copy** for a new Markdown or text file. DOCX and MDX inputs export as Markdown review copies. Plain-text imports export as text. The original file remains unchanged.

**Accept** combines these steps for known literal replacements from rule patterns, such as web site → website or AWS EC2 → Amazon EC2. It uses the same exact-occurrence and protection checks as **Approve and apply**, applies only that occurrence, and shows a confirmation with **Undo**. Accept is not offered for editorial advice, Context pattern candidates, or imported AI suggestions; these always require the preview. If the finding is out of date or the change would alter protected text, nothing is applied and the reason is shown. Compare mode shows how each change was approved: One-click accept, Accept all, or Preview and approve.

## Compare with the original text

Click **Compare**, or press C, to see the review copy against the original text: the document as you opened it, pasted it, or loaded it as the sample. If you typed a document from scratch, the original is the text at its first review. The number on **Compare** is the number of changes.

- Approved changes show the deleted text in red and the inserted text in green. Text that you typed in Edit mode shows in purple with a dashed underline. A passage with both is a combined change.
- Select a change, or press Enter on it, to open its card. For an approved change, the card shows the rule title and ID, whether the guidance comes from Microsoft or your organization, how you approved it, and the rule guidance. For a typed edit, the card says that the edit is not linked to a rule.
- **Undo this change** removes one approved change and keeps every other change, in any order. It is unavailable when you later typed inside the change; the card explains why. When a later approval replaced an earlier one, undoing it brings back the earlier change.
- **Restore original text** replaces a typed edit with the original text.
- Press N for the next change and Shift+N for the previous one, or use the arrows. **Inline** shows each change in place; **Side by side** shows the original and the current text in two columns. With the **Preview** toggle on, Compare shows both as formatted Markdown, side by side, with deletions marked in the original and insertions in the current text; select a highlighted change to open its card. **Changed lines only** collapses unchanged lines. The layout options and Changed lines only are unavailable while Preview is on. On narrow screens, the Preview columns stack.

Compare reads the text itself, so it shows typed edits that the approval history does not record. Findings refresh after each undo or restore. Old #changes addresses open Compare mode.

## Copy, paste, and clear the review copy

These options are in the document header, beside **Review content**: **Copy**, **Paste text** in the **Open** menu, and **Clear document…** in the **More** (⋯) menu.

- **Copy** places the current review copy on the clipboard as text or Markdown. It includes every approved change, so use it to take the finalized content to another editor. Word formatting is not copied; use **Export review copy** or the Word export for a file.
- **Paste text** replaces the review copy with text from the clipboard and reviews it. Pasted content is treated as text; scripts, markup, and embedded instructions are never run or followed.
- **Clear document** empties the review copy and its approved changes so you can start again.

Paste text and Clear document ask for confirmation when the review copy has approved changes or differs from the sample. Export the review copy first if you need it. If the browser blocks clipboard access, the text is selected in Edit mode; press Command+C or Ctrl+C to copy, or Command+V or Ctrl+V to replace it.

### Suggested drafts

When a finding has no fixed replacement, the selected finding shows a **Suggested draft** and the action **Review draft…** instead of **Write a fix…**. Drafts come from the rule itself, offline, without AI:

- **Recommended terms.** Many terminology rules name a preferred term, for example data base → database or Far East → East Asia. The draft uses that term and matches the capitalization of its position. When the rule attaches a condition, such as "if geographically accurate", the note tells you to use the draft only if the condition is true.
- **Mechanical fixes.** For example, sentence case for headings and table headers, the serial comma, possessives, punctuation inside quotation marks, a bold control name, present tense, and parallel verb forms in headings and list items.
- **List and table introductions.** The draft says how the reader uses the information, based on the table column headings. For example, "The following table lists the migration statuses:" becomes "Use the following table to find the action for each migration status:".
- **Missing table values.** The draft offers Not applicable or None. It never guesses a missing value.
- **Context findings.** A redundant procedure introduction or a repeated step is removed with its line. A list item phrased differently from its siblings becomes supporting text under the previous item. A step with actions in two UI locations is split into two steps. The draft can cover the finding's continuation lines; **Before** shows the full passage. Renumber the following steps if your source does not renumber them.

When a rule offers alternatives, choose one above **Replacement text**, or click **Start from the original text**. A draft is a starting point: check facts, product names, and meaning, and edit it if needed. Drafts are never applied automatically, never use one-click **Accept**, and are not included in **Accept all**. About 47 rules ask for editorial judgment, such as "Describe what is not secure.", and have no automatic draft.

**Accept all (N)** above the findings list applies every known literal replacement in the current list at once. N counts the visible findings that Accept would apply; filter chips, search, and Ignore change it, so you can accept a subset such as Microsoft findings only. Click it, or press Shift+A, to open a checklist of every change with its line and rule. Clear any change you don't want, then click **Apply N changes**. Nothing changes until you apply. **N findings not included** lists the findings that need your judgment; select one to close the dialog and open that finding. Editorial advice, Context pattern candidates, AI suggestions, and ignored findings are never included. Each change is checked against the reviewed text for its exact occurrence and protected content; changes that are out of date, touch protected text, or overlap another selected change are skipped and counted in the confirmation. Each applied change appears separately in Compare mode with the approval Accept all. **Undo** in the confirmation, or Command+Z or Ctrl+Z, reverses the whole set while the review copy still matches it; Compare mode undoes one change at a time. Findings on lines with typed changes are not included until you rerun the review; **Accept all** reruns the review first when the text changed. Accept all edits are ordinary approved changes for Word export, so the existing all-or-nothing rule for tracked changes applies.

**Ignore** hides a finding in the current session. **Ignore rule…**, in the finding's **More actions** (⋯) menu, hides every finding for that rule after you confirm; the confirmation shows how many findings it hides. The same menu has **Copy rule ID**. Select the **Ignored** chip to show ignored findings and restore them. Ignore does not change the source, rule results, or the heading count. CSV and JSON reports leave out ignored findings unless you select **Include ignored findings** in the Export view; included ones are marked as ignored. Loading another file or the sample, or reloading the page, clears ignored findings.

Doc Style Lens keeps no review records. Approvals exist only in the current session: loading another file or the sample, pasting, clearing, or reloading the page clears them. Export the review copy first. If the text has changed since you last opened, pasted, exported, or copied it, the browser asks before the page closes or reloads. Some mobile browsers don't show this question. CSV and JSON reports don't count as an export of the text. The Markdown and text exports do not retain Word formatting. Use the separate Word export below for comments and tracked changes.

## Export Word comments and tracked changes

The Export view follows the open file. For a Word file, the Word copy is the main export and the Markdown review copy is below it. For Markdown or pasted text, the review copy is the main export, with **Copy text**, and a line that offers **Open Word file**.

1. Open a DOCX file and run a review.
2. Make changes with **Accept**, **Accept all**, **Edit…**, **Write a fix…**, or **Rewrite selection**, or type in Edit mode. Approved changes and typed edits both become tracked changes. Compare mode shows each one, and you can undo any of them before you export.
3. In the **Export** view, under **Include**, choose **Your changes as tracked changes** and **Open findings as comments**. Ignored findings are not added as comments. Approved changes also receive provenance comments. Enter a reviewer name or keep Doc Style Lens.
4. Under **If Word can't track a change**, choose what happens to a change that Word can't record as a tracked change:
   - **Add it as a comment instead** (recommended) exports the copy and adds a comment on that paragraph that describes the change. The summary lists each change with its line and the reason.
   - **Don't export; let me fix it first** downloads nothing and lists the changes, so you can undo them in Compare mode or choose the other option.
5. Click **Export Word copy**, or press Command+S or Ctrl+S. The browser saves a separate file with a reviewed suffix, and the summary shows the number of approved changes and typed edits tracked, finding comments, and changes added as comments. In Word, inspect the comments and revisions before you accept or reject changes. Existing document revisions remain in their original state.

If the findings are out of date, **Export Word copy** is unavailable until you click **Review content**.

Comments anchor complete body paragraphs, including supported single-paragraph table cells. They quote the finding and retain its rule ID, authority, origin, suggestion, and source reference. Existing comments are excluded from review but retained in Word exports.

Tracked edits support exact plain-text ranges within one paragraph and runs with identical character properties. Run and paragraph formatting remain in the document. Inserted text inherits the target run properties and is inserted literally; new Markdown formatting is not converted to Word formatting. Deleted text remains in native deletion markup. Existing insertions, deletions, styles, numbering, hyperlinks, headers, footers, and unrelated package parts are not rewritten.

Cross-paragraph or multiline rewrites, mixed formatting, overlapping approvals, generated Markdown, fields, hyperlinks, existing revision/comment structures in the target paragraph, and ambiguous mappings do not become tracked edits. Each unsupported change follows the **If Word can't track a change** option: it becomes a comment on its paragraph, or the export stops. A change that has no Word paragraph for a comment always stops the export. Clear the tracked-changes option to export a comment-only copy, or export the Markdown review copy. Unsupported comment anchors are counted and listed; no location is guessed. Headers, footers, notes, nested tables, and multi-paragraph cells are outside the export mapping.

Word export supports standard transitional, unsigned, unrestricted, macro-free DOCX files up to 32 MiB, with at most one million review-copy characters. Encryption, ZIP64, conflicting package metadata, oversized XML, and comments or settings parts in a nonstandard location are unsupported. When a file that can be reviewed can't be exported, the import summary says why. These limits preserve the source rather than stripping protection or guessing at structure.

Microsoft Word desktop acceptance remains untested. The supplied examples passed ZIP/XML checks, comment and revision checks, round-trip imports, and full-page rendering with the bundled document tools. See the validation report for exact evidence.

## Coverage

The **Coverage** view shows what the review checked in your document, what it couldn't check, and what to check yourself.

- **The answer** at the top says how many rules were checked, how many found issues, how many found nothing, and how many weren't checked. Four groups divide the rules, 246 with Microsoft and your team rules, 638 with Google and your team rules, and 873 with both guides:
  - **Found issues**: the rule has findings. High-confidence findings are marked.
  - **Needs your input**: the rule needs your answers about the published page.
  - **Doesn't apply**: the document has no content of that type, such as lists, tables, or images, or the profile, audience, or product-specific terms turn the rule off.
  - **No issues found**: no match in the reviewed text.

  Select a group to filter the rule table. The line below shows whether you used the AI second opinion and links to the AI view.
- **Check these yourself** lists the checks that no pattern can confirm, only when they apply to this document. For example, step checks such as starting context and completion behavior appear only when the document has lists or numbered steps. For each table, answer the three table layout questions (**Yes**, **No**, **Not sure**, and **Short table** for headers on long tables) after you look at the published page. Each answer reruns the review. **Show** opens the passage in the document. Nothing is recorded.
- **Rules** lists every rule with its source (Microsoft or Team), its result, a plain reason, and a link to the guidance. Use the chips and search to find rules. Select a findings count to open those findings in Review. **Export rule status** downloads the table as review-status.csv with the original statuses: Failed, Requires verification, Not evaluated, Not applicable, and Passed.
- **Context checks** shows the result of each context check in plain words, such as **Checked, no issues** or **No numbered steps in this document**.
- **Not reviewed** lists skipped content, such as fenced code, lines with inline code or link targets, parser warnings, and Word import notes. **Show** opens the lines in the document.
- **Limits of this review** explains what the patterns can't do.

A rule that applies to the document and needs your judgment shows **No issues found** with **Also check yourself**, so the page never says that a rule both applies and doesn't apply. Select a rule ID in the table to open the rule in the rule library.

## Rule library

The **Rules** view lists every rule Doc Style Lens can check, with what it asks for, an example, and when it doesn't apply. It works before you review a document. Rules from each style guide stay separate from team conventions and keep their own IDs and evidence.

- **Header.** The number of rules from each source, the result of the last review, and the style guides your reviews check, with a link to Settings. **Download rule catalog** downloads every rule as CSV or JSON, with its style guide, topic, severity, fix type, guidance, examples, exception, reference, evidence, and check limits.
- **Style guides and topics.** Select the style guides to list: the Microsoft Writing Style Guide (235 rules), Team conventions (10 rules), the Google developer documentation style guide (384 word list entries, 243 topic rules, and 11 rules for API files), the OpenAPI Specification (82 rules, used on the API files page), and Topic structure (16 rules, used on the Structure tab). The list starts with your selected guides. Topics, such as Word list, Punctuation, and Lists, tables, and headings, work across guides. A topic comes from the section of the guide that the rule links to. The Word list has an A–Z index.
- **Search and filters.** Search matches the title, ID, guidance, examples, and exception. Filter chips narrow the list by severity, fix type, **In my profile**, and **In this document**. Chips in one group widen the list; chips in different groups narrow it. Press / to search while the Rules view is open. The detail panel shows the selected rule, or the first match when a search or filter hides that rule.
- **Rule detail.** The guidance, a flagged (✗) and a correct (✓) example, when the rule doesn't apply, what the check can miss, matching rules in other guides, the style guide, severity, scope, fix type, and evidence pages, with a **Guidance ↗** link and **Copy rule ID**. After a review, **In this document** shows the number of findings and **Show in Review →** opens them. A team convention shows whether it is on, with a link to Settings.
- **What this check can miss.** Checks match patterns, not meaning. This section says what the check looks for and, for most rules other than the word list, gives examples of problems that it doesn't flag, so you know what to check yourself. The text describes Doc Style Lens, not the style guide.
- **Fix type.** **One-click fix** means Accept applies the suggested wording, **Suggested draft** means the change editor opens with a draft to edit and approve, and **Needs your judgment** means the rule flags the passage and you decide the wording. The fix type comes from the app's own logic: when you first open the view, each rule's flagged example is reviewed in a few common document shapes, such as a heading, a table, or a list. Until this finishes, the chips say **Working out fix types…**.
- **Not in your profile.** A team convention that is turned off in Settings, or a rule from a style guide that isn't selected, is dimmed and marked as not checked.
- **Style guides tab.** Each guide's status, publisher, ID prefix, source, rule count, and rules by topic, and how style guides work together: one base style guide per profile, team conventions on top, and other guides for reference only.
- **Compare guides.** Shows topic by topic where guides agree and differ. It has content when a second style guide has rules.
- **Product names.** The product and service names that the naming conventions check against, with the vendor, the domain, and the convention that checks each name. Today the list has 753 cloud service names from AWS, Azure, Google Cloud, and VMware. It also lists the names that you add under **Your product names** in Settings. Names for other domains can be added later as separate catalogs. Search names or vendors, filter by domain and vendor, and select a rule ID to open the convention.
- **Other checks.** The context checks and the optional AI second opinion, which aren't single rules.

Select a rule ID in a Review finding or in the Coverage rule table to open that rule in the library.

## Privacy

Reviews run in your browser. Doc Style Lens makes no network requests: a Content Security Policy blocks connections, frames, plug-ins, form posts, and images from other sites, in both the standalone file and the online version. Images in a Markdown preview that point to other websites therefore don't load. Remembered settings stay in this browser's local storage and contain no document text.

The 246 Microsoft and team IDs and the 638 Google IDs have scoped checks. Passed means no detected match in assessed content. A clean report does not certify style compliance. The AI panel remains optional. Inspect request text for confidential material before copying it to any approved service. AI suggestions need editorial review. Exports can include source text. The optional local-ai.js utility accepts only text and Markdown. It requires a separately approved running Ollama service. No live AI test was performed.

## Independence and trademarks

Doc Style Lens is an independent tool. It isn't affiliated with, sponsored by, or endorsed by Microsoft, Google, or any other style guide publisher. The Microsoft rules summarize the Microsoft Writing Style Guide in this project's own words and link to the [published guide](https://learn.microsoft.com/style-guide/welcome/), which remains the authoritative source. The app doesn't include a copy of the guide.

The Google rules are modifications based on the [Google developer documentation style guide](https://developers.google.com/style), work created and shared by Google and used according to terms described in the [Creative Commons 4.0 Attribution License](https://creativecommons.org/licenses/by/4.0/). Entries are selected and shortened, and the examples, suggestions, and severities are this project's own.

Microsoft, Azure, and other Microsoft product names are trademarks of the Microsoft group of companies. Google and Google Cloud are trademarks of Google LLC. AWS, VMware, and other product and company names are trademarks of their respective owners. They appear only to identify the guides and the products that the checks recognize.

The same notice appears in the app under **About Doc Style Lens** in Settings, and a short version appears on the **Style guides** tab of the Rules view.

## Developer checks

Use Python 3 and a recent Node.js release for development. Run the following commands from the project root. The browser does not need Node.js.

```sh
python3 verify.py
```

To regenerate release files after source changes:

```sh
cd app
python3 compile.py
cd ..
python3 verify.py
```

Do not regenerate fixture.docx during routine verification. Only fixture.py requires python-docx. Historical migration and startup compatibility scripts are archived and are not part of the build.

The 735 rule cases and 403 regression examples overlap. Browser event simulations run the bundled script in Node.js with controls declared in the HTML. They reject missing controls but do not establish browser compatibility or layout fidelity. SAX and Marked are bundled with their license files. See [Testing](../docs/development/TESTING.md) for acceptance steps and omissions.

## Project layout

This folder is the single active implementation for all future milestones. Earlier snapshots, superseded releases, migration scripts, and original supporting materials are retained in ../archive. Current releases use stable names: docstylelens.html and docstylelens.zip. Releases before the Doc Style Lens name used mswsg-reviewer.html and mswsg-reviewer.zip. Run verification from the project root.
