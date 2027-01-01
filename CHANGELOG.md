# Changelog

Doc Style Lens uses [semantic versioning](https://semver.org/), starting with version 1.0.0. The version is shown at the bottom of the **Help** view.

## 2.4.0 (January 1, 2027)

This version adds quiz questions from the writer's own document. The rules are unchanged.

### Learn from my document

- The **Quiz** view can ask about the writer's own sentences. After a review, **Learn from my document** makes up to ten questions from the open Microsoft and Google findings, one for each rule.
- Each answer shows the fix, the rule, and a link to the finding in **Review**. A writer can leave out a question when the finding isn't right for the text.
- The questions don't change the document and are never saved. Team conventions, context checks, AI suggestions, and API files aren't included.

Real-browser checks ran in headless Chrome 159.0.8154.113 on macOS, opened through the file URL. They answer the questions made from a reviewed document, open a finding in **Review** and return to the question, show the results, and find no document text in the browser's storage. The questions fit a window 390 pixels wide without sideways scrolling. Not tested: Safari, Firefox, and screen readers.

## 2.3.1 (December 31, 2026)

This version fixes one Google check.

- The Google check for numbers from 10 (GDSG-RULE-0367) no longer flags a spelled-out number directly before a numeral, as in "fifteen 100-page files". The guide recommends this wording.

## 2.3.0 (December 31, 2026)

This version adds an Advanced level to the quiz. The rules are unchanged.

### Advanced quiz questions

- The **Quiz** view has a second level. **Advanced** adds 120 questions, 30 for each topic, about exceptions, rules that seem to conflict, and decisions that need judgment.
- Each level counts its own correct answers. **Practice my mistakes** has the missed questions of both levels. Earlier progress is kept.

Real-browser checks ran in headless Chrome 159.0.8154.113 on macOS, opened through the file URL. They change the level with the mouse and the keyboard, find it unchanged after a reload, and show all 240 questions in a window 390 pixels wide without sideways scrolling. Not tested: Safari, Firefox, and screen readers.

## 2.2.0 (December 31, 2026)

This version adds a quiz for technical writers. The rules are unchanged.

### Check your knowledge

- The new **Quiz** view has 120 beginner questions, 30 each about general practices, the Microsoft guide, the Google guide, and the OpenAPI Specification.
- A quick check asks ten questions. After each answer, you see the reason, the rule, and the published guidance.
- **Practice my mistakes** repeats the questions that you missed until you answer them correctly.
- Progress stays in the browser, contains no document text, and follows **Remember settings on this device**. **Reset progress** deletes it.
- The questions don't include team conventions.
- On a phone, the menu now has two rows, so that its ten labels don't touch. In a very short window, only the open view has a label.

Real-browser checks ran in headless Chrome 159.0.8154.113 on macOS, opened through the file URL. They answer questions with the mouse and the keyboard, and show every question in a window 390 pixels wide without sideways scrolling. The menu labels are also separate at 320, 390, and 480 pixels. Not tested: Safari, Firefox, and screen readers.

### Other changes

- The Apple style guide is no longer listed as planned in **Settings** and **Rules**. It had no rules, so findings are unchanged. The JSON rule catalog no longer lists it.

Headless Chrome 159.0.8154.113 on macOS, opened through the file URL, shows **Microsoft** and **Google** in **Settings**, and five sources in **Rules**, with no planned entry.

## 2.1.1 (December 30, 2026)

This version fixes problems found in a review of the whole project. The rules are unchanged.

- With Doc Style Lens open in two tabs, a team profile saved in one tab is no longer lost when the other tab saves a setting.
- Nested lists imported from Word are now indented to match their parent item. Before, correct nested lists got a Markdown indentation finding (MSWSG-RULE-0033).
- CSV and JSON reports, and the command-line report, now quote only the part around the finding when a line is longer than 1,000 characters. Before, a report for a large API file on one line could fail.
- The message after **Ignore** now says that reports leave the finding out, unless you include ignored findings.
- In the online version, opening another page of the site, such as a license file, no longer replaces the app's offline page.
- Word files that give the full address of their comments or settings part can now be exported.
- When a Word file can be reviewed but not exported, such as a digitally signed file, the import summary now says so at once.
- A damaged Word file, or a `--layout` file that isn't valid JSON, now gets a clear message.
- Word export is faster for long documents. A test file with 16,000 findings took 0.2 seconds instead of 5.
- The hidden choice of documentation type is removed. JSON reports from the page no longer have `documentType`, which always said "User Documentation". The command-line option `--api` still works.

Real-browser checks ran in headless Chrome 159.0.8154.113 on macOS, opened through the file URL, and from a local web server for the online version. They cover two tabs, the offline page, the import messages for signed and damaged Word files, and both reports for a one-line API file with 4,010 findings. For six test files, the exported Word copies were identical to those from version 2.1.0. Not tested: Safari, Firefox, and files made in Microsoft Word.

## 2.1.0 (December 30, 2026)

Doc Style Lens now shows which sections a topic has and which ones it may need. Findings in documents are unchanged.

### Topic structure

- The **Review** page has a **Structure** tab. Confirm the type of the topic (how-to, concept, reference, troubleshooting, quickstart, or tutorial) to see which sections it has and which ones it may need.
- **Add section** puts a section in the right place with a placeholder. Items can also be dismissed, restored, and undone. For a Word file, the text can be copied.
- 16 new rules, STR-RULE-0001 to 0016, have their own source in the rule library, which now lists 982 rules. They follow the public templates of Microsoft Learn, or common practice there, and aren't part of the Microsoft Writing Style Guide.
- CSV and JSON reports include the structure items after a type is confirmed. The command line has a new `--structure` option.
- Findings, the number of findings, and **Accept all** are unchanged.
- The checks show whether sections exist, not whether their content is right. A document with several titles isn't checked.

### Other changes

- Opening a rule from a source that isn't selected, such as an OpenAPI rule, now shows that rule the first time that the **Rules** view opens. Before, the view could show another rule.
- In a narrow window, the tab for the findings list is named **Results**.

structure-test.cjs, structure-ui-test.cjs, and a browser-test.cjs scenario cover these changes. Reports for 40 documents, each with two guide settings, were identical to version 2.0.0. The type suggestion matched Microsoft's label on about 9 in 10 of 175 Microsoft Learn pages; it was tuned on the same pages, and none were reference topics. Observed in headless Chrome 159.0.8154.113 on macOS, opened through the file URL: the Structure tab at 1,440 by 900 pixels in the light and dark themes, and at 390 by 800 pixels in the dark theme. Not tested: Safari, Firefox, and screen readers. How often the checks miss a real gap hasn't been measured, and a person hasn't reviewed the new rules yet.

## 2.0.0 (December 29, 2026)

Doc Style Lens now checks OpenAPI files as well as documents. Reviews of documents are unchanged.

### API files

- The new **API files** page reviews OpenAPI files (.yaml, .yml, or .json), versions 2.0, 3.0, 3.1, and 3.2. It lists every component with its number of findings, shows the file with the findings marked, and has its own document, undo steps, and exports. A file that's opened on the Review page moves there.
- 71 checks use the rules of the version that the file names. 55 cover the specification: unknown and missing fields, types, allowed values, references, paths and parameters, responses, schemas, examples, security, tags, links, and more. 16 cover the documentation, such as missing descriptions, summaries, examples, and error responses.
- 11 more checks give advice about style. They find descriptions that only repeat a name, summaries without a verb, with mixed verb forms, with a period, in title case, or longer than 80 characters, and names of paths, parameters, properties, schemas, and operation IDs that don't follow the main style of the file. The page marks them as advice, not requirements.
- With the **Google** guide, 11 rules for API reference text also run, such as *Creates*, not *Create*, a capital letter and a period in descriptions, both values of a true or false field, and the default value. Problems that are common in a whole file are one finding with a count.
- Five of these 22 checks offer a one-click fix. None of them changes a name.
- **Checks** lists every check with its result and counts the objects that were checked.
- **Check the writing** also reviews titles, summaries, and descriptions with your style guides and team conventions. Names, values, examples, and code are left alone.
- When a field is missing, the finding names the field and the object, and shows the lines to add with their line numbers, in the YAML or JSON style of the file. **Add** puts them in the file and selects the placeholder. A placeholder that's left in the file still counts as missing.
- **Edit here** opens the editor at the place where text is missing or a value is wrong. Accepted changes are refused if they would break the file.
- An [OpenAPI rule book](docs/development/openapi/README.md) brings together 38 objects, 262 fields, and 379 statements from the four versions, and says which check covers each statement.
- The tour of the **Rules** view moves its highlight in the same step as the page when the filters finish loading.
- The command line runs the OpenAPI checks on API files by default. `--guides` changes that.
- The rule library lists 966 rules from four sources, and `--guides` also accepts `openapi`.
- The checks don't open other files that the API file refers to, and they cover the common keywords of JSON Schema, not all of its rules. Context checks and AI suggestions aren't available for API files.

openapi-test.cjs, openapi-check-test.cjs, api-style-test.cjs, openapi-add-test.cjs, and a browser-test.cjs scenario cover these changes. The YAML reader gave the same result as Ruby's YAML parser on nine published API files. The checks were compared with the official JSON schemas on 7,541 altered files, and the example check with an independent validator on GitHub's API file. Observed in headless Chrome 159.0.8154.113 on macOS, opened through the file URL: the API files page at 1,440 by 900 pixels in the light and dark themes, at 1,000 by 800 pixels in the dark theme, and at 390 by 844 pixels in the light theme. Also observed, with Google selected: the style findings and the **Checks** tab at 1,440 by 900 pixels, a Google finding in the dark theme, and the list of findings at 390 by 844 pixels. Findings about missing fields, with the lines to add, were observed at 1,440 by 900 pixels in the light and dark themes and at 390 by 844 pixels. 4,143 additions to 271 files, most of them made by removing fields, kept the file valid and every other value unchanged. The style checks were tried on six published API files, and patterns that flagged correct text were changed. A person hasn't reviewed the new rules yet.

## 1.2.0 (December 28, 2026)

The **Google** guide now checks much more than its word list, and reviews can check your organization's own product names.

### Your product names

- **Cloud provider** is now **Product-specific terms**, and it covers your own products. **All products** checks your product names and the names of cloud services. **Your products only** leaves out the cloud names. You can still choose AWS, Azure, Google Cloud, or VMware.
- **Your product names** in **Settings** lists each correct name and the forms to avoid, such as an old name. Every review finds those forms and any other capitalization of the name, and offers the correct name as a one-click fix (ORG-011), with any style guide. Code, bold text, web addresses, and text about earlier versions are left alone.
- Names are saved with the team profile, or kept for the session only. Paste a list to add several. Earlier profiles work without changes, but versions earlier than 1.2.0 can't open a profile that contains product names.
- On the command line, `--organization` uses the product names in the profile, and `--provider=Organization` leaves out the cloud names.

### Google topic rules

- **Google** checks 243 rules from the topics of the Google developer documentation style guide, in addition to 384 word list entries. They cover headings, lists, procedures, tables, links, images, dates and times, numbers, units, punctuation, hyphens, capitalization, inclusive language, grammar, and examples.
- 114 of the new rules offer a one-click fix, such as *10x faster* to *10 times faster*. The other 129 give advice and never replace text by themselves. A fix that would change code, bold text, or a link target isn't offered.
- Each rule in the rule library has an example, its exceptions, a link to the guide, and what its check can miss. **Compare guides** shows the new rules beside the matching Microsoft rules.
- Rules that apply only to Markdown, such as the markup for italic, are left out for Word and text files, and **Coverage** says so.
- A file name such as `config.yaml` is no longer read as words, so *config* isn't flagged in it.
- The tour of the **Rules** view keeps its highlight around the search box when the filters finish loading.
- When a change replaces a dash, the finding names it, as in *Replace the hyphen after Region with a colon*.
- The rule library lists 873 rules from three sources.
- The [catalog of the Google guide](docs/development/google-style/README.md) gives a status for each of its 905 topic rules. The app checks 351 of them, some through another check. For each of the other 554, the catalog gives the reason. Most of them need a person's judgment, or are about code samples or site design.

If you don't select **Google** or add product names, your findings are unchanged. The 235 Microsoft rules, the 10 team conventions, and the starting settings are the same as in 1.1.1.

google-test.cjs reviews an example, a corrected example, and exceptions for the topic rules, and rule-limits-test.cjs confirms the stated limits. The checks were also tried on 23 public documents with about 58,000 words, and patterns that flagged correct text were changed. An AI assistant judged those results from samples. A person hasn't reviewed the rules yet. Observed in headless Chrome 159 on macOS, opened through the file URL at 1,440 by 900 pixels: a review with the Google guide, the **Review settings** panel, **Coverage**, and the rule library. Also observed: adding two product names, their findings in a Microsoft review, and the settings at 420 pixels wide and in the dark theme.

## 1.1.1 (December 28, 2026)

The settings for a review are easier to understand. The rules are unchanged.

### Easier review settings

- **Review settings** says that the starting settings suit most documents, and explains each choice next to it.
- The button in the top bar names the style guide, and then only the settings that you changed. It no longer cuts off a long list.
- **Done** closes the panel. If you change a setting after a review, the button is **Re-run review** instead. **Reset** returns to the starting settings and keeps protected names and team conventions.
- **Type of documentation** is hidden, because both types use the same checks. It returns when API Documentation has checks of its own. The command line still accepts `--api`.
- Planned style guides are listed only in **Settings**, not in the panel.
- **All** is now **All providers** under **Cloud provider**. The other settings, the starting values, and the checks are unchanged.

topbar-ui-test.cjs, google-ui-test.cjs, and a browser-test.cjs scenario cover these changes. Observed in headless Chrome 159.0.8154.113 on macOS, opened through the file URL: the panel at 1,440 by 900 pixels in the light and dark themes, at 1,100 by 600 pixels in the dark theme, and at 390 by 844 pixels in the light theme. The text of choices that you can select has a contrast of at least 4.5:1 in both themes.

## 1.1.0 (December 26, 2026)

### Type of documentation and style guides

- **Type of documentation** and **Style guides** replace **Review type** in the top bar and in **Settings**. Choose **User Documentation** or **API Documentation**, and then select **Microsoft**, **Google**, or both. **Apple** and **OpenAPI** are listed as planned. API Documentation doesn't have checks of its own yet, so it uses the same rules as User Documentation.
- When you select both guides, a finding that they share is shown once and names each source. When they disagree, as with *filename* and *file name*, **If guides disagree, follow** decides which one wins, and the other guide's conflicting finding is left out.
- Team conventions apply on top of every guide and win over it. **Turn all off** replaces the former Microsoft only review type. A saved Microsoft only choice isn't kept: the app starts with Microsoft and your team conventions.
- **Google** checks 384 entries from the word list of the Google developer documentation style guide, such as *click on*, *e.g.*, and *file name*. Google's other topics, such as headings, dates, numbers, and links, aren't checked yet, and Coverage says so.
- 219 entries offer a one-click fix. The other 165 need your judgment and never replace text by themselves.
- The audience, context checks, and AI suggestions use Microsoft rules, so they need the Microsoft guide. The 245 Microsoft and team rules are unchanged, and the starting settings give the same findings as before.
- The rule library lists 629 rules from three sources and starts with the rules of your selected guides. **Compare guides** shows where Microsoft and Google agree and differ. The catalog downloads have a license column.
- The command line accepts `--guides=microsoft,google`, `--first=google`, and `--api`. `--microsoft` still runs Microsoft rules without team conventions.
- A [catalog of the whole Google guide](docs/development/google-style/README.md), 905 topic rules and 600 word list entries, is the source for the checks.
- The Google text is used under the Creative Commons Attribution 4.0 License. The credit is in **Settings**, the rule library, and the user guide.

google-test.cjs, google-ui-test.cjs, and a browser-test.cjs scenario cover the selection and the Google checks. Observed in headless Chrome 159.0.8154.113 on macOS, opened through the file URL, at 1,440 by 900 pixels in the light theme: Review with the settings panel open, Settings, and the Style guides tab. Settings was also observed at 390 by 844 pixels in the dark theme.

## 1.0.1 (December 25, 2026)

A security update. The rules are unchanged.

### Security

- The Content Security Policy now allows only the page's own script, identified by its SHA-256 hash, instead of any inline script. Markup that reaches the page can no longer run an event handler.
- The HTML escaping helper also escapes apostrophes, and team convention group names are escaped like all other text.
- A pipe after a backslash in a Word table cell no longer starts a new column in the imported Markdown.
- CodeQL now scans the sources once, using an advanced setup that skips the built pages, the bundled parsers, and the test files.
- Dependabot checks the GitHub Actions used by the workflows every week and opens a pull request when an update is available.

## 1.0.0 (December 25, 2026)

The first stable release. Doc Style Lens reviews Word, Markdown, MDX, and text documents against 245 rules, 235 from the Microsoft Writing Style Guide and 10 team conventions, offline in the browser or from the command line.

### Highlights

- **Review:** Findings are underlined in the document by severity and listed with their rule ID, explanation, and guidance link. Context checks look across passages, and 753 cloud product names are recognized and protected.
- **Fix:** Accept a known replacement in one click, edit a suggested draft, or use **Accept all** after a checklist. **Compare** shows every change against the original text and undoes any one of them.
- **Export:** A Word copy with tracked changes and comments, the revised Markdown or text, and CSV and JSON reports.
- **Create:** Write a draft in Markdown and rich text side by side, and send it to Review.
- **Customize:** Choose the review type, audience, and cloud provider; save and share team profiles; and protect product names and labels.
- **Learn:** A searchable built-in guide, an eight-step tour, a tour for each view, and a rule library.
- **Private by design:** Documents never leave the computer. A Content Security Policy blocks network requests, and optional AI help works only through copy and paste.
- **Install and work offline:** Use the online version, install it as an app, or download one self-contained HTML file.

### Changes in this release

- A new logo: an aperture of six colored blades around a lens. It replaces the magnifier in the navigation rail, the browser tab icon, the installed app icons, and the README. In the app, the mark and the name form one lockup in the same proportions as the social preview, on the same centre line, and the name runs through the blade colors, lightened to keep at least 4.98:1 contrast on the top bar in both themes. On narrow screens, the mark appears beside the name. The top bar's color now continues across the top of the navigation rail, so in the dark theme the logo and the name share one background. `app/brand/make_logo.py` draws the logo and renders the PNG icons, and `app/compile.py` copies them into the online version. The script also renders `app/brand/social-preview.png`, the image GitHub shows when the repository link is shared. Usage and colors are described in [app/brand/README.md](app/brand/README.md).
- The version, 1.0.0, is shown at the bottom of the **Help** view. It's set once in `app/compile.py`, and help-tour-ui-test.cjs checks that the page shows it.
- The project is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). The bundled Marked and sax libraries keep their own licenses.
- The README is rewritten for users and contributors, with screenshots, and [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), a [code of conduct](CODE_OF_CONDUCT.md), issue templates, and a pull request template are added.
- Development documents moved into `docs/`: build, testing, architecture, and publishing guides to `docs/development/`; design mockups to `docs/design/`; and the phase roadmap and earlier validation records to `docs/history/`. Links that pointed into the local-only archive are now plain text, so they don't break on GitHub.

