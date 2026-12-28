# Organization profiles

Phase 8 configures the existing team conventions without changing Microsoft rules, severity, evidence, or the terminology catalog. The built-in Approved software conventions profile retains all ten ORG rules and no additional protected phrases. It is read-only and remains available throughout the session.

## Use a profile

1. Open Settings and go to Team conventions.
2. Select a team profile. Turn conventions on or off with their switches, and add team protected names under Protected names with **Team profile** selected. Changes apply to the session at once and mark an existing review out of date until it is rerun. Unsaved changes are named with "(edited)" or "(unsaved changes)" after the profile name in reports and change records.
3. Click **Save as profile…** and enter a name to keep the built-in conventions with your changes as a custom profile, or **Save profile** to update the selected custom profile. **Discard changes** restores the saved profile. Switching profiles with unsaved changes asks first.
4. Export saves the active configuration as docstylelens-organization-profile.json. Import profile reads one local JSON configuration and applies it. If a custom profile with the same name (compared without case) has different settings, Doc Style Lens lists what would change and asks before it replaces that profile. **Save as profile…** asks in the same way. A different name adds a profile. **Remove profile** asks first. Removal is permanent, including the copy that this browser remembers, so export the profile first if you need it. Approved defaults cannot be overwritten or removed.
5. Export review JSON to retain the exact applied configuration with the findings. Saved profiles are remembered in this browser when **Remember settings on this device** is on in Settings (the default). Export a profile to share it with others or to keep it when that setting is off. No service is used to save profiles.

The session holds the built-in profile and at most 20 custom profiles. Profiles remain available when a new document is opened; review assessments and document change logs retain their existing session-reset behavior. When Remember settings is on, a reload restores the saved custom profiles and the selected profile; unsaved convention edits and names added for this session only are not kept. When it is off, a reload restores only the built-in defaults. Remembered profiles pass the same checks as an imported file, and invalid ones are ignored. Importing an unchanged exported default selects the built-in profile. A modified configuration using the reserved default name is refused.

The conventions apply on top of every selected style guide. Turn all off reviews with the style guides alone; team protected names still apply. On the command line, --microsoft ignores the profile's rules and phrases. Protected names scoped to **This session** remain an explicit review option in either mode.

## Rule and protection behavior

- enabledRules selects from existing ORG-001 through ORG-010. A disabled convention produces no findings, is removed from enabled checks and optional AI requests, and receives Not applicable with Organization profile excluded as its execution reason. Provider and former-name options still apply to enabled cloud conventions.
- Disabling a team convention does not substitute a different wording preference or enable Microsoft-only input-neutral behavior. For example, disabling ORG-001 stops its Click finding while retaining the software profile. Microsoft-only mode remains a separate choice.
- Additional protected phrases use exact, case-sensitive literal matching with the existing word boundaries and Markdown masks. Phrases can suppress Microsoft and team findings. They are not replacement rules and do not establish that the wording is correct. Use narrow product and UI names and inspect coverage.
- Existing protection for labels, code, identifiers, and skipped blocks remains active even if ORG-004 findings are disabled. Organization phrases also constrain writer-approved replacements through the existing masked-span protection. Protection is partial and does not recognize every fact or name.
- Team introduction assessments appear when ORG-005 or ORG-006 is enabled and include only enabled IDs. When both are disabled, contextual review has the six Microsoft assessments.

Selecting, editing, saving, importing, or removing a profile marks an existing review out of date without changing source text; the findings stay visible until the review is rerun, and reports and Word exports wait for that rerun. Pending correction previews, contextual assessments, AI packets, and prepared Word downloads are invalidated. Supported original Word locations remain mapped when source text has not changed. Existing approved-change history remains available; each new approval records the exact organization profile and whether it applied. A profile name is session configuration, not proof of organizational approval.

## File format and CLI

Try [organization-profile.example.json](organization-profile.example.json). The file contains exactly these four properties, and can also contain productTerms:

```json
{
  "version": 1,
  "name": "Product documentation",
  "enabledRules": ["ORG-001", "ORG-002", "ORG-007"],
  "protectedTerms": ["Migration Plan", "Execute Migration"]
}
```

The name must contain 1–80 characters after requiring nonblank text. Unknown fields, unsupported versions, unknown or Microsoft rule IDs, duplicate rule IDs, control characters, nontext phrases, and empty phrases are rejected. There can be at most 100 phrases, each at most 120 UTF-16 code units. Normalized phrases are deduplicated. Imported files and formatted exports must fit within 32 KiB of UTF-8 text. A file that isn't valid JSON is rejected with "The profile file isn't valid JSON. Export the profile again, or fix the file in a text editor." JSON is parsed as data; profile files contain no executable conditions, regular expressions, or replacement code. Severity and new rule definitions are outside this format.

The optional productTerms property lists the organization's product names for ORG-011. Each entry has a name and, optionally, a list of forms to avoid:

```json
"productTerms": [
  { "name": "Contoso Backup", "avoid": ["Contoso Saver", "CB"] },
  { "name": "Contoso Mail" }
]
```

There can be at most 100 names, each with at most 20 forms. Names and forms have 2 to 120 characters on one line. A form can lead to only one name. Names and forms are literal text, never regular expressions. ORG-011 runs whenever a review has product names, so it isn't listed in enabledRules, and **Turn all off** doesn't turn it off. With --microsoft, it doesn't run. A profile without product names is exported with the original four properties. Versions earlier than 1.2.0 reject a profile that contains productTerms.

```sh
node cli.js sample.md --organization=organization-profile.example.json
node cli.js context-sample.md --organization=organization-profile.example.json --context
node cli.js sample.md --organization=organization-profile.example.json --microsoft
```

Without --organization, CLI behavior is unchanged. With --microsoft, a valid supplied profile is recorded with applied false and has no effect on findings or masks. Malformed profiles fail without emitting a review report. Programmatic callers can use OrganizationProfiles.run(input, db, options), supplying organizationProfile; the existing engine API remains unchanged. The optional standalone local-ai.js helper continues to use its existing default profile and does not load custom profile files.

## Report provenance and limits

Review JSON records the full normalized organizationProfile plus applied. Findings CSV appends organizationProfile and organizationProfileApplied columns. A CSV with no findings contains only its header; export JSON for a complete configuration record. Rule status exports identify exclusions but do not embed the entire profile. Writer change logs record the profile at approval time. Native Word findings retain their existing rule provenance; full profile configuration is retained in the JSON report and change log, not in Word package settings.

Profiles are local configurations, kept in the page session or, when Remember settings is on, in this browser's local storage. They are not access controls, signed policy packages, or centrally managed organization settings. They do not add new checks or product terminology records. The Microsoft and team rule inventory has 246 IDs, and a clean report retains the existing coverage limitations.
