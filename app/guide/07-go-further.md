# Advanced checks and rules

Run context checks, ask an AI chat for an optional second opinion, see what was checked, browse the rule library, and check your knowledge.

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

## Check your knowledge

The **Quiz** view has short questions for writers who want to learn or refresh a topic: general practices, the Microsoft Writing Style Guide, the Google developer documentation style guide, and the OpenAPI Specification. Each topic has 30 beginner questions and 30 advanced ones. Advanced questions cover exceptions, rules that seem to conflict, and decisions that need judgment.

1. Next to **Level**, click **Beginner** or **Advanced**.
2. Under a topic, click **Start a quick check**. A check has ten questions, and those you haven't answered yet come first.
3. Choose an answer, or select the word or line that has a problem, and then click **Check answer**.
4. Read the explanation. To learn more, click the name of the rule to open it in **Rules**, or click **Published guidance ↗**.
5. After the last question, see your score and what to study next.

### Learn from my document

After you review a document, you can answer questions about your own sentences. The app makes them from the findings that are still open in **Review**, one for each rule and up to ten at a time.

1. In **Review**, open and review a document.
2. In **Quiz**, under **Learn from my document**, click **Start with my document**.
3. Answer each question. To see the finding in your document, click **Show in Review**. To return to the question, click **Quiz**.
4. If a finding isn't right for your text, select **Don't count this question**.

These questions come from automatic checks, and nobody has reviewed them. They cover the Microsoft and Google guides, but not team conventions or API files. They don't change your document, and they're never saved.

### Practice and progress

To try the questions that you missed, click **Practice my mistakes**. The list has questions from both levels. A question leaves the list when you answer it correctly.

Your progress stays in this browser, and nobody else sees it. To delete it, click **Reset progress**. The questions follow the published guides, not your team conventions, so an answer can differ from what your team prefers.