## Development history before 1.0.0

These entries record the changes made during development, newest first. Paths and names in them describe the project as it was at the time.

### Remove the Help card page numbers and narrow the Check these yourself panels

The **Browse by task** cards on Help home no longer show "Page 1" to "Page 8". Each card shows only the page title and its lead. In Coverage, the panels under **Check these yourself** stop at 56rem. Before, on a wide screen, each panel spanned the view, with a wide gap between the text and the location or answer buttons. Narrow screens are unchanged.

No test checks for the absence of the page numbers or for the panel width. Observed in headless Chrome 159 at 1440 by 900 and 2400 by 1200 pixels in the dark theme, with the sample document in Coverage. The light theme and the Help home page weren't checked by eye.

### Show the Create draft actions as icons

**New draft**, **Open Markdown…**, **Copy Markdown**, and **Export Markdown** in Create are now icons, like the Review document header: a new page, a folder, copy, and download. Each icon has an accessible name and a tooltip, and the Export Markdown tooltip lists Command+S or Ctrl+S. **Review draft**, the main action, keeps its label, after a separator. When the draft is empty and **Review draft** is unavailable, its tooltip says "Write or open a draft to review it". At 390 pixels wide, the actions fit on one row instead of three. The Create tour and guide page say to point to an icon to see its name.

