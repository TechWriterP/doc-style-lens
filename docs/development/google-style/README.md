# Google style guide catalog

This folder lists the rules in the [Google developer documentation style guide](https://developers.google.com/style). It's the source for the Google checks in Doc Style Lens.

The **Google** style guide setting checks 384 of the 600 word list entries and 364 of the 905 topic rules. 11 of them are about API reference text and run only on OpenAPI files. The checks are in [google-words.json](../../../app/baseline/google-words.json), [google-rules.json](../../../app/baseline/google-rules.json), and [google-topics.js](../../../app/google-topics.js). The checks for API files are in [api-style-rules.json](../../../app/baseline/api-style-rules.json) and [openapi-style.js](../../../app/openapi-style.js). The app doesn't read the files in this folder.

The catalog was made from the guide as published on December 25, 2026.

## What the app checks

Every topic rule in [RULES.md](RULES.md) has a status in its **In the app** column:

| Status | Topic rules | Meaning |
| --- | --- | --- |
| Checked | 254 | The app has a check with the same ID. |
| Covered | 110 | Another check finds the problem, such as a word list entry or a rule on another page that says the same thing. |
| No | 541 | The app doesn't check the rule, and the column gives the reason. |

The reasons are as follows:

| Reason | Topic rules |
| --- | --- |
| Needs a person's judgment | 183 |
| A pattern would flag too much correct text, or miss most problems | 143 |
| Concerns code samples, commands, or code comments | 65 |
| Concerns site design, HTML, or CSS | 64 |
| Depends on the meaning of the text | 47 |
| Concerns markup or spacing that the app doesn't review | 21 |
| Needs the product, its UI, or other documents | 15 |
| Allows something, so there's nothing to flag | 3 |

A check finds only some forms of a problem. **What this check can miss** in the rule library states the limit of each one.

## Files

- [RULES.md](RULES.md): 905 rules from the topic pages.
- [WORDS.md](WORDS.md): 600 entries from the word list.
- [catalog.json](catalog.json): the same rules and entries as data, with word list examples, example names and domains, file type names, and the sections that have no rule of their own.

## Check types

The check type is an estimate of how the app could find a problem. It can change when a check is built.

| Check type | Meaning | Topic rules | Word list |
| --- | --- | --- | --- |
| Automatic | A pattern can find it. | 310 | 335 |
| Contextual | A pattern can find candidates, and a person decides. | 348 | 107 |
| Judgment | Only a person can decide. | 183 | 158 |
| Site | It concerns HTML, CSS, or site design that the app doesn't see. | 64 | 0 |

## Differences from the current rules

In 75 entries, Google agrees with a rule that the app already has. The following entries differ. They're the differences found so far, and building the checks might reveal more.

| Google entry | Google guidance or term | Current rule | Current guidance |
| --- | --- | --- | --- |
| GDSG-RULE-0270 | Italicize a new term on first mention when you define it right away. Don't use bold or quotation marks. | MSWSG-RULE-0036 | Use sentence case and bold for a defined term. |
| GDSG-RULE-0323 | After a run-in heading that ends with a colon, start the text with a lowercase letter. After a period, start it with a capital. | MSWSG-RULE-0039 | Capitalize the definition and end it with a period. |
| GDSG-WORD-0098 | click | MSWSG-WORD-0001 | Use click for mouse-specific actions only. |
| GDSG-WORD-0135 | data center | MSWSG-WORD-0049 | Write “datacenter” in this form when referring to the documented concept. |
| GDSG-WORD-0201 | filename | MSWSG-WORD-0015 | Use two words in prose. |
| GDSG-WORD-0363 | multi-tenancy | MSWSG-WORD-0118 | For tenant architecture, prefer “multitenant” over “multi-tenant” in the illustrated context. |
| GDSG-WORD-0368 | native | MSWSG-WORD-0112 | For a technical audience, prefer “cloud-native application” over “cloud-born application” in the illustrated context. |
| GDSG-WORD-0527 | timestamp | MSWSG-WORD-0063 | Write “time stamp” in this form when referring to the documented concept. |
| GDSG-WORD-0578 | webmaster, web master | MSWSG-WORD-0145 | Use “webmaster” in ordinary web terminology. |
| GDSG-WORD-0590 | whitespace | MSWSG-WORD-0067 | Write “white space” in this form when referring to the documented concept. |

## Coverage

- An AI assistant read all 67 topic pages and the full word list.
- Every section of the topic pages has a rule or a recorded reason for having none, except in *What's new*. That page is a change log. Only its recent entries were read, and it isn't a source of rules.
- Every instruction sentence was compared with the catalog by a script, and the AI assistant reviewed the weak matches. A person hasn't checked the catalog yet.

## License

The catalog is adapted from work that Google shares under the [Creative Commons Attribution 4.0 License](https://creativecommons.org/licenses/by/4.0/). Topic rules are shortened and reworded. Word list guidance keeps Google's text without its formatting. IDs, check types, and relations to other rules are additions. Google doesn't endorse this project.
