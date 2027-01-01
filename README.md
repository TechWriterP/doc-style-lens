<div align="center">

<h1><img src="app/brand/social-preview.png" alt="Doc Style Lens" width="840"></h1>

**Review technical documentation against the Microsoft Writing Style Guide, the Google developer documentation style guide, and your team's conventions, and check OpenAPI files, in your browser, offline.**

[![Verify and publish](https://github.com/TechWriterP/doc-style-lens/actions/workflows/pages.yml/badge.svg)](https://github.com/TechWriterP/doc-style-lens/actions/workflows/pages.yml)
[![Version 2.0.0](https://img.shields.io/badge/version-2.0.0-087c70)](CHANGELOG.md)
[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/license-PolyForm%20Noncommercial-1c3046)](LICENSE.md)
[![Works offline](https://img.shields.io/badge/works-offline-0f7a4f)](#privacy-and-security)

[**Open the app**](https://techwriterp.github.io/doc-style-lens/) · [Download](#get-started) · [User guide](https://techwriterp.github.io/doc-style-lens/#help) · [What's new](CHANGELOG.md)

<img src="docs/images/review.png" alt="The Review view: a sample document with underlined findings on the left, and a findings list on the right with one finding expanded to show a suggested draft, its rule ID, and a link to the guidance.">

</div>

## Why Doc Style Lens

Style guides are long, and style reviews are slow. Doc Style Lens checks a draft in seconds, shows each issue where it occurs, explains the rule behind it, and links to the published guidance. You decide what changes. Nothing is edited until you approve it, and your original file is never modified.

It runs entirely in your browser. There's no account, no server, and no upload: your documents never leave your computer.

## Features

### Review

- Checks **246 rules**: 235 that summarize the Microsoft Writing Style Guide, 10 team conventions, and one for your own product names, kept separate and labeled by source.
- Checks **627 rules** from the Google developer documentation style guide when you select the **Google** guide: 384 word list entries and 243 rules for headings, lists, tables, links, dates, numbers, punctuation, and other topics.
- Reviews OpenAPI files on a separate **API files** page. **82 checks** cover every object in versions 2.0, 3.0, 3.1, and 3.2 of the OpenAPI Specification, find missing descriptions and examples, and point out unclear summaries and inconsistent names. With the **Google** guide, 11 more rules cover the wording of API reference text. When a field is missing, the finding shows the lines to add, and one click adds them.
- Checks the **structure** of a topic on its own tab. Confirm the topic type, such as how-to or concept, to see which sections are there and which ones may be missing. The 16 checks follow the public templates of Microsoft Learn and common practice there.
- Reads **Word (.docx), Markdown, MDX, plain text, and OpenAPI files (YAML or JSON)**. Code, link targets, and the names you protect are never flagged.
- Underlines each finding in the document by severity, Major, Minor, or Suggestion, and lists it with its rule ID, an explanation, and a link to the guidance.
- Recognizes **753 product names** from AWS, Azure, Google Cloud, and VMware, so official names stay intact.
- Runs context checks across passages, such as repeated actions and inconsistent list phrasing.

### Fix, with you in control

- **Accept** a known replacement in one click, or edit a suggested draft before you apply it.
- **Accept all** shows a checklist of every change first, and one step undoes the whole set.
- **Compare** shows every change against the original text, and undoes any single change.
- Coverage lists what was checked, what doesn't apply, and the checks that need your judgment.

### Export

- A **Word copy with tracked changes and comments**, for Word files.
- The revised **Markdown or text**, and reports as **CSV** for tracking and **JSON** for tools.

### Write and customize

- **Create** a new draft in Markdown and rich text side by side, then send it to Review.
- Save **team profiles** that choose conventions, product names, and protected names, and share them as JSON files.
- Choose one or more **style guides** (Microsoft, Google, or both), a technical or general audience, and product-specific terms.
- Add **your product names** and the forms to avoid, such as an old name. Every review finds the wrong forms and offers the correct name.

### Learn

- A searchable **user guide**, an eight-step tour, and a short tour for each view, all built in and available offline.
- A **quiz** with 240 questions, for beginners and advanced writers, about general practices, the Microsoft and Google guides, and OpenAPI. Each answer explains why and links to the rule. It can also ask about your own sentences, based on the findings of a review.
- A **rule library** with what each rule asks for, examples, exceptions, and what the check can miss.

### Optional AI

- Ask an AI chat that your organization approves for a second opinion. Doc Style Lens prepares the request, masks sensitive items, and never connects to an AI service itself. Every AI suggestion still needs your approval.

## Get started

Choose the option that suits you. All three are the same app.

| Option | Best for | How |
| --- | --- | --- |
| **Use it online** | Trying it, or installing it as an app | Open [techwriterp.github.io/doc-style-lens](https://techwriterp.github.io/doc-style-lens/). In Chrome, select **Install** in the address bar to add it as an app that also works offline. |
| **Download the file** | Working fully offline | Download [`docstylelens.html`](app/docstylelens.html) or the [portable ZIP](app/docstylelens.zip) from the [latest release](https://github.com/TechWriterP/doc-style-lens/releases/latest), and open it in your browser. |
| **Run from source** | Contributing | Clone the repository and open `app/docstylelens.html`. See [Development](#development). |

Doc Style Lens is tested in Chrome. It needs a recent browser that supports `DecompressionStream`.

### Review your first document

1. Open the app and select **Load sample document** to see 17 example findings, or paste your text, or select **Open** to open a Word, Markdown, MDX, or text file. For an OpenAPI file, select **API files**.
2. Select an underline or a finding to see why it was flagged.
3. Select **Accept**, edit the suggested draft, or select **Ignore**.
4. Select **Compare** to check every change, then **Export** your copy.

New to the app? Select **Take the tour**, or open **Help** for the full guide.

## Screenshots

| Compare every change | Browse the rule library |
| --- | --- |
| <img src="docs/images/compare.png" alt="Compare mode, showing deleted text struck through in red and inserted text underlined in green on each changed line."> | <img src="docs/images/rules.png" alt="The Rules view, with filters by style guide and topic, a list of rules, and the details of one rule with correct and incorrect examples."> |

**Check the structure of a topic**

<img src="docs/images/structure.png" alt="The Structure tab: a how-to on the left, and its sections on the right, with a suggestion to add prerequisites and the lines to add.">

**Check an OpenAPI file**

<img src="docs/images/api-files.png" alt="The API files page: the components of an API description on the left, the file in the middle, and a finding on the right that shows the description line to add to an operation.">

<details>
<summary>Dark theme</summary>

<img src="docs/images/review-dark.png" alt="The Review view in the dark theme, with a finding expanded to show its Accept, Edit, and Ignore actions.">

</details>

## Privacy and security

- **Your documents stay on your computer.** Reviews, exports, and the user guide all run in your browser.
- **The app can't send data.** A Content Security Policy blocks every network request from the page (`connect-src 'none'`).
- **Nothing is stored except your settings.** Documents and findings are never saved. Settings and team profiles are kept in your browser only while **Remember settings on this device** is on.
- **AI is optional and manual.** You copy a request to an AI chat and paste the reply back. Nothing is sent automatically.

To report a security issue, see [SECURITY.md](SECURITY.md).

## Command line

The same rules run from the command line with Node.js, for scripts and continuous integration. The report is JSON on standard output.

```sh
cd app
node cli.js path/to/topic.md                     # Microsoft and team conventions
node cli.js path/to/topic.docx --microsoft       # Microsoft rules without team conventions
node cli.js path/to/topic.md --guides=microsoft,google   # Both style guides and team conventions
node cli.js path/to/openapi.yaml --api --guides=microsoft,openapi   # An API description
node cli.js path/to/topic.md --context           # Add the context checks
node cli.js path/to/topic.md --organization=organization-profile.example.json
node cli.js --help                               # Every option
```

## Documentation

| For | Read |
| --- | --- |
| Writers | The [user guide](https://techwriterp.github.io/doc-style-lens/#help), which is also the **Help** view in the app. Its source pages are Markdown files in [`app/guide/`](app/guide/). |
| Formats, exports, and every feature in detail | [`app/README.md`](app/README.md) |
| Team profiles | [`app/ORGANIZATION_PROFILES.md`](app/ORGANIZATION_PROFILES.md) |
| Context checks | [`app/CONTEXT_REVIEW.md`](app/CONTEXT_REVIEW.md) |
| How rules are organized | [`docs/development/RULES_ARCHITECTURE.md`](docs/development/RULES_ARCHITECTURE.md) |
| Building and testing | [`docs/development/TESTING.md`](docs/development/TESTING.md) |
| Hosting on GitHub Pages | [`docs/development/PUBLISHING.md`](docs/development/PUBLISHING.md) |
| Release history | [`CHANGELOG.md`](CHANGELOG.md) |

## Development

You need Python 3 and Node.js. No packages need to be installed.

```sh
python3 verify.py          # Rebuild in a temporary folder and run every check
```

After you change a source file, rebuild the release files, then verify:

```sh
cd app && python3 compile.py && cd ..
python3 verify.py
```

`verify.py` runs about 40 test suites, including real-browser checks in Chrome, and confirms that the committed builds match a fresh rebuild. Every push and pull request runs it on GitHub Actions, and every push to `main` that passes publishes the site.

### Project layout

```text
app/                The application: sources, rules, tests, and the built releases
  brand/            The logo, app icons, and the script that draws them
  guide/            The user guide shown in Help, one Markdown file per page
  site/             The online version published to GitHub Pages (generated)
  docstylelens.html The standalone app (generated)
docs/
  development/      Architecture, testing, and publishing guides
  design/           Approved design mockups and the UX audit
  history/          Records from earlier development phases
  images/           Screenshots for this README
verify.py           Build and test everything
```

## Contributing

Bug reports, rule suggestions, and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you start, and follow the [code of conduct](CODE_OF_CONDUCT.md).

## License

Doc Style Lens is free for any noncommercial use under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). You may use, change, and share it for personal, educational, research, charitable, and other noncommercial purposes. For commercial use, contact the maintainer through a [GitHub issue](https://github.com/TechWriterP/doc-style-lens/issues).

The app bundles [Marked](https://github.com/markedjs/marked) ([MIT License](app/MARKED-LICENSE.md)) and [sax](https://github.com/isaacs/sax-js) ([Blue Oak Model License](app/SAX-LICENSE.md)), which remain under their own licenses.

## Independence and trademarks

Doc Style Lens is an independent tool. It isn't affiliated with, sponsored by, or endorsed by Microsoft, Google, or any other style guide publisher. The Microsoft rules summarize the Microsoft Writing Style Guide in this project's own words and link to the [published guide](https://learn.microsoft.com/style-guide/welcome/), which remains the authoritative source. The app doesn't include a copy of the guide.

The Google rules are modifications based on the [Google developer documentation style guide](https://developers.google.com/style), work created and shared by Google and used according to terms described in the [Creative Commons 4.0 Attribution License](https://creativecommons.org/licenses/by/4.0/). Entries are selected and shortened, and the examples, suggestions, and severities are this project's own.

Microsoft, Azure, and other Microsoft product names are trademarks of the Microsoft group of companies. Google and Google Cloud are trademarks of Google LLC. AWS, VMware, and other product and company names are trademarks of their respective owners. They appear only to identify the guides and the products that the checks recognize.