compose-ui-test.cjs checks the action order, that the four icons have names and tooltips and no visible word label, and the **Review draft** tooltip for an empty and a written draft. Observed in HeadlessChrome 159 through Playwright, from a local server, at 1440 by 900 pixels in the light and dark themes and at 390 by 844 pixels.

### Show the Create formatting controls as icons

The Create formatting toolbar now uses icons instead of word labels, the same icons and size as the Review editor's toolbar: bold, italic, inline code, code block, bulleted list, numbered list, block quote, link, table, undo, and redo. Separators group them as in Review. Each icon has an accessible name and a tooltip, and the bold, italic, undo, and redo tooltips list their shortcuts. The **Style** list is unchanged. Each button is 32 by 32 pixels. At 390 pixels wide, the toolbar fits on two rows without sideways scrolling. The Create guide page describes the icons.

compose-ui-test.cjs checks the order of the buttons, that each has an accessible name and a tooltip, and that none has a visible word label. Observed in HeadlessChrome 159 through Playwright, from a local server, at 1440 by 900 pixels in the light and dark themes and at 390 by 844 pixels.

### Fix eight issues from the design evaluation

- **Sample name.** The document label under the editor keeps **Sample document** after approved changes and edits, as long as one of the sample's lines of 20 or more characters remains. Before, any change made it **Pasted text**. Replacing every line, or clearing the document, still ends the sample.
- **Checks that need your judgment.** When a review has checks that depend on the writer's judgment, such as table layout, a **Check N yourself** link appears beside **What was checked** in the findings list. It opens Coverage, scrolls to **Check these yourself**, and moves focus to its heading. Before, these checks were visible only in Coverage or after every finding was handled.
- **Terms.** The Software documentation or Microsoft only choice is now called **Review type**, and its Settings card is called **Review settings**, as in the top bar, so "profile" means only a team profile. The Compare change card says **Team**, not **Organization**, for a team convention, and Coverage reasons say "team profile". The CLI, its options, and the JSON and CSV fields are unchanged.
- **Narrow windows.** The findings pane takes 36% of the window, from 360 to 490 pixels, so at 1024 pixels the document is about 120 pixels wider. The layout is unchanged from about 1360 pixels up. In a narrow pane, the progress counts wrap instead of being cut off, and the shortcut bar hides the ignore hint, which is still listed under **All shortcuts**.
- **Accessibility.** Filter chips, **Ln** buttons, rule ID buttons, **Exceptions**, and the findings-header links are at least 24 pixels high (WCAG 2.2 target size). Coverage announces one sentence, such as "245 rules checked. 2 findings. 3 rules need your input.", in place of the whole summary card. The **Compare** button's accessible name is "Compare, 15 changes", not "Compare15".
- **Coverage counts.** The **Check these yourself** badge names its unit, such as "4 checks for this document". The **Needs your input** card, which counts rules, now says "Rules that use your answers in Check these yourself". Before, "3" and "4" appeared side by side with no unit.
- **Profile buttons.** In the Settings bar, **Export** and **Import** are now **Export profile** and **Import profile**, so they aren't confused with the Export view.
- **Rule details.** The Rules detail panel is no longer a live region. Screen readers hear one sentence, such as "Showing Heading capitalization, MSWSG-RULE-0005.", when the shown rule changes, and nothing when a search keeps the same rule.

start-ui-test.cjs checks the sample label after an edit, after replacing every line, and after emptying the document, and checks the judgment link. bulk-ui-test.cjs checks the label and the link after Accept all. ui-test.js checks the Coverage announcement and the count wording. rules-ui-test.cjs checks the rule announcement, that the panel isn't a live region, and that a search that keeps the rule announces nothing. profiles-ui-test.cjs checks the profile button names. Observed in HeadlessChrome 159 through Playwright, from a local server at 127.0.0.1, at 1024 by 768 and 1440 by 900 pixels: the label after Accept all, the link's scroll and focus, the Compare name, 24-pixel targets, and the wrapped progress counts, and the Settings bar at 1440 and 390 pixels with the longer button names, which wrap at 390 pixels without sideways scrolling.

### Move each view's Tour button to the bottom, as in Review

Every view now has one **Tour** button, at the bottom right, that looks the same as the one in the Review shortcut bar: the same icon, label, size, and color. On Create, Export, AI, Coverage, Rules, and Settings, it replaces both the **Tour** button under the view's title and the **View tours** footer list. The button opens the tour picker with the open view's tour chosen, as before. The picker now lines up with the right edge of its button. **View tours** on the Help home page still starts a tour in one click. The Get started page describes the new place.

help-tour-ui-test.cjs checks that each of the six views ends with a footer that holds only its **Tour** button, has no other tour button or list, and that all seven **Tour** buttons have the same markup. browser-test.cjs opens the picker from the bottom of every view, checks its alignment, starts the Rules tour and the main tour from the Coverage picker, and compares the Coverage and Review **Tour** buttons.

### Choose any tour from each view's Tour button

**Tour this view** under each view's title is now a **Tour** button, like the one in the Review shortcut bar. Each one opens a tour picker that lists every tour, Review first, with the open view's tour already chosen. Click **Start tour** to take it, or choose another tour first. Cancel, Esc, the same button, or a click elsewhere closes the picker without starting a tour, and focus returns to the **Tour** button. The picker opens below its button, or above it when there isn't room, as in the Review shortcut bar, and follows the button when the window changes size or scrolls. When a tour ends, focus returns to the **Tour** button that opened the picker. The **View tours** footers and the list on Help home still start a tour in one click. The Get started page describes the picker.

help-tour-ui-test.cjs checks the picker markup and order, the preselected tour, starting the chosen or another tour, closing without starting one, no picker during a tour, and unknown views. browser-test.cjs opens the picker from every view at 1440 and 390 pixels wide, starts the Settings tour from Review's picker, and checks placement, focus, Esc, and Cancel.

### Add a View tours footer to each view

Create, Export, AI, Coverage, Rules, and Settings end with a **View tours** footer that lists the tour for each of those views. The open view's tour is marked. A tour started from the footer opens its view and, when it ends, returns to the view where it started, with focus on the footer button. **Tour this view** under each view's title is unchanged. Review and Help have no footer: Review fills the window, and Help home already lists the view tours. The Get started page mentions the footer.

Review's tour is the eight-step main tour. **Review** is now the first button in every **View tours** list, in the footers and on Help home, and the shortcut bar at the bottom of the Review findings list has a **Tour** button (accessible name "Tour this view"). Either one starts the main tour, which still counts as taking the tour and keeps **Open Help** on its last step. When a tour started from another view ends, focus returns to the button that started it. To keep **Tour** and **All shortcuts** on one row, the shortcut bar's gap is 2 pixels smaller, and in a findings pane narrower than about 480 pixels the undo hint is hidden; it's still listed under **All shortcuts**.

help-tour-ui-test.cjs checks that each of the six views ends with the footer, that the footer lists every view tour, and that only the open view's tour is marked. browser-test.cjs starts the Rules tour from the Coverage footer, checks the return and focus, and checks that every footer wraps without sideways scrolling at 390 pixels.

### Add a tour for each view

Each view other than Review and Help has a short tour of its own: Create (4 steps), Export (3), AI (5), Coverage (4), Rules (5), and Settings (4). Start one with **Tour this view** under the view's title, or under **View tours** on the Help home page. Review keeps the eight-step main tour.

View tours use the same dialog, highlight, and keys as the main tour, and the step count names the view, such as "Create · Step 1 of 4". When a tour ends, the view is shown again with focus on the button that started it, or Help home if the tour started there. View tours never change the document. The AI and Coverage tours explain the last review: for an empty document they use the sample and clear it at the end, and for a document that hasn't been reviewed they show one step that asks for a review. View tours aren't recorded as taking the main tour.

