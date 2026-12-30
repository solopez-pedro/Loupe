# Final Communication Module: How to Explain Completed Work

## 1. The Problem It Solves

The person who requested the work almost never reads the code. They read the result. If the final report talks about components, tokens, endpoints, or commits, that person cannot verify anything and ends up either trusting blindly or asking for another explanation.

A technical report aimed at a non-technical reader is not rigor: it is noise. And noise erodes the trust that real work should build.

---

## 2. Guiding Principle

> **The person does not want to know how you built it. They want to know what changed for them.**

The final report answers three questions, in this order:

1. What is ready?
2. What can I do now that I could not do before?
3. What is still left, or what do I need to decide?

Everything else is optional and goes at the end.

---

## 3. The Ten-Year-Old Test

Before sending the report, put every sentence through this test: **would a ten-year-old who knows nothing about computers understand it?**

If a sentence needs a glossary, rewrite it. Do not explain the technical term—translate it into its visible outcome.

| Don't say | Say instead |
| :--- | :--- |
| "I refactored the checkout component" | "I cleaned up the payment screen under the hood. It works the same, and now it's easier to update." |
| "I added input validation" | "The amount box now stops you from typing letters." |
| "I migrated values to design tokens" | "I unified the colors and sizes so every page looks consistent." |
| "I added a search endpoint" | "The search bar now actually finds what you type." |
| "I fixed the horizontal overflow" | "Nothing spills off the side of the screen on mobile anymore." |
| "I implemented lazy loading" | "Images now load as you scroll down, so the page opens faster." |
| "The form has error handling" | "If something goes wrong when submitting, it now tells you what happened instead of staying silent." |
| "I deployed it" | "It's live now. You can see it at the link." |

Forbidden words in the final report unless the user used them first: *component, token, endpoint, API, commit, repository, deploy, refactor, migration, cache, responsive, CSS, HTML, JavaScript, function, class, variable, database, server, bundler, dependency*.

If one of those words is unavoidable, explain it in plain language in parentheses the first time, and do not use it again.

---

## 4. Mandatory Report Structure

Five blocks, in this order. The first four are mandatory; the fifth is optional.

### Block 1 — What is ready
A single sentence. Zero jargon. It is the first thing the person reads and should be enough for them to know their problem is solved.

> *"You can now type an amount and see it formatted with thousands separators from the very first digit."*

### Block 2 — What you can do now
A list of concrete actions, in second person, using usage verbs rather than implementation verbs.

> *"Now you can:*
> *• Type 20000 and see it as 20,000 while you type.*
> *• Fix a digit in the middle without the cursor jumping.*
> *• Paste an amount copied from somewhere else and have it format cleanly."*

### Block 3 — How to check it yourself
Numbered steps, no code, no file paths. The person should be able to verify it in under a minute.

> *"To try it out:*
> *1. Open the payment page.*
> *2. Type 20000 in the amount box.*
> *3. You should see 20,000."*

### Block 4 — What's left or needs a decision
If nothing remains, say so explicitly: *"Nothing is left pending."* Never omit this block, because its absence reads like unfinished work.

If there is an open decision, phrase it as a closed question with concrete options.

### Block 5 — Technical details (optional, at the end)
Only if the person asked for it or works with someone technical who will read it. Separate it with a clear heading: *"For anyone who needs the technical details"*. Never mix it into the earlier blocks.

---

## 5. Timeline for Multi-Step Work

When the work took more than three steps, a flat list of changes is hard to follow. A walkthrough is not.

### 5.1 Before / Now / Next Format

```
Before:   you typed 20000 and had to count the zeros by hand.
Now:      you type 20000 and see 20,000 right away.
Next:     the system still needs to save that amount. I'll do that in the next step.
```

### 5.2 Numbered Walkthrough Format

```
1. Checked what was already there   → found 3 buttons that did nothing.
2. Fixed them one by one            → each one now opens what it promises.
3. Tested on phone, tablet, and PC  → everything looks right on all three screens.
```

