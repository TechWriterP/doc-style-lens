# Advanced checks and rules

Run context checks, ask an AI chat for an optional second opinion, see what was checked, and browse the rule library.

## Run context checks

Context checks look across nearby lines for problems that a single rule can't see: repeated procedure introductions, repeated steps, list items phrased differently from the others, and steps that span two screens. They run with every review, and their findings are labeled **Context pattern**.

Each context finding offers a suggested draft that you preview and approve. Nothing changes automatically. To turn off the checks, go to **Settings**, and under **Review options**, turn off **Context checks**.

## Ask AI for a second opinion

Use the optional **AI** view to ask an AI chat that your organization approves for a second opinion. An AI chat can find issues that rules can't, such as unclear references or wordy passages. Doc Style Lens never connects to an AI service. You copy each request and paste the reply.

1. Review the document, and then open the **AI** view.
2. Select a section. Under **Check what will be sent**, read the section as the AI will see it. Code, links, UI labels, and protected names are sent as placeholders. Possible secrets, such as IP addresses and keys, are hidden by default.
3. Choose a **Focus**, such as **Clarity** or **Procedures**.
4. Click **Copy request**, and paste it into your AI chat.
5. Paste the whole reply under **Paste the reply**, and click **Add suggestions**.
6. Click **Review N suggestions** to see them with the other findings. N is the number of suggestions.

> [!IMPORTANT]
> AI suggestions are never accepted in one click. Preview and approve each one, and check facts and meaning yourself. Read the text before you copy it: the check can't find every sensitive fact.

## See what was checked

The **Coverage** view explains the last review.

- The summary says how many rules were checked, how many found issues, and how many weren't checked.
- **Check these yourself** lists checks that no pattern can confirm, such as whether a procedure says what happens at the end. A clean review doesn't cover them.
- **Rules** lists every rule with its result and a link to the guidance.
- **Not reviewed** lists content that was skipped, such as code.

A clean review means that no pattern matched. It doesn't certify that the document follows the style guide.

## Browse the rule library

The **Rules** view lists every rule that Doc Style Lens can check. It starts with the rules of your selected style guides.

- Under **Style guides**, choose whose rules to list: Microsoft, Team, Google, OpenAPI, or Structure. OpenAPI rules apply on the **API files** page, and Structure rules on the **Structure** tab of the **Review** page. The **Compare guides** tab shows where the guides agree and differ.
- Search by title, ID, guidance, or example, or use the filter chips to narrow the list. Press ++/++ to search.
- Select a rule to see its guidance, a flagged and a correct example, when it doesn't apply, and what the check can miss. **Guidance ↗** opens the published guide.
- The fix type shows what to expect: **One-click fix** applies the suggested wording, **Suggested draft** opens the change editor with a draft, and **Needs your judgment** leaves the wording to you.
- **Download rule catalog** saves every rule as CSV or JSON.