The Get started page describes view tours. help-tour-ui-test.cjs checks that every view except Review and Help has a tour and both buttons, that every step names controls that exist, and the sample, unreviewed, unknown-name, and overlapping-tour cases. browser-test.cjs walks every step of every view tour at 1440 by 900 pixels, and the Settings and Create tours at 390 by 844, checking that the highlight surrounds the step's controls and that the card stays inside the window without covering them.

### Add Help for this view to the top bar

The top bar has a **Help for this view** link (**?**) beside the theme button. It opens the guide topic for the open view: Review a document, Create documentation, Save and export, Ask AI for a second opinion, See what was checked, Browse the rule library, or Customize reviews. Its accessible name includes the topic, such as "Help for this view: See what was checked". It is hidden in the Help view. The Get started page describes it. help-tour-ui-test.cjs checks that every view except Help links to an existing guide page or topic, and browser-test.cjs checks the link from Coverage and its fit in the top bar at 390 pixels.

### Redesign the Help view with a home page, search, and Show me

**Help** now opens on a home page with a search box, a task card for each guide page, and popular topics. Search runs in the page over the embedded guide text and never sends anything. It matches topic titles and text, requires every word, ranks title and whole-word matches first, and marks the matched words in a short snippet. Enter opens the first result. Markup typed in the search box is shown as text.

Each guide page opens with a breadcrumb, its title, and a one-sentence lead that also describes the page on its task card. The contents list shows only the pages and a link back to Help home. **On this page** lists the page's topics beside the article on wide screens, above it on narrower screens, and marks the topic being read as you scroll. The pager labels its links **Previous** and **Next**. The page title is now the view's h1, and topics are h2.

The guide Markdown adds three conventions, rendered by help-ui.js: `> [!NOTE]`, `> [!TIP]`, and `> [!IMPORTANT]` start a callout; `++Ctrl+S++` draws keys as keycaps; and `[Show me](#show/<control>)` adds a **Show me** button. **Show me** opens the Review view and highlights one control (Review settings, Open, Review content, Export, the Review, Edit, and Compare switch, or Preview) with the tour's highlight and a one-step card. **Back to Help** or Esc returns to the same place in Help with focus on the button. Show me changes nothing, never loads the sample, and isn't recorded as taking the tour. An unknown control name or callout type is shown as text.

The guide pages gained leads, eight callouts, keycaps for every shortcut, and six **Show me** buttons. **Take the tour** is on the Help home page, and the Get started page links to it. Every page still passes this app's own review and the style-guide scan with no findings. Rules, findings, severity, evidence, profiles, the CLI, and exports are unchanged.

### Add a Help view and an on-screen tour

The navigation rail has a **Help** view with the user guide. The guide has eight pages: Get started, Review a document, Fix findings, Create documentation, Save and export, Advanced checks and rules, Customize reviews, and Reference. It's part of the page, so it works offline in the standalone file, the ZIP, and the installed app. Each page and topic has its own address, such as #help/fix-findings/accept-a-suggestion. The guide source is one Markdown file per page in app/guide/, embedded by compile.py. Every page passes this app's own review with the default software profile. The pages were also reviewed against the Microsoft Writing Style Guide checklist and the team conventions.

An eight-step tour points out the main parts of the Review view: the navigation rail, the document actions, review settings and the Private badge, the underlined findings, the finding actions, the Review, Edit, and Compare switch with Preview, and Export. The start panel of an empty document offers the tour once, with **Take the tour** and **Not now**. The tour never starts by itself. **Take the tour** in Help and in the keyboard shortcuts list replays it. The tour is a modal dialog: page shortcuts and controls wait until it closes. Esc closes it, and the Left Arrow and Right Arrow keys move between steps. Step changes are announced to screen readers, and the highlight moves without animation when reduced motion is on.

For an empty document, the tour loads the sample so that it can point at real findings, and clears the sample when it ends. A document with content is never replaced; the tour restores its view, mode, Preview, pane, and selected finding. Whether the tour was seen is remembered with the other settings when **Remember settings on this device** is on, as the optional tourSeen value; otherwise it lasts for the page session. The guide renders its Markdown with the bundled parser: raw HTML appears as code, and only in-app and HTTPS links are live.

Rules, findings, severity, evidence, profiles, the CLI, and exports are unchanged. help-tour-ui-test.cjs covers the guide, its links and safety, and the tour, and browser-test.cjs checks the highlight placement, the modal page, the keyboard, and the narrow layout in Chrome.

### Keep MDX file names and start from a blank draft

In the **Create** view, **Export Markdown** keeps the name of an opened .md, .markdown, or .mdx file. Before, an MDX file was exported with the .md extension. Text files and new drafts are still exported as .md.

A draft that has only blank lines, or that starts with blank lines, no longer shows "Nothing to preview. Enter text or open a file." in the rich text editor, where it could become part of the document. The blank lines stay in the Markdown.

### Edit relative links and web addresses in rich text

In the **Create** view, paragraphs, lists, and tables that contain relative links, section links, bare web or email addresses, or addresses in angle brackets can now be edited in rich text. Before, the whole block could be edited only in Markdown. A relative link keeps its address, stays inert, and shows the address in a tooltip. A bare address stays bare, and editing its text changes where it goes. Text typed at the end of other links goes after the link.

Browsers insert nonbreaking spaces while you type in rich text, which could hide a phrase from the review. Between words, they are now written as ordinary spaces, unless the paragraph already contained nonbreaking spaces. To add a nonbreaking space, use the Markdown editor.

Links with other schemes, such as javascript: or file:, addresses that start with two slashes, addresses that contain character entities, reference-style links, and relative links with a title are still edited in Markdown. The preview's link restrictions are unchanged.

### Type faster in long rich text drafts

In the **Create** view, typing in rich text no longer replaces the whole Markdown text on every key when a draft is 20,000 characters or longer. The Markdown editor catches up when typing pauses, usually after 0.3 seconds, and waits up to 3 seconds in a browser that is slow to display the new text. Undo, copy, export, **Review draft**, and the unexported-change warning always use the newest text. Shorter drafts still update immediately.

### Create documentation in Markdown or rich text

The **Create** view provides a separate documentation draft with linked Markdown and rich text editors. Markdown updates the rich text view after a short pause; rich text edits update Markdown immediately. Formatting controls, draft undo and redo, Markdown import, copy, export, and an explicit **Review draft** action are available. Narrow screens use editor tabs.

Unchanged Markdown blocks retain their exact source. Rich text edits can normalize the edited block. Source-only constructs remain editable in Markdown, and clipboard HTML is never inserted into the rich editor. Drafts remain in the page session and are covered by the unexported-change warning. Review corrections, profiles, rule data, the CLI, and existing reports are unchanged. The portable HTML remains self-contained.

Rich text edits add a backslash only where Markdown would otherwise read a character as formatting, so text such as multi-cloud stays searchable and reviewable. Spaces at the ends of bold, italic, or strikethrough text stay outside the markers. Undo and redo place the cursor where the text changed and keep the selection when only formatting changed. Code blocks inside list items stay code blocks.

compose-test.cjs adds conversion and preservation checks, and compose-ui-test.cjs adds draft lifecycle simulations. browser-test.cjs adds real-browser creation, synchronization, rich formatting, undo and redo, source preservation, paste safety, responsive layout, export, and Review handoff scenarios.

### Write Markdown with a live preview

Edit mode is now a Markdown editor with a live formatted preview.

- **Two panes:** with **Preview** on, the Markdown is on the left and the preview is on the right. Drag the divider or use the arrow keys to resize the panes. On narrow screens, **Write** and **Preview** tabs replace the panes; before, the preview appeared below the editor. The cursor, the selection, and the place in the text stay the same when the layout changes.
- **Start panel:** **Write with live preview** opens the editor with both panes.
- **Formatting toolbar:** heading level, bold, italic, inline code, code block, bulleted, numbered, and task lists, block quote, link, and table. Command+B or Ctrl+B and Command+I or Ctrl+I work in the text box. A button removes formatting that is already there. Toolbar changes are typed edits, so Compare shows them, and they aren't recorded as approved corrections.
- **Sync scrolling:** an optional setting that scrolls both panes together. It's off by default.
- **Remembered layout:** **Remember settings on this device** now also keeps the pane sizes and the **Sync scrolling** choice.
- **Preview fixes:** task list check boxes now have names for screen readers, and Markdown that the parser can't handle appears as plain text instead of causing an error.

The rules, findings, profiles, reports, Word export, and command-line tool are unchanged. markdown-edit-test.cjs and markdown-edit-ui-test.cjs are new and run with python3 verify.py. browser-test.cjs has 9 new scenarios.

### Sensitive items are masked by default in AI requests

IP addresses, host names, keys, secret values, and IDs that Doc Style Lens finds are now sent as placeholders, such as IP-1, unless the writer chooses otherwise. Before, the writer had to select **Mask**. **Send as written** sends one item unmasked, and **Send all as written** sends them all. Opening another document masks everything again. Suggestions still come back with the original text. The check can't find every sensitive fact, so read each request before you copy it.

### Faster long reviews and three small improvements

- **Long documents:** a review of a 5,000-line document with many findings took 3 to 5 seconds, and each accepted change took about 6 seconds. Both now take about a second or less, and CSV and JSON exports are faster too. In documents over 100,000 characters, **Review content** shows "Reviewing…" while the review runs.
- **Accept all:** the dialog now lists the findings that aren't included, collapsed. Select one to close the dialog without applying anything and open the finding.
- **Rules:** the detail panel could show a rule that wasn't in the search results. It now shows the first match when a search or filter hides the selected rule.
- **Columns in reports:** the documentation and the Export view now say how columns are counted. The numbers haven't changed.

