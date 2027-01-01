# Reference

Find keyboard shortcuts, supported files and limits, troubleshooting steps, and privacy information.

## Keyboard shortcuts

These shortcuts work in the **Review** view when you aren’t typing in a field. Press ++Esc++ to leave a field. On a Mac, use Command instead of Ctrl.

| Action | Shortcut |
|---|---|
| Next or previous finding | ++J++ or ++K++ |
| Accept the suggested wording | ++A++ |
| Ignore or restore the finding | ++I++ |
| Edit the change before approving it | ++Enter++ |
| Review and accept all suggested wording | ++Shift+A++ |
| Undo the last accept or ignore | ++Ctrl+Z++ |
| Search findings | ++/++ |
| Switch between Review and Edit | ++E++ |
| Turn Preview on or off | ++P++ |
| Compare with the original text | ++C++ |
| Next or previous change in Compare | ++N++ or ++Shift+N++ |
| Show all shortcuts | ++?++ |

These shortcuts work in every view.

| Action | Shortcut |
|---|---|
| Review content | ++Ctrl+Enter++ |
| Export the main copy of the open file, or the draft in **Create** | ++Ctrl+S++ |
| Bold or italic while you type | ++Ctrl+B++ or ++Ctrl+I++ |

## Supported files and limits

Use the following table to check whether Doc Style Lens can open your file.

| File type | What to know |
|---|---|
| Word (.docx) | Up to 32 MiB, not encrypted and without macros. Signed files have no Word export. Doc Style Lens reviews a Markdown copy of the text. |
| Markdown (.md, .markdown) | UTF-8 encoding. Code, link targets, and HTML are protected and not reviewed. |
| MDX (.mdx) | UTF-8 encoding. Components and expressions are protected and never run. |
| Text (.txt) | UTF-8 encoding. |
| OpenAPI (.yaml, .yml, .json) | UTF-8 encoding. Versions 2.0 and 3.x. Reviewed on the **API files** page. Other YAML and JSON files can't be opened. |

Rules match patterns, not meaning. A review can miss problems, and some findings need your judgment. Check the items under **Check these yourself** in **Coverage**.

## Troubleshooting

### The controls don't respond

Open the file in a recent version of Chrome, Edge, or Safari with JavaScript turned on. A file preview, such as in Finder, shows only a static page.

### A text file doesn't open

Save it with UTF-8 encoding, and open it again.

### An API file doesn't open

The message gives the line where reading stopped. Fix the file, and open it again. If the message says that the file isn't an OpenAPI description, open the main file, which has the `openapi` or `swagger` field.

### Paste or Copy doesn't work

If the browser blocks the clipboard, Doc Style Lens selects the text. Press ++Ctrl+V++ to paste or ++Ctrl+C++ to copy (++Command+V++ or ++Command+C++ on a Mac).

### Accept or Export is unavailable

The text changed after the review. Click **Re-run review** or **Review content**.

### Settings are lost when you reopen the page

Make sure that **Remember settings on this device** is on in **Settings**. Some browsers don't allow saving in private windows.

## Privacy

Reviews run in your browser. Doc Style Lens makes no network requests: it blocks connections to other websites in both the file and the online version. Remembered settings and quiz progress stay in this browser and contain no document text. Quiz questions about your own document are never saved.

Exports can contain your document text, so store and share them as you would the document. If you use the **AI** view, read each request before you copy it to an approved AI chat.

## Independence and trademarks

Doc Style Lens is an independent tool. It isn't affiliated with, sponsored by, or endorsed by Microsoft, Google, or any other style guide publisher. The Microsoft rules summarize the Microsoft Writing Style Guide in this tool's own words and link to the published guide, which remains the authoritative source.

The Google rules are modifications based on the [Google developer documentation style guide](https://developers.google.com/style), work created and shared by Google and used according to terms described in the [Creative Commons 4.0 Attribution License](https://creativecommons.org/licenses/by/4.0/). Entries are selected and shortened, and the examples, suggestions, severities, and quiz questions are this tool's own.

Microsoft, Azure, and other Microsoft product names are trademarks of the Microsoft group of companies. Google and Google Cloud are trademarks of Google LLC. AWS, VMware, and other product and company names are trademarks of their respective owners.
