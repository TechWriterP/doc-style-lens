# Fix findings

Accept, edit, or ignore findings, undo changes, and compare your text with the original.

## Accept a suggestion

When a rule has a known replacement, such as `web site` → `website`, the finding shows **Accept**. Click **Accept**, or press ++A++, to apply it.

Accept changes only that occurrence in the review copy. Protected names, labels, and code are never changed. A message confirms the change and offers **Undo**.

## Accept all suggestions

**Accept all** above the findings list applies every known replacement in the list at once.

1. Optionally, use the filter chips or search to choose which findings to include.
2. Click **Accept all**, or press ++Shift+A++.
3. In the dialog box, clear the checkbox for any change that you don't want, and then click **Apply changes**.

You can undo the whole set in one step. Accept all never applies editorial advice or AI suggestions; you review those one at a time.

## Edit or write a fix

To change the wording yourself, use the change editor.

1. On a finding, click **Edit** for a suggested replacement, or **Write a fix** when the rule gives advice.
2. Change the text under **Replacement text**.
3. Click **Preview change**, and then compare **Before** with **After approval**.
4. Click **Approve and apply**.

Only the selected occurrence changes. If the change would alter protected text, nothing is applied, and a message explains why.

## Use a suggested draft

For many findings without a fixed replacement, the change editor opens with a suggested draft. For example, a draft can change a heading to sentence case, add a serial comma, or use the recommended term. Check the draft, change it if needed, and approve it the same way.

A draft is a starting point. Check facts, technical meaning, and product names yourself.

## Rewrite a selection

To rewrite a passage that has no finding, select the text in the document, and then click **More** (⋯) > **Rewrite selection**. The change editor opens with the selected text. Preview and approve the change as usual.

## Ignore a finding or a rule

- Click **Ignore**, or press ++I++, to hide a finding for this session.
- To hide every finding for a rule, open the **More actions** (⋯) menu on the finding, and then click **Ignore rule**. A confirmation says how many findings it hides.

Ignored findings are left out of reports unless you include them. They come back when you open a new document.

## Undo a change

- To undo the last accept or ignore, click **Undo** in the confirmation message, or press ++Ctrl+Z++ (++Command+Z++ on a Mac).
- To undo one specific change, in any order, use **Compare**. For more information, see [Compare with the original text](#help/fix-findings/compare-with-the-original-text).

## Compare with the original text

Click **Compare** in the document header, or press ++C++, to see every change against the original text. The number on **Compare** is the number of changes. [Show me](#show/compare)

- Approved changes show deleted text struck through in red and inserted text underlined in green. Text that you typed shows in purple with a dashed underline.
- Select a change to open its card. The card shows the rule and how you approved the change. Click **Undo this change** to remove that change and keep the others. For a typed edit, click **Restore original text**.
- Press ++N++ for the next change and ++Shift+N++ for the previous one.
- Choose **Inline** or **Side by side**, or select **Changed lines only** to hide unchanged lines.

## Write with a live preview

Turn on **Preview** in the document header, or press ++P++, to see your Markdown formatted as readers will see it. [Show me](#show/preview)

- In **Edit** mode, the Markdown appears on the left and the formatted preview on the right. On a narrow screen, use the **Write** and **Preview** tabs.
- The toolbar adds headings, bold, italic, code, lists, quotes, links, and tables.
- Drag the divider to resize the panes. Select **Sync scrolling** to scroll both panes together.
- In **Review** mode, the preview shows the formatted document with findings underlined. In **Compare** mode, it shows the original and current text formatted side by side.

> [!NOTE]
> The preview never runs HTML or MDX, and it doesn't load images from the web.