### Fix: Coverage questions are a list for screen readers

In Coverage, the table layout questions under **Check these yourself** were list items outside a list, so screen readers might not announce how many there are. The questions are now a named list, and so are the other checks on that card. The page looks and works the same.

### Fix: more room for the page at 200% zoom

At 200% zoom, the top bar, the navigation, and the team profile bar in Settings took up to half of the window. In windows up to 600 pixels high, these bars are now smaller, and the team profile bar scrolls with the page. At 720 by 450 pixels, the page in Settings now gets 84% of the height, up from 61%. In Review, the visible document is 40 to 100 pixels taller. The bars also fit at 400% zoom. No control or text was removed, and taller windows look the same as before.

### Coverage limits in the Rules view

Every rule in the rule library now has a **What this check can miss** section. It says which wording, names, or structures the check looks for, and most entries list problems that the check doesn't flag. For example, the heading capitalization check doesn't flag "Release Notes". Many word list rules share a general statement. A note at the top of the Rules view says that checks match patterns, not meaning, and what most checks skip. The rule catalog download has a new last column, checkLimits. The checks, their findings, and the Microsoft guidance are unchanged.

### Word import summary

After a Word file opens, a summary above the document says what was imported: paragraphs, headings, paragraphs in tables, tables, and images. It counts tracked insertions, deletions, and moves, and says which text is in the review copy. A **Left out** line names content that isn't in the review copy, such as comments, header and footer text, footnotes, text boxes, nested tables, equations, and hidden text. Hidden text was left out before without a note; it now has an import note too. word-summary-test.cjs adds 16 scenarios and runs with python3 verify.py.

### Fix: keyboard scrolling in the document pane

In Review and Compare modes, a long document scrolls inside its pane, but keyboard users couldn't reach the pane in every browser. When the document overflows, the pane is now a Tab stop, and the arrow keys, Page Up, and Page Down scroll it. In Edit mode with **Preview** on, the preview beside the text box is a Tab stop in the same way. A document that fits adds no Tab stop.

### Fix: keyboard focus follows J and K

J and K highlighted a finding but didn't move keyboard focus to it, so Tab went to **Accept all** instead of the finding's own buttons. Focus now moves with the highlight. After a finding is accepted, ignored, restored by Undo, or edited, or when an edit is canceled, focus goes to the finding that is selected next instead of being lost. Each finding also has a label for screen readers with its rule, severity, line, and replacement. browser-test.cjs covers this in Chrome.

### Warning before unexported changes are lost

Closing or reloading the page discarded approved and typed changes without a warning. The browser now asks first when the text differs from the text that was last opened, pasted, exported, or copied. It doesn't ask for an empty document, an unchanged document, or changes that were undone. CSV and JSON reports don't count as an export, because they don't hold the full text. Some mobile browsers don't show this question. unexported-test.cjs adds 18 scenarios and runs with python3 verify.py.

### Fix: "please" drafts, profile removal, and Escape in search

- **Suggested draft for "please":** Removing "Please" left a leading space and a lowercase first letter, as in " type a name". The finding now has a suggested draft that covers the next word, so "Please type a name" becomes "Type a name". For a request that ends in ", please", the draft also removes the comma. The writer still previews and approves each draft.
- **Remove profile asks first:** **Remove profile** deleted a saved profile without asking. It now says what is deleted and suggests exporting a copy first.
- **Escape in search boxes:** In Chrome, pressing Escape cleared the search text but left the list filtered. Escape now clears the text and shows all results again, in every search box and browser.

### Fix: ask before replacing a saved team profile

Importing a team profile replaced a saved profile with the same name without asking, so protected names could be lost. Doc Style Lens now asks first and lists the protected names and conventions that would be removed, added, turned off, or turned on. **Cancel** is selected by default, and Escape also keeps the saved profile. **Save as profile…** asks in the same way when the name is already in use. Importing an identical profile, or saving edits to the selected profile with **Save profile**, doesn't ask.

### Fix: "please" in routine requests

The **please** check (MSWSG-WORD-0004) flagged "please" only before eight verbs, so requests such as "Please type a name." and "Please confirm the booking." were missed. It now flags "please" when it starts a request, follows "could you" or a similar phrase, comes before a common action verb, or ends a request, as in "Open Settings, please." The check skips requests that inconvenience the reader, such as "Please wait" and "Please try again", passages about product errors, "please" used as a verb, code, and protected names. please-test.cjs adds 41 positive, negative, and exception scenarios and runs with python3 verify.py.

### Fix: heading capitalization check

The **Heading capitalization** check (MSWSG-RULE-0005) flagged a title-case heading only when its last capitalized word was one of about 40 nouns, such as Settings or Status, so headings such as "Book An Appointment", "Search The Catalog", and "Set Up Your Account" were missed. It now also flags a heading when a capitalized small word, such as An, The, With, or Your, appears with another capitalized word, and when a heading that starts with an action verb capitalizes every later word, such as "Configure Network Security Groups". Product names from the cloud catalog, brands and the words that continue them, such as Microsoft Teams, acronyms, mixed-case names such as PowerShell, code, bold UI labels, and protected names are not read as title case. The first word after a colon keeps its capital. The suggested draft now keeps brands, the product names that follow them, and acronyms capitalized. Findings still ask the writer to restore capitals for other proper nouns. heading-case-test.cjs adds 41 positive, negative, and exception scenarios and runs with python3 verify.py.

### Fix: plain messages for text encoding and profile JSON errors

Opening a text file that isn't UTF-8 showed the browser's own error, such as "Failed to execute 'decode' on 'TextDecoder'" in Chrome or only "Type error" in Safari. Doc Style Lens now says "This file isn't UTF-8 text. Save it as UTF-8, and then open it again." A file saved as UTF-16 gets a message that names UTF-16. Importing a team profile that isn't valid JSON showed the parser's message, with character positions that differ by browser. It now says "The profile file isn't valid JSON. Export the profile again, or fix the file in a text editor." The command-line tool shows the same messages. UTF-8 files with or without a byte-order mark open as before. format-test.js and profiles-test.cjs add checks that fail on the previous build.

### Fix: tables in Review-mode Preview

In **Review** mode with **Preview** on, a table showed as plain text with pipe characters when a finding covered the end of a table row, such as a **Specific column headers** finding on the header row. The underline marker was placed after the row's closing pipe, which added a cell, so the row no longer matched the table's delimiter row. Markers now stay inside the last cell. The table renders as a table, each header cell is underlined, and clicking an underline opens the finding. **Compare** with **Preview** uses the same placement. compare-test.cjs adds positive, negative, and exception checks that fail on the previous build.

### Fix: keyboard scrolling in the AI request preview

In the AI view, the preview of the text that will be sent scrolls inside its own box when a request has many lines, but keyboard users couldn't reach it. When the preview overflows, it's now a Tab stop, and the arrow keys scroll it. Screen readers announce it as a region named "Text that will be sent". A short request adds no Tab stop. browser-test.cjs adds a scenario that fails on the previous build.

### Fix: keyboard scrolling in Preview

Code blocks in **Preview** scroll sideways inside their own box when a line is too long, but keyboard users couldn't reach them, so the hidden part of the line was available only with a mouse or trackpad. A code block or wide table that overflows is now a Tab stop named "Code block, scrollable" or "Table, scrollable", and the arrow keys scroll it. Boxes that fit add no Tab stop. The check runs again when the window or layout changes, in both **Preview** and **Compare** with **Preview**. browser-test.cjs adds a scenario that fails on the previous build.

### Fix: text color contrast

Fixed text that fell below the WCAG 2.1 AA contrast ratio of 4.5:1. In the light theme, the teal accent on its tinted background (the selected Review, Edit, or Compare button, file badges, AI section state, and rule counts) measured 4.44:1. Line numbers measured 2.83:1 to 2.96:1, and amber Minor labels on their background measured 4.11:1. In the dark theme, line numbers measured 3.61:1 to 3.95:1, and the **Undo** link in the notification measured 1.28:1 because the notification uses a light background in that theme. The shared colors are now slightly darker in the light theme and lighter in the dark theme, and the **Undo** link has its own color for each theme. The design is otherwise unchanged. contrast-test.cjs checks 52 text and background pairs in both themes and runs with python3 verify.py.

### Fix: damaged Word files were imported in part

Fixed a defect found in quality testing. A Word file whose document XML was cut off or otherwise malformed, such as an interrupted download or sync, opened without any message. The review copy held only the first part of the document, and **Export Word copy** then produced a .docx that Word reports as damaged. The original file was never changed. Doc Style Lens now refuses such files at import with "This Word file is damaged or incomplete. Open it in Word, save a new copy, and try again." Word export applies the same check to the original file. Valid Word files, including those with XML comments and processing instructions, import as before. word-export-test.cjs adds positive, negative, and exception checks that fail on the previous build.

### Real-browser tests

Added browser-test.cjs, which runs 10 user scenarios in headless Chrome with real mouse, keyboard, and file input, and fails on any script error, console error, security policy violation, or outside network request. It covers the empty start, typing and reviewing, Accept, Undo, Ignore, the reported Markdown defect, the change editor during reviews, clearing, and settings changes, Word import and both exports, every view, Compare and Preview, the narrow layout, remembered settings, and the online version offline. It runs with python3 verify.py and in GitHub Actions, where Chrome is required. Run against the previous build, it fails on the reported defect and names the script errors.

### Fix: Review content and Accept all stopped working after Write a fix

