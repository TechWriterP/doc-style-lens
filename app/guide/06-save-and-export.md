# Save and export

Copy your reviewed text, export a review copy or a Word copy with tracked changes, and save reports of the review.

> [!IMPORTANT]
> Doc Style Lens doesn't save your document in the browser. Copy or export your work before you close or reload the page. Most browsers ask first when you have changes that you haven't exported or copied.

## Copy the text

Click **Copy** in the document header to place the review copy, with every approved change, on the clipboard. Paste it into another editor. Word formatting isn't copied; to keep it, export a Word copy.

## Export the review copy

To save the main copy of the open file, press ++Ctrl+S++ (++Command+S++ on a Mac). The main copy depends on the file:

- For Markdown, MDX, or pasted text, the main copy is a Markdown review copy. A plain-text file exports as text. API files have their own **Export** menu on the **API files** page.
- For a Word file, the main copy is a Word copy with tracked changes and comments.

You can also click **Export** in the document header. The menu lists the main copy first, and then the other copy, **Copy text**, and **Reports and options…**, which opens the **Export** view. [Show me](#show/export)

## Export a Word copy with tracked changes

1. Open a Word file and review it.
2. Make your changes with **Accept**, **Accept all**, **Edit**, **Write a fix**, or **Rewrite selection**, or type in **Edit** mode.
3. In the **Export** view, under **Include**, select **Your changes as tracked changes** and **Open findings as comments**. Enter a reviewer name, or keep Doc Style Lens.
4. Under **If Word can't track a change**, choose what happens to a change that Word can't record as a tracked change:
   - **Add it as a comment instead** exports the copy and describes the change in a comment.
   - **Don't export; let me fix it first** lists the changes so that you can undo them in **Compare**.
5. Click **Export Word copy**. The browser saves a separate file, with "-reviewed" added to the file name.

> [!NOTE]
> In Word, check the comments and tracked changes before you accept or reject them. The original Word file stays unchanged.

## Export reports

The **Export** view also saves reports of the review:

- **Export CSV** saves the findings in a file that you can open in a spreadsheet.
- **Export JSON** saves the findings, the settings used, and the document structure.

If you confirmed a topic type on the **Structure** tab, both reports also include the structure items. Ignored findings and dismissed structure items are left out of the CSV file unless you include them. The **Coverage** view exports the status of each rule. If the review is out of date, click **Review content** before you export a report.
