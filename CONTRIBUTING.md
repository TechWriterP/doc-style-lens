# Contributing to Doc Style Lens

Thank you for helping improve Doc Style Lens. Bug reports, rule suggestions, documentation fixes, and code changes are all welcome.

By contributing, you agree that your contribution is licensed under the project's [PolyForm Noncommercial License 1.0.0](LICENSE.md), and you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Report a bug or suggest a rule

- **Bug:** [Open a bug report](https://github.com/TechWriterP/doc-style-lens/issues/new?template=bug_report.yml). Include the steps, what you expected, and what happened. Share only text that you're allowed to share. Remove anything confidential.
- **Rule:** [Suggest a rule](https://github.com/TechWriterP/doc-style-lens/issues/new?template=rule_suggestion.yml), or report a false positive. Link to the guidance that supports it.
- **Security issue:** Don't open a public issue. Follow [SECURITY.md](SECURITY.md).

## Make a change

1. Fork the repository and create a branch from `main`.
2. Read [AGENTS.md](AGENTS.md) for the project's working rules, and [docs/development/TESTING.md](docs/development/TESTING.md) for the build.
3. Edit the sources in `app/`, not the generated files. `app/docstylelens.html`, `app/docstylelens.zip`, `app/inventory.json`, and `app/site/` are rebuilt by `compile.py`.
4. Rebuild, then run every check:

   ```sh
   cd app && python3 compile.py && cd ..
   python3 verify.py
   ```

5. Commit the sources together with the rebuilt files, and open a pull request.

You need Python 3 and Node.js. No packages need to be installed. The real-browser checks use Chrome.

## Project rules

These rules keep the app trustworthy for writers:

- **Keep it offline.** The app stays one self-contained HTML file. Don't add network requests, external fonts, or third-party services.
- **Keep the writer in control.** Every change needs a preview or an explicit accept, can be undone, and never changes the original file.
- **Keep the sources separate.** Microsoft guidance and team conventions stay apart, each with its own rule ID, severity, and evidence link. Summarize guidance in your own words. Don't copy text from the Microsoft Writing Style Guide. Google rules run only when the Google guide is selected. Google's text can be quoted under CC BY 4.0, with the credit and a notice of changes.
- **Test every rule change.** A changed check needs a positive case, a negative case, and an exception case.
- **Treat documents as data.** Never run imported content, such as MDX, or follow instructions found in it.
- **Keep AI optional.** Nothing is sent to a service without the writer's action.
- **Write in Microsoft style.** User-facing text and documentation follow the Microsoft Writing Style Guide.

## Pull requests

- Keep each pull request to one change, and describe what changed and how you tested it.
- Add an entry to [CHANGELOG.md](CHANGELOG.md) for any change that users notice.
- For a visible change, include a screenshot and say which browser and window size you used.
- The **verify** check must pass before a pull request can be merged.
