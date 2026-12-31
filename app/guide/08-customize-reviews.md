# Customize reviews

Change review settings, add your product names, protect product names and labels, choose team conventions, and share team profiles.

## Change settings

The **Settings** view shows every setting in one place. The **Reviewing as** line summarizes the settings in effect.

- **Review settings**. Choose one or more style guides, the audience, and the product-specific terms. These are the same choices as **Review settings** in the top bar.
- **Review options**. Turn on **Don't flag former product names** for release notes and history pages, where an old product name is correct. **Context checks** runs the context checks with every review that uses the Microsoft guide.
- **Importing Word files**. Turn on **Include headers, footers, footnotes, and endnotes** to review those parts the next time you open a Word file.

Changing a setting marks the review out of date. Click **Review content** to apply it.

## Add your product names

Add your organization's products so that every review checks how their names are written, with any style guide.

1. In **Settings**, go to **Your product names**.
2. Under **Correct name**, enter the name exactly as your organization writes it, such as `Contoso Backup`.
3. Under **Forms to avoid**, enter wrong or old forms, separated by commas, such as `Contoso Saver, CB`. You can leave this blank, because other capitalization, such as *contoso backup*, is always found.
4. Next to **Add to**, choose **Team profile** to save the name with the team profile, or **This session only** to keep it until you close the page.
5. Click **Add**, and then click **Review content**.

To keep the names after you close the page, [save the team profile](#help/customize-reviews/save-and-share-team-profiles). To add several products at once, paste a list into **Correct name** with one product per line, as in `Contoso Backup = Contoso Saver, CB`.

Each wrong form is a finding, and **Accept** replaces it with the correct name. The review skips code, bold text, web addresses, and text about earlier versions, such as *formerly Contoso Saver*.

> [!TIP]
> If a name is also an ordinary word, such as *Flow*, add the ordinary form, `flow`, to **Protected names**.

## Protect product names and labels

Add the text that the review must never flag or change, such as UI labels.

1. In **Settings**, go to **Protected names**.
2. Next to **Add to**, choose **This session** to keep the names until you close the page, or **Team profile** to save them with the team conventions.
3. Enter a name, and then press ++Enter++. To add several names at once, paste a list separated by commas or line breaks.

Protected names are never flagged or changed.

## Choose team conventions

Team conventions apply on top of every style guide, and they win when a guide disagrees. In **Settings**, under **Team conventions**, each convention shows its guidance, an example, and how many findings it produced in the last review.

- Turn a convention on or off with its switch. The change applies at once.
- Click a findings count to open the findings for that convention in **Review**.
- To review with the style guides alone, click **Turn all off**.

Team conventions are separate from the style guides. Turning one off never changes a guide's rule.

## Save and share team profiles

A team profile saves your choice of conventions, your product names, and your protected names. The bar at the bottom of **Settings** shows the profile in use and whether it has unsaved changes.

- **Save as profile…** saves your choices under a new name. **Save profile** updates the selected profile.
- **Discard changes** returns to the saved profile.
- **Export profile** saves the profile as a JSON file, so you can share it. **Import profile** opens a profile file that someone shared with you.
- **Remove profile** deletes the selected profile. Export it first if you might need it again.

The built-in profile, Approved software conventions, can't be changed or removed.

## Remember settings on this device

**Remember settings on this device** is on by default. It keeps your style guides, review options, theme, editor layout, saved team profiles, and quiz progress in this browser, so they're available the next time you open Doc Style Lens. It also remembers whether you've seen the tour.

Your documents, findings, and decisions are never stored. Turn off the setting to remove the saved settings from this browser.