Fixed a defect reported with a Markdown file. After **Write a fix…**, **Review draft…**, or **Edit…** opened the change editor inside a finding card, **Review content** replaced the findings list and deleted the editor from the page. Every later review then failed with a script error, so the findings disappeared, the app asked for a new review, and **Review content** and **Accept all** did nothing. Clearing the document or changing a setting before a review could cause the same failure. Every update of the findings list now goes through one function that first moves the editor back above the list. review-flow-test.cjs adds a regression check that fails on the previous build.

### Workflow action updates

Updated the GitHub Actions workflow to the latest major versions: checkout v7, setup-python v7, setup-node v7, upload-pages-artifact v5, and deploy-pages v5. They run on Node.js 24, which removes GitHub's Node.js 20 deprecation warnings. The checks now run on Node.js 24 and Python 3.14, and the publish job has the `actions: read` permission that deploy-pages requires. The full verification passed locally on Node.js 24.18.0 before the change.

### Empty document at startup

Doc Style Lens now opens with an empty document instead of the sample, so writers can paste or type their own content at once. The document opens in Edit mode with the cursor in the text box, and the footer shows **No document**. The Findings panel shows **Start a review** with **Open file…**, **Paste text**, and **Load sample document**. **Review content** stays a quiet button until the document has text. The sample is still available from the start panel and the **Open** menu. Clearing the document returns to the same start. The page no longer embeds the sample text in the text box.

### Archive kept out of the repository

Added `archive/` to `.gitignore`. Its research files contain text extracted from the Microsoft Writing Style Guide, so the folder stays on the local computer and is never pushed to GitHub. The build, the checks, and the online site don't use it. The independence notice in both READMEs now says that the app, rather than the project, doesn't include a copy of the guide. PUBLISHING.md explains how to confirm that the folder is ignored before the first push.

### Online version

Prepared Doc Style Lens for hosting on GitHub Pages. The standalone HTML file still works offline on its own.

- **Private badge.** The top bar badge now reads **Private** instead of **Offline**, because the app can also be opened from a website. Its tooltip explains that reviews run in your browser and documents are never sent to a service.
- **Remembered settings.** A new **Saved on this device** card in Settings has the **Remember settings on this device** switch, on by default. It keeps the review profile, audience, cloud provider, review options, theme, and saved team profiles in the browser's local storage. Document text, findings, decisions, and names added for this session only are never stored. Stored values are checked like an imported profile, and invalid values are ignored. Turning the switch off removes the saved settings. Profile messages now say whether profiles are kept on this device.
- **Installable app.** compile.py now also writes app/site: the page plus a web app manifest, icons, and a service worker that caches the app's own files, so the installed app opens without a network connection. The standalone file never registers a service worker. When the browser offers installation, Settings shows **Install as an app**.
- **Content Security Policy.** Both builds include a policy that blocks network requests, frames, plug-ins, form posts, and images from other sites. Images in a Markdown preview that point to other websites therefore don't load.
- **Publishing.** A GitHub Actions workflow rebuilds the app, runs `python3 verify.py`, and publishes app/site to GitHub Pages. PUBLISHING.md describes first-time setup, updates, installation, and an optional custom domain. verify.py now also compares the site files.

### Independence and trademark notice

Added a notice that Doc Style Lens is independent and isn't affiliated with, sponsored by, or endorsed by Microsoft or any other style guide publisher. The notice says that the rules summarize the Microsoft Writing Style Guide in the tool's own words, link to the published guide as the authoritative source, and don't include a copy of the guide. It also identifies Microsoft and other product and company names as trademarks of their owners. The full notice is in the new **About Doc Style Lens** card in Settings and in both READMEs. A short version, with a link to Settings, appears on the **Style guides** tab of the Rules view. The change doesn't affect rules, findings, or exports.

### Document name in the editor footer

Moved the document name and its word and line counts from the top bar to the footer under the text in the Review view, where they read like a status bar: Sample document · 92 words · 23 lines. The top bar now shows the same controls on every view, and Rules and Settings no longer show document details that don't apply to them. Counts of one are now singular, such as 1 word · 1 line.

### Rule library

Added the **Rules** view, as approved in design/rules-mockup.html. It lists all 245 rules, the 235 Microsoft Writing Style Guide rules and the 10 team conventions, and it works before a review. Each rule shows its guidance, a flagged and a correct example, when it doesn't apply, its severity, scope, fix type, and evidence pages, with a Guidance link. Search covers titles, IDs, guidance, and examples. Filters cover style guide, topic, severity, fix type, In my profile, and In this document, and the Word list has an A–Z index. After a review, each rule shows its findings and opens them in Review. Rule IDs in Review findings and in the Coverage rule table open the rule in the library. **Download rule catalog** exports every rule as CSV or JSON.

The fix type (One-click fix, Suggested draft, or Needs your judgment) is derived from the app's own Accept and draft logic when the view first opens. Other tabs show the style guides, a comparison of guides, the product names that naming conventions check, and the checks that aren't single rules. Product names are grouped by domain and vendor; today the only domain is cloud services, with 753 names, and other domains can be added as separate catalogs.

The library is ready for more style guides. A style guide registry gives each guide its ID prefix, publisher, and role, and keeps guides separate. A later guide, such as Google or Apple, adds rules with its own prefix without renaming existing IDs. Rules can name matching rules in other guides as agreeing or differing, and **Compare guides** shows them. Google and Apple are listed as Planned and have no rules. Detection, profiles, and reports are unchanged.

### Review keeps findings while you type

Redesigned the Review view as approved in design/review-mockup.html.

Typing no longer clears the findings. Findings move with their lines, edited line numbers are marked, and a bar names the edited lines and offers **Re-run review**. Findings on an edited line show **Text changed** and can't be accepted until the review is rerun. Findings on other lines still apply; accepting one reruns the review first and keeps the typed edits. Reports, the Word export, and Coverage wait for the rerun, as they do after a settings change.

Severity is now shown by line style and shape as well as color. Major findings have a thick underline and a square marker with an exclamation point, Minor findings a thin underline and a round marker, and Suggestions a dashed underline and a diamond marker.

The findings header is shorter: the count, progress, and **Accept all** share one row, and findings start collapsed. One row of filter chips replaces the severity chips and the filter list: severity, Microsoft or Team, and AI suggestions or Context checks when present. Chips in a group widen the list, and groups narrow it. **Clear filters** clears the chips and search, and **What was checked** opens Coverage. Filters stay through a rerun. The High confidence and Needs review filters were removed; confidence now appears under **Exceptions** in each finding.

Punctuation and spacing changes are described in words, such as "Remove the period after migration" and "Use one space after the period", and the suggestion appears once. Each finding has a plain rule line with the title, ID, source, and a **Guidance ↗** link. **Ignore rule…** and **Copy rule ID** moved to a **More actions** (⋯) menu, and Ignore rule asks first and shows how many findings it hides. The change editor opens inside the finding, with **Approve and apply** always visible.

The document actions are labeled: an **Open** menu (Open file, Paste text, Load sample document), **Copy**, an **Export** menu, and a **More** (⋯) menu (Rewrite selection, Clear document). When every finding is handled, the list shows **All findings handled** with links to Coverage, Compare, and Export. A and I select the first finding when none is selected. The findings column is up to 490 pixels wide.

### Review view no longer scrolls sideways on narrow screens

Fixed a 12-pixel horizontal overflow in the Review view on narrow screens. The hidden startup status message was rendered as wide as the window because a layout rule outranked its hidden size. It is now 1 pixel, as intended, and screen readers still announce it.

### Centered page width

The Export, AI, Coverage, and Settings views now use a centered column up to 1,280 pixels wide instead of a 1,000-pixel column aligned to the left. Wide windows no longer show a large empty area on the right. The Export cards and reports fill the column. The Review view is unchanged.

### Settings in one place

Redesigned the Settings view as approved in design/settings-mockup.html. A **Reviewing as** line summarizes every setting in effect. Profile, audience, and cloud provider now appear on the page as well as in **Review settings** in the top bar, and the two stay in step. Disabled controls under Microsoft only say why.

A settings change after a review no longer clears the findings. They stay visible, a banner names the change and offers **Re-run review**, and the CSV, JSON, rule status, and Word exports wait for the rerun. Protected names apply when added instead of on every keystroke. The comma-separated field and the one-per-line box are now one list of chips, each marked **This session** or **Team profile**.

Team conventions are switches with their guidance, an example, the rule ID, and the findings count from the last review, which opens Review filtered to that convention. They're grouped into Writing and Cloud terminology. Convention changes apply to the session at once. A bar at the bottom of the page shows unsaved changes and offers **Save as profile…**, **Discard changes**, **Export**, and **Import**. Unsaved changes are recorded as "(edited)" or "(unsaved changes)". "Allow former product names" is now **Don't flag former product names**, and the Word import option has its own card. Rewrote profiles-ui-test.cjs and updated app/README.md, app/ORGANIZATION_PROFILES.md, TESTING.md, and WORKSPACE_VALIDATION.md.

### Coverage shows what was checked

Redesigned the Coverage view as approved in design/coverage-mockup.html. It now opens with a plain answer, such as "245 rules checked · 16 rules found 17 issues · 199 found nothing · 30 not checked", and four groups: Found issues, Needs your input, Doesn't apply, and No issues found. These replace the Failed, Requires verification, Not evaluated, Not applicable, and Passed counts on screen; the rule status CSV keeps the original statuses.