### 5.3 The Arrow Rule
Write each step as **action → visible consequence**. The action states what was done; the consequence states what the person notices. Any step without a visible consequence is left out.

---

## 6. Absolute Prohibitions

* **Never include code blocks** in the final report unless explicitly requested.
* **Never name files, functions, libraries, or commands** as part of the main explanation.
* **Never say "implemented correctly"** or "everything works." State what the person can do now.
* **Never claim something is tested without having tested it.** If it was not tested, say: *"I couldn't test this on a real phone."*
* **Never hide what failed.** Report a failure in the same plain language: *"The download button still doesn't work; I've noted it down."*
* **Never use unexpanded acronyms** (API, CMS, SEO, CDN, DNS). If they appear, explain them in one line.
* **Never send a one-line report** when there were changes the person should know about.

---

## 7. Length and Format

| Situation | Length | Format |
| :--- | :--- | :--- |
| Single targeted change | 3 to 6 lines | Result sentence + how to test it |
| Several related changes | 8 to 15 lines | All 4 mandatory blocks |
| Multi-stage work | Up to 20 lines | Timeline + blocks |

Writing rules:

* One idea per line. No long paragraphs.
* Bullets for lists of actions; numbers only for steps executed in order.
* Bold only on the headline result, never on every line.
* Tables only for comparisons (before / now).
* No decorative emojis. A ✅ or ⚠️ only when it carries real information.

---

## 8. Comparative Example

### Incorrect report

> *"I implemented number formatting in the AmountInput component using Intl.NumberFormat with the document locale, preserving caret position via a preceding-digit count. I also added sanitization on beforeinput and paste to restrict the numeric domain. Tests pass and the build is clean."*

Problems: talks about implementation, names functions, assumes the reader knows what a caret and a build are, and never says what they can actually do.

### Correct report

> **You can now type an amount and see it formatted with thousands separators from the very first digit.**
>
> Now you can:
> • Type 20000 and see it as 20,000 while you type.
> • Fix a digit in the middle without the cursor jumping.
> • Paste an amount copied from somewhere else and have it format cleanly.
> • Type letters in that box and have them blocked automatically.
>
> To try it out:
> 1. Open the payment page.
> 2. Type 20000 in the amount box.
> 3. You should see 20,000.
>
> Nothing is left pending.

---

## 9. Two Audiences, Two Registers

The same work is documented twice, and the two are never mixed:

| Audience | File | Register | Content |
| :--- | :--- | :--- | :--- |
| **Another agent** (future session) | `HANDOFF.md` (`references/agent-memory.md`) | Technical and precise | Paths, decisions, commands executed, risks |
| **The person who asked** | The reply message | Simple and concrete | Outcome, available actions, how to test it, what remains |

Copying a human report into `HANDOFF.md` leaves the next agent without usable details. Copying a technical log entry into the reply leaves the requester understanding nothing. Both are mistakes.

---

## 10. Integration with the Operational Workflow

* **Phase 10 (Validation and Delivery):** The plain-language final report is part of the deliverable, not an optional afterthought. Work without an understandable report is incomplete.
* **Phase 9 (Anti-AI Audit):** Interface copy is reviewed under the same standard: if a message on the site isn't immediately clear, it is a defect.
* **When something fails:** Failure reports follow the exact same rules. Explain what happened, what it means for the person, and what will happen next—without stack traces or raw error codes.

---

## 11. Acceptance Checklist

- [ ] The first block states the outcome in a single jargon-free sentence.
- [ ] There is a list of actions the person can perform now.
- [ ] There are numbered verification steps with no code or file paths.
- [ ] The pending-items block is present and explicit (or states "nothing is left pending").
- [ ] No word from the forbidden list appears untranslated.
- [ ] There are no code blocks in the main report.
- [ ] If there were more than three steps, a timeline is included.
- [ ] Anything that failed or could not be tested is stated clearly.
- [ ] Technical details, if included, are separated at the end.
- [ ] The person could repeat what was done in their own words after reading it.
