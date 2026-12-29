# Review an API file

Open an OpenAPI file, check every component against the rules of its version, and fix what's missing or wrong.

## Open an API file

The **API files** page has its own document, so the document on the **Review** page stays as it is.

1. Click **API files**.
2. Click **Open file**.
3. Choose a .yaml, .yml, or .json file. The review starts automatically.
4. Check the version next to the file name. The review uses the rules of that version: 2.0, 3.0, 3.1, or 3.2.

To review text that you paste into the page, click **Review file**. To see how the page works, click **Load sample**.

If you open an API file on the **Review** page, it moves to **API files**.

## Choose a component

The list on the left shows every part of the file: API information, servers, tags, paths and their operations, webhooks, schemas, parameters, responses, security schemes, and the other components. The number next to a part is its number of findings.

Select a part to see only its findings and to go to it in the file. To find a part by its name, use **Find a component**. To see everything again, select **All components**.

## Fix the findings

1. Select a finding. It shows what to do and why. **Specification ↗** opens the section for the version that your file uses.
2. If a finding suggests new wording, click **Accept**.
3. If a field is missing, the finding shows the lines to add, with their line numbers and the right indentation. Click the **Add** button, such as **Add description**. The field is added, and the part to replace is selected. Type your text, and then click **Review file**.
4. If something else needs to change, click **Edit here**. The editor opens at the right place. Make the change, and then click **Review file**.
5. If a finding doesn't apply, click **Ignore**.

Text in angle brackets, such as `<When this response is returned>`, is a placeholder. The finding stays until you replace it.

When the list has two or more suggested wordings, the **Accept** button above the list applies all of them. **Undo** takes back the last accepted change or ignored finding.

If the file has an error that stops the review, a message gives the line number.

> [!TIP]
> The keys for moving between findings, accepting, and ignoring are the same as on the **Review** page. See [Keyboard shortcuts](#help/reference/keyboard-shortcuts).

## See what was checked

Select **Checks** to see every check for API files: the ones that found problems, the ones that passed, and the ones that don't apply to the file or its version. The list also counts the objects that were checked.

The checks cover these areas:

- **The specification**. Unknown and missing fields, wrong types and values, broken references, path parameters, responses, examples that don't match their schema, security, and more.
- **The documentation**. Missing descriptions, summaries, and examples. The specification doesn't require most of these.
- **The style of the reference**. Descriptions that only repeat a name, summaries that are long, end with a period, or use different verb forms, and names that don't follow the style of the rest of the file. These checks are advice from Doc Style Lens, not requirements of the specification.
- **The writing**. When **Check the writing** is on, titles, summaries, and descriptions are also reviewed with your style guides and team conventions. To choose them, go to **Settings**.

When **Google** is one of your style guides, API files are also checked against its rules for API reference text. For example, the description of an operation starts with a verb such as *Creates*, the description of a parameter ends with a period, and the description of a true or false value explains both. Some of these findings count a problem in the whole file and appear only once.

> [!IMPORTANT]
> Changing the name of a path, parameter, or property breaks the code that uses it. For an API that's already published, treat the findings about names as advice for the next version.

> [!NOTE]
> The checks don't open other files, call the server, or tell whether a description is true. For schemas in version 3.1 and later, they cover the most common keywords of JSON Schema. Context checks and AI suggestions aren't available for API files.

## Export the API file or a report

Click **Export**, and then choose **API file**, **Findings (CSV)**, or **Full review (JSON)**. The API file keeps its file type. Reports leave out ignored findings.
