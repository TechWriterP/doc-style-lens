# Review a document

Choose review settings, bring in your content, and read the findings.

## Choose review settings

The starting settings suit most documents, so you can review right away. **Review settings** in the top bar names the style guide in use, and any other setting that you changed. To see or change the settings, click **Review settings**. [Show me](#show/settings)

- **Style guides**. Select **Microsoft**, **Google**, or both. Your team conventions apply on top of every guide. To review an OpenAPI file, see [Review an API file](#help/review-an-api-file).
- **If guides disagree, follow**. This choice appears when you select both Microsoft and Google. For example, Microsoft and Google spell `filename` differently. The guide you choose wins, and the other guide's conflicting findings are left out.
- **Audience**. Choose **Technical** for developers, IT admins, and other specialists. Choose **General** for everyone else, which adds checks for jargon and abbreviations. Only Microsoft rules use this setting.
- **Product-specific terms**. **All products** checks your own product names and the names of AWS, Azure, Google Cloud, and VMware services. To check fewer cloud names, choose one provider or **Your products only**. To add your names, click **Add your product names**. See [Customize reviews](#help/customize-reviews).

A finding that several sources share is shown once, with the name of each source.

> [!NOTE]
> Google checks cover 384 word list entries, such as *click on* and *e.g.*, and 243 rules from other topics, such as headings, lists, links, dates, and numbers. They don't cover rules that need a person's judgment, or rules about code samples and site design. A few rules apply only to Markdown, such as the markup for italic, so they're left out for Word and text files. Context checks and AI suggestions need the Microsoft guide.

Click **Done** to close the panel. If you change a setting after a review, the button is **Re-run review** instead: click it to update the findings. **Reset** returns to the starting settings and keeps your product names, protected names, and team conventions. For more options, see [Customize reviews](#help/customize-reviews).

## Open, paste, or type content

Doc Style Lens opens with an empty document, ready for your content. Use the document header above the text:

- **Open** opens a menu with **Open file…**, **Paste text**, and **Load sample document**. [Show me](#show/open)
- **Copy** places the review copy, with every approved change, on the clipboard.
- **Export** saves the review copy or a Word copy. See [Save and export](#help/save-and-export).
- **More** (⋯) contains **Rewrite selection…** and **Clear document…**.
- **Review content** checks the current text.

You can also type or paste directly into the document. Pasted content is treated as text: scripts, markup, and embedded instructions are never run or followed.

> [!IMPORTANT]
> Opening a file or pasting text replaces the current review copy. If the copy has approved changes, Doc Style Lens asks before it replaces them.

## Review a Word file

1. If you want to review the headers, footers, footnotes, and endnotes, first go to **Settings**. Under **Importing Word files**, turn on **Include headers, footers, footnotes, and endnotes**.
2. Click **Open** > **Open file**.
3. Choose a .docx file. The review starts automatically.
4. Read the summary above the document. It counts the paragraphs, headings, tables, and images that were imported, and lists anything that was left out.
5. To find a passage in the Word document, use the location on the finding, such as a paragraph number or table cell.

Doc Style Lens reviews a Markdown copy of the Word file. To get your changes back into Word, export a Word copy with tracked changes. See [Export a Word copy with tracked changes](#help/save-and-export/export-a-word-copy-with-tracked-changes).

## Review Markdown, MDX, and text

Open a .md, .markdown, .mdx, or .txt file that uses UTF-8 encoding, or paste the text. If a file uses another encoding, save it as UTF-8 and open it again.

Doc Style Lens understands Markdown structure, such as headings, lists, tables, links, and front matter. Code, link targets, and MDX components are protected: they're never reviewed, changed, or run. Hatched lines in the document are protected and not reviewed.

## Read the findings

After a review, the findings list shows each finding, and the document underlines the text that it applies to.

- **Severity**. Each underline has a style and color that shows its severity. Major findings have a thick underline, Minor findings a thin underline, and Suggestions a dashed underline. The legend under the document explains the markers.
- **Details**. Select a finding to see the passage, the reason, and the rule. **Guidance ↗** opens the published style guide. The source shows whether the rule comes from a style guide or a team convention.
- **Filters**. Use the filter chips above the list to show only certain severities, sources, or origins. Chips in the same group widen the list. Chips in different groups narrow it. To find a word or rule ID, enter it in **Search findings**. **Clear filters** shows every finding again.
- **What was checked**. This link opens **Coverage**, which lists the rules that were checked and the checks you need to do yourself.
- **Check N yourself**. When some checks depend on your judgment, such as table layout, this link shows how many there are. It opens **Check these yourself** in **Coverage**.

Filters change only the visible list. The count and every export keep all findings.

> [!TIP]
> To move between findings with the keyboard, press ++J++ and ++K++. See [Keyboard shortcuts](#help/reference/keyboard-shortcuts).

## Edit after a review

To type in the document, click **Edit** in the document header, or press ++E++. Your findings remain, and each one moves with its line as you type. [Show me](#show/compare)

After you change a line, its findings show **Text changed**, and a bar above the list offers **Re-run review**. Findings on other lines still apply. Reports and the Word export are unavailable until you review again.

## Check the structure of a topic

The **Structure** tab, next to **Findings**, shows which sections a topic has and which ones it may need, such as prerequisites. [Show me](#show/structure)

1. Open or paste one topic.
2. Click **Structure**.
3. If the suggested topic type isn't right, select another one. **Other** is for documents that don't fit the listed types.
4. Click **Confirm type**. The list shows every section for that type. A check mark means that the section is there.
5. For each remaining item, choose what to do:
   - **Add section** puts the heading and a placeholder in the right place, and selects the placeholder. Type your text over it.
   - **Not needed**, **None needed**, or **Ignore** dismisses the item for this session. To bring it back, click **Restore**.

The list follows the text as you type. A section that's empty, or that still has its placeholder in angle brackets, counts as missing.

Each item has a level:

- **Finding**. The topic doesn't work without this part, such as the steps of a how-to.
- **Suggestion**. Most topics of this type have it, but yours may not need it.
- **Question**. Only you know the answer, such as whether readers should delete what they created.

The sections for how-to, concept, quickstart, and tutorial topics come from the public templates of Microsoft Learn. No public template was found for reference and troubleshooting topics, so those sections follow what's common on Microsoft Learn. They aren't rules of the Microsoft Writing Style Guide.

Structure items aren't findings. They don't change the number of findings, and **Accept all** never adds a section.

> [!NOTE]
> This tab checks whether sections exist, not whether their content is right. It checks one topic at a time, so a document with several titles isn't checked. If the titles are the sections of one topic, as in some Word files, click **Check as one topic**. For a Word file, copy the suggested text and paste it into the document in Word. Plain text needs headings, such as `# Title`.
