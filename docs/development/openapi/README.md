# OpenAPI rule book

This folder brings together the rules of all the published feature versions of the OpenAPI Specification: 2.0, 3.0, 3.1, and 3.2. Doc Style Lens uses it to check API files. The checks for each file depend on the version that the file names.

## Contents

| File | Contents |
| --- | --- |
| [FIELDS.md](FIELDS.md) | 38 objects and 262 fields, with the type and the versions of each one |
| [RULES.md](RULES.md) | 379 requirements and pieces of advice, with a link to each version |
| [CHECKS.md](CHECKS.md) | The 71 checks of the specification and the documentation, the 11 checks that give style advice, and the 11 Google rules for API reference text |
| [catalog.json](catalog.json) | The fields and the statements as data |

## Sources

The rule book uses the latest patch release of each version. The project read them in December 2026.

| Version | Release | Source |
| --- | --- | --- |
| 2.0 | 2.0 | https://spec.openapis.org/oas/v2.0.html |
| 3.0 | 3.0.4 | https://spec.openapis.org/oas/v3.0.4.html |
| 3.1 | 3.1.2 | https://spec.openapis.org/oas/v3.1.2.html |
| 3.2 | 3.2.1 | https://spec.openapis.org/oas/v3.2.1.html |

The OpenAPI Specification is copyright of the OpenAPI Initiative, a Linux Foundation project. It’s available under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). RULES.md quotes it.

## How the statements are covered

| Status | Statements | Meaning |
| --- | --- | --- |
| Checked | 145 | One or more checks look for the problem. |
| Checked when the file opens | 4 | The file doesn’t open, or a message appears. |
| Needs a person | 61 | The statement is about meaning, about your server, or about other files. |
| For tools, not for API files | 116 | The statement tells software what to do. |
| Permission or definition | 53 | Nothing can be wrong. |

FIELDS.md is covered separately. Unknown field, Missing required field, and Wrong type of value check every field in it.

## Limits

- A script collected the statements by looking for the words that the specification uses for requirements, such as MUST and SHOULD. It can miss a requirement that’s written without those words.
- The status of each statement is an editorial decision. The project lead hasn’t reviewed the statuses, the wording of the checks, or their severity.
- Checked means that a check exists. A check can still miss a case. The rule library in the app lists the limit of each check.
- Schemas from version 3.1 use JSON Schema draft 2020-12. The checks cover its most common keywords, not all of its rules.
- The Google guide wrote its rules for reference text about code. The project applies them to API files: a method is an operation, and a parameter is also a header or a property. A person hasn’t reviewed that choice or the results.
- The checks don’t open other files that an API file refers to.

## Updates

When a new version of the specification is published, compare its objects and statements with catalog.json. Then update app/openapi-spec.js, app/openapi-check.js, app/baseline/openapi-rules.json, and the files in this folder, and add test cases to app/openapi-check-test.cjs.