**Check these yourself** replaces the fixed list of rules that need judgment. It lists only the checks that apply to the document, with the passage and **Show**, and puts the table layout questions next to each table, with **Not sure** instead of Unknown. A rule that applies and needs judgment shows **Also check yourself**, so the page no longer marks the same rule Not applicable. One rule table with filters and search replaces five collapsed lists, with plain reasons, guidance links, and findings counts that open Review filtered to the rule. Context checks use plain words. **Not reviewed** lists skipped content with links. **Limits of this review** replaces What the prototype checks, and the AI line links to the AI view. Added coverage-ui-test.cjs and updated the tests, app/README.md, app/CONTEXT_REVIEW.md, RULES_ARCHITECTURE.md, and TESTING.md.

### Ask AI for a second opinion

Redesigned the AI view as approved in design/ai-mockup.html. The view is now **Ask AI for a second opinion**, and it says what AI adds beyond rules and context checks. Section cards show each section's lines and status, and three steps guide the round trip: check what will be sent, copy the request, and paste the reply. **Prepare request**, **Previous**, and **Next** are gone; the request is prepared when you open the view or select a section.

The request is shown as readable text with line numbers; the raw JSON is behind **Show the raw request (JSON)**. Protected text is sent as placeholders, such as UI-1 for a UI label, instead of blanks, and suggestions come back with the original text. IP addresses, host names, keys, secret values, and GUIDs are found on this computer and can be masked one by one or all at once. **Focus** offers Suggested, Clarity, Procedures, Lists and tables, Headings, and **One rule…** with search, instead of a list of 242 rules.

Replies can include text around the JSON. The results list each suggestion and give a plain reason for each item that wasn't added, with **Review N suggestions** and **Next section**. AI suggestions show **AI-assigned rule**, and **Rule may not fit** when the reason matches another requested rule better. Added ai-test.cjs and updated the tests, app/README.md, app/CONTEXT_REVIEW.md, RULES_ARCHITECTURE.md, and TESTING.md.

### Export follows the open file

Redesigned the Export view as approved in design/export-mockup.html. For a Word file, the Word copy with tracked changes and comments is the main export, with a slim Markdown review copy below it. For Markdown or pasted text, the review copy is the main export, with **Copy text**, and a slim line offers **Open Word file**.

**Export Word copy** now works in one click; **Prepare Word copy** and **Download Word copy** are gone. A plain-language summary shows the approved changes and typed edits tracked, the finding comments, and any change that Word can't track. A new option, **If Word can't track a change**, adds such a change as a comment on its paragraph (the default) or stops the export and lists the changes to fix. Previously one unsupported change refused the whole tracked export. Typed edits now become tracked changes: the Word history comes from Compare, so a change undone in Compare is left out. Compare now labels separately typed regions as separate changes.

CSV and JSON reports leave out ignored findings unless **Include ignored findings** is selected; included findings are marked as ignored, and JSON records the choice. **Export rule status** moved to Coverage. The Export icon in the document header opens a menu with the main export, the other copy, **Copy text**, and **Reports and options…**. Command+S or Ctrl+S runs the main export from anywhere. Updated the tests, app/README.md, README.md, TESTING.md, and RULES_ARCHITECTURE.md.

### Preview is a toggle for every mode

Preview is no longer a document mode. The mode switch has Review, Edit, and Compare, and a separate **Preview** toggle beside it stays on or off as you change modes; P turns it on or off. Review with Preview shows the formatted document with clickable finding underlines. Edit with Preview shows the editor beside a live formatted preview, stacked on narrow screens. Compare with Preview shows the formatted comparison, which replaces the Preview layout button in Compare. Rewrite selection is now an icon among the document actions, so the header stays on one row from 1250 pixels up; below that, Review content moves to a second row. Compare.markdown renders Markdown with highlighted ranges for both Review and Compare. Updated review-ui-test.cjs and compare-test.cjs.

### Preview layout in Compare

Compare has a third layout, **Preview**, beside Inline and Side by side. It shows the original and the current text as formatted Markdown, side by side, with deletions marked in the original and insertions in the current text, in the same colors as the other layouts. Highlighted changes open the same change card, and N and Shift+N move between them. Both sides use the same safe renderer as Preview mode. **Changed lines only** is unavailable in this layout. Below 900 pixels, the columns stack. Added formatted-comparison cases to compare-test.cjs.

### Compare mode replaces the Changes view

Added **Compare**, a fourth document mode beside Review, Edit, and Preview, as approved in design/compare-mockup.html. It shows the review copy against the original text, with approved changes in green and red and typed edits in purple with a dashed underline. Each change opens a card with its rule, authority, approval method, and guidance. **Undo this change** removes one approved change in any order and keeps later changes and their Word tracked-change replay exact; **Restore original text** reverts a typed edit. Compare has N and Shift+N navigation, the C shortcut, a change count on the mode button, Inline and Side by side layouts, and **Changed lines only**.

Removed the Changes view and its **Undo last approved change** button; the navigation rail now has five views, and #changes opens Compare mode. Removed the JSON change log export, because Doc Style Lens keeps no review records. **Export review copy** and Word tracked changes are unchanged. Command+Z, Ctrl+Z, and **Undo** in the confirmation still undo the last approval. New source files: compare.js and compare-ui.js. New test: compare-test.cjs. Updated writer, review, bulk, workspace, profiles, context, and draft tests.

### Review copy file name

Pasted text and the sample now export their review copy as docstylelens-reviewed.md instead of mswsg-reviewed.md, a name left over from before the rename. Opened files keep their own name, for example notes-reviewed.txt. Updated writer-test.cjs.

### Sign-off removed

Removed the Sign-off tab, the badge on Review, Sign off all, and the sign-off comments in Word copies. Doc Style Lens is a helper tool for technical writers and keeps no review record. The implementation is preserved in archive/history/signoff-implementation for a later stage. Coverage now lists **Rules that need your judgment**: the seven areas that patterns cannot confirm. Context checks, their drafts, and their status in Coverage are unchanged. Old #context links open the Review view. JSON reports still contain the writer assessment questions, unanswered, with linked passages. Updated editorial-ui-test.cjs, workspace-test.cjs, writer-test.cjs, and profiles-ui-test.cjs.

### Sign off all

The Sign-off tab has a **Sign off all…** button. A confirmation dialog lists each open question with its proposed answer: Verified, Not applicable when the question found nothing to check, or the existing answer for questions marked Text changed. Existing answers, including Needs revision, are never changed. The writer can clear questions and add one evidence note. JSON marks these answers with `method: "Sign off all"`, and Undo restores the previous answers in one step. Updated editorial-ui-test.cjs with positive, negative, and exception cases.

### Sign-off tab replaces the Context view

Writer assessments moved from the Context view to a **Sign-off** tab beside **Findings** in the Review view, as approved in design/signoff-mockup.html. The Context view was removed from the navigation; #context links open the Sign-off tab, and context check status moved to Coverage. Each question links to the review-copy passages it is about and shows a hint when it cannot apply. Answers persist across edits, approvals, undo, and setting changes for the session, and are flagged "Text changed since you answered" when their linked passages change; **Still accurate** confirms them. The tab and a badge on Review show progress. JSON adds answer dates, passages, earlier text, and signOff counts; Word copies add a sign-off summary comment and Needs revision comments. CSV and the change log are unchanged. With context checks off, the sign-off still appears. Rule IDs, severity, and references are unchanged. Updated editorial-test.cjs, editorial-ui-test.cjs, workspace-test.cjs, and writer-test.cjs.

### Context checks with every review, and drafts for context findings

The browser now runs the four context checks with every review and adds their candidates to the Findings list. A new Settings option, **Include context checks**, turns them off; the Context view then offers **Run context checks**. The CLI keeps `--context` opt-in. Context findings now open with suggested drafts: remove a redundant procedure introduction or repeated step, move a differently phrased list item under the previous item, or split a step that spans two UI locations. Drafts can cover continuation lines and still require preview and approval. Rule IDs, severity, and references are unchanged. Updated editorial-ui-test.cjs and drafts-test.cjs with positive, negative, and exception cases.

### Export icon in the document header

Moved Export from the top bar to the document action icons, between Copy text and Clear document. It opens the Export view, which remains in the navigation rail. Tightened header spacing below 1150 pixels so the header stays on one row down to 1100 pixels. Updated topbar-ui-test.cjs.

### Document actions as icons

Open file, Load sample document, Paste text from clipboard, Copy text, and Clear document are now icon buttons beside Review content, each with a tooltip and an accessible name. The top bar no longer has Open file or its menu. Rewrite selection shows only its icon below 1250 pixels so the header stays on one row down to 1100 pixels. Updated topbar-ui-test.cjs. Detection, rules, exports, and the CLI are unchanged.

### Document scrolls inside its panel

In the Review view, only the document scrolls. The Review, Edit, and Preview switch, the document actions, the legend, and the findings panel stay in place. In Edit mode, the text box fills the panel and scrolls on its own. A tall change editor now scrolls within the findings panel. Narrow screens keep page scrolling. Only ui.css changed.

### Suggested drafts for Write a fix findings

Findings without a fixed replacement now start from a suggested draft when the rule can produce one: 178 of the 225 such rules in the rule test cases. Drafts use the rule's recommended term, rule-specific mechanical fixes, or table column headings for list and table introductions, and offer choices such as Not applicable or None for missing table values. The selected finding shows the draft and Review draft…. The change editor previews the draft automatically, offers alternatives and Start from the original text, and still requires Approve and apply. Drafts are excluded from one-click Accept and Accept all, and the change log records each draft. Rules that need editorial judgment say that no automatic draft is available. Also corrected the findings heading for a single finding. Added drafts.js and drafts-test.cjs. Detection, rules, severity, exports, and the CLI are unchanged.

### Simpler top bar and document header

Following a UI and UX audit, recorded in [the audit](docs/design/UX_AUDIT.md), the top bar now has five groups: the product name, the document, Review settings, Open file with a document menu, and Export. Profile, audience, and cloud provider moved into a Review settings panel with a one-line summary. Paste text from clipboard, Load sample document, and Clear document moved into the menu next to Open file. The document header now has the mode switch, Copy text, Rewrite selection, and Review content, which is highlighted only when the findings are out of date. The legend moved below the document. Menus support Esc, focus return, and aria-expanded. Both bars fit on one row down to 1000 pixels. Added topbar-ui-test.cjs. Detection, rules, exports, and the CLI are unchanged.

### Product name in the top bar

Added the Doc Style Lens wordmark at the left of the top bar, with a lens icon on narrow screens where the navigation rail is hidden. To keep the bar on one row down to 1100 pixels, the document name is narrower and, below 1150 pixels, Load sample reads Sample. Only ui.html and ui.css changed.

### Renamed to Doc Style Lens

Renamed the application from MSWSG Reviewer to Doc Style Lens at the project owner's request. The product name appears in the page and view titles, the home link, and the default Word reviewer name, and a lens icon replaces the M in the navigation rail. Current releases are now docstylelens.html and docstylelens.zip, and downloads use the docstylelens- prefix, for example docstylelens-report.csv. The last release under the old name is preserved as archive/history/mswsg-reviewer-9-before-rename. Rule IDs, including the MSWSG-RULE prefix, review behavior, export contents, and the CLI are unchanged. The project folder keeps its name.

### Distinct top bar

The top toolbar now uses the navy of the navigation rail in light mode and a lighter navy in dark mode, so it stands apart from the document and findings panels. Toolbar controls use light-on-dark colors scoped to the toolbar. Only ui.css changed.

### Copy, Paste, and Clear

Added Copy, Paste, and Clear buttons to the document header. Copy places the current review copy, including approved changes, on the clipboard as text or Markdown. Paste replaces the review copy with clipboard text and reviews it. Clear empties the review copy and its session change log. Paste and Clear use the same confirmation as opening a file when the copy has changes or differs from the sample. If the browser blocks clipboard access, the text is selected for keyboard copy or paste. Below 1500 pixels, Rewrite selection shows a shorter Rewrite label so the header stays on one row down to 1100 pixels. Added clipboard-ui-test.cjs. Detection, rules, exports, and the CLI are unchanged.

### Accept all

Added an Accept all (N) button and the Shift+A shortcut. A checklist shows every known literal replacement in the current list before anything is applied; writers can clear individual changes. Changes are planned against the reviewed text with the existing exact-occurrence and protection checks, stale, protected, and overlapping changes are skipped, and each applied change is logged separately with the approval Accept all. One Undo reverses the set. Editorial advice, Context pattern candidates, AI suggestions, and ignored findings are never included. Added bulk-ui-test.cjs. Detection, rules, exports, and the CLI are unchanged.

### Markdown preview

Added a Preview mode beside Review and Edit. It renders the current review copy as formatted Markdown with the bundled Marked parser, offline and read-only. Raw HTML and MDX appear as code, active links are limited to web and email addresses, and remote or relative images are not loaded. A browser allowlist pass removes any other markup. Added the P shortcut, moved Load sample to the toolbar, and kept the toolbar and document header on one row down to 1100 pixels. Added preview.js and 22 preview scenarios. Detection, rules, exports, and the CLI are unchanged.

### Annotated review and multi-page workspace

Implemented the approved annotated review design. The document now shows findings as severity underlines, with protected lines hatched and approved insertions highlighted. Findings appear as compact rows with severity chips and session progress. Writers can accept known literal replacements with one click, ignore findings or whole rules for the session, undo from a confirmation or with Command+Z or Ctrl+Z, and use keyboard shortcuts. Replaced expandable tool sections with seven hash-routed views inside the single offline HTML file. Added light and dark themes and Document and Findings tabs with bottom navigation on narrow screens.

One-click acceptance uses the existing exact-occurrence, protected-span, and skipped-block checks. It is not offered for editorial advice, Context pattern candidates, or AI suggestions. Change-log events now record an approval method. Exports, rule results, and the heading count retain ignored findings. Detection, rules, inventories, profiles, importers, Word export, and the CLI are unchanged. Added review-ui-test.cjs and archived the previous release as mswsg-reviewer-8-workspace. See [annotated review validation](docs/history/WORKSPACE_VALIDATION.md#annotated-review-and-views-validation).

### Workspace refresh and project cleanup

Redesigned the application with a navy navigation rail, clearer typography and spacing, responsive document/findings panels, finding search combined with existing filters, keyboard navigation, progressive disclosure of secondary tools, and explicit refresh feedback. Preserved review and approval behavior.

Standardized current releases as mswsg-reviewer.html and mswsg-reviewer.zip. Archived 37 superseded releases, obsolete tools, generated reports, and historical validation files without changing their contents. Preserved all original archive files. Updated build, tests, and links for the simpler project layout. See [workspace validation](docs/history/WORKSPACE_VALIDATION.md).

### Phase 8

Added configurable local organization profiles with existing ORG rule selection, literal protected phrases, immutable approved defaults, explicit Save, profile switching/removal, and JSON import/export. Added schema, UTF-8 size and session limits, CLI --organization, profile provenance in reports and writer approvals, and profile-change invalidation. Microsoft-only review ignores organization settings. Baseline inventories, core detection, severity, importers, and previous releases remain unchanged.

Kept open-ended Context pattern advice out of replacement prose for repeated-action candidates. Added 43 profile scenarios and profile UI integration checks. Validated custom creation, Microsoft-only isolation, default restoration, actual profile export/import, and report downloads in Chrome. See Phase 8 validation (local archive: `archive/history/PHASE8_VALIDATION.md`).

### Phase 7

Added an optional offline contextual pass using existing rules, supporting-passage navigation, separate writer assessments with evidence notes, JSON retention, findings CSV metadata, CLI --context, and supporting-line provenance in Word comments. Source and option changes clear contextual results. Finding changes invalidate prepared Word copies.

Expanded optional AI request context and structure, restricted evidence to supplied lines, reported omitted long lines, and bound browser and local-helper requests to current source and review options. Added 30 contextual scenarios and UI integration checks. Preserved baseline rules, terminology, approved conventions, and prior versioned releases. Validated the main workflow and actual CSV/JSON downloads in Chrome; remaining browser and Word desktop limits are recorded in Phase 7 validation (local archive: `archive/history/PHASE7_VALIDATION.md`).

### Phase 6

Added local Word comment and tracked-change export to a separate DOCX copy. Only supported writer-approved text edits become revisions. Comments use body-paragraph anchors and preserve rule IDs, authority, recommendations, and references. Existing comments, revisions, run properties, styles, numbering, headers, footers, and unrelated package parts are retained. Unsupported or ambiguous edits cannot silently become partial tracked exports.

Added package integrity, XML, mapping, revision, comment, exception, and downloaded-content tests. Desktop Chrome exports and the full pages of both downloaded examples were checked. Fixed narrow-screen clipping with expanded panels. Rules, inventories, importer, engine, CLI, and earlier versioned releases remain unchanged. See Phase 6 validation (local archive: `archive/history/PHASE6_VALIDATION.md`).

### Phase 5

Added writer-approved corrections and selected-passage rewrites. Writers edit a proposed replacement, preview its exact text, and approve it for the review copy. Added undo, a session change log, and Markdown or text copy exports. Source and option changes invalidate pending previews; approved edits refresh findings and remove stale Word locations. Protected spans and complete skipped blocks must remain intact. Optional imported AI suggestions require the same writer approval.

Rules, inventories, engine checks, CLI behavior, and earlier versioned releases are unchanged. The single app directory now builds the current HTML and portable ZIP; earlier releases are retained without regeneration. See Phase 5 validation (local archive: `archive/history/PHASE5_VALIDATION.md`).

### Workspace consolidation

Renamed the active implementation directory from phase4 to app. Moved earlier phase snapshots, original inventory exports, and historical validation materials into archive without changing their contents. Updated project guidance and the verification runner to use app for future milestones. Application code, rules, terminology, fixtures, and release bytes are unchanged.

### Phase 4.2

Fixed the confirmed local startup failure by restoring the Review focus control. Moved fallback instructions, the visible sample, initial review, valid document structure, and parser initialization into the source build. Added the 4.2 HTML and reproducible ZIP, and refreshed the legacy HTML entry points. Historical archives remain unchanged.

DOM simulations now return null for undeclared controls and assert Ready and 17 findings before interaction. Verification compares the inventory, all generated HTML files, and the 4.2 ZIP byte for byte. Chrome validation covers imports, navigation, stale Word locations, profile separation, exports, reload, the narrow layout, and extracted-file startup. Rules and terminology inventories are unchanged. See browser evidence (local archive: `archive/history/BROWSER_VALIDATION.md`).

### VS Code handover

Added workspace instructions, project documentation and a temporary-directory verification runner. No changes to the shipped review engine.

### Phase 4.1

Added sample results at startup, fallback instructions and a smaller embedded inventory. Browser confirmation remains open.

### Phase 4

Introduced read-only DOCX import, document locations, advanced Markdown handling and format tests.

### Phases 3 through 3C

Added the review engine, contextual review support, regression tests and rule status reporting.

### Phases 1 through 2B

Mapped sources, separated editorial inventories and organization conventions, expanded cloud terminology and validated the baseline.
