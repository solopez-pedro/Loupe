# Persistent Project Memory Module

## 1. The Problem It Solves

An agent has no memory across sessions. Every time a new thread opens, the model rediscovers the project from scratch: it repeats decisions already made, contradicts prior agreements, regenerates existing components, reintroduces eradicated patterns, and re-asks questions the user already answered.

The consequence is not merely slowness. It is **drift**: two separate sessions produce two different interpretations of the same project, and the codebase accumulates incompatible layers.

Memory cannot live in the model. It lives in the repository.

---

## 2. Guiding Principle

> **The agent forgets. The project remembers.**

All knowledge that must survive a session is written into a versioned file in the repository, in plain text, readable by both humans and agents. If it is not written down, it does not exist: it is not assumed, not remembered, and not inherited.

A memory file is not decorative documentation. It is a mandatory read contract before writing code and a mandatory write contract after completing a unit of work.

---

## 3. Mandatory Structure

```
AGENTS.md                  # Project contract for any agent (root)
HANDOFF.md                 # Session log, append-only (root)
DESIGN-SPEC.md             # Visual specification approved at the Hard Gate (root)
docs/memory/
  decisions.md             # Decisions costly to reverse (lightweight ADR)
  components.md            # Inventory of reusable components
  glossary.md              # Client domain vocabulary
  open-questions.md        # Pending decisions and their status
  known-issues.md          # Known defects with reproduction steps
  archive/
    handoff-YYYY.md        # Older logs outside the active window
```

Each file is created with its header and purpose during the first session, even if empty. A missing file is a signal that the project was never initialized, not permission to improvise.

### 3.1 Minimum Contents per File

| File | What it contains | What it never contains |
| :--- | :--- | :--- |
| `AGENTS.md` | Stack, package manager, build/test/lint commands, naming conventions, forbidden paths | Personal preferences, credentials |
| `HANDOFF.md` | One entry per unit of work with six fixed fields (§6) | Conversation dumps, pasted code |
| `DESIGN-SPEC.md` | Approved art direction, tokens, typography, layout decisions | Discarded drafts |
| `decisions.md` | Lightweight ADR per costly-to-reverse decision (§7) | Trivial decisions or ones already obvious in code |
| `components.md` | Name, path, variants, and where each component is used | Copies of component source code |
| `glossary.md` | Client domain terms and their exact meaning | Synonyms invented by the agent |
| `open-questions.md` | Question, decision owner, status, date | Already-resolved questions (they are closed, not accumulated) |
| `known-issues.md` | Defect, reproduction steps, severity, status | Feature wishlists |

---

## 4. Read Protocol (Before Writing Code)

The order is fixed and must not be altered:

1. `AGENTS.md` — how work is performed in this project.
2. `HANDOFF.md` — the **last three entries**, not the entire file.
3. `DESIGN-SPEC.md` — what was visually approved.
4. `docs/memory/decisions.md` — what was already decided and must not be relitigated.
5. `docs/memory/components.md` — what already exists and must be reused.
6. `docs/memory/open-questions.md` — what is pending human decision.

**Blocking rule:** Do not start Phase 3 (Art Direction) or Phase 6 (Development) without reading this sequence. If a file does not exist, create it empty with its header before continuing; never skip this step.

**Conflict rule:** If memory contradicts the user's current request, the user wins, and the contradiction is recorded as a new entry. Memory is never used to refuse a user's requested change; it is used to avoid repeating work or reintroducing defects.

---

## 5. Write Protocol (After Each Unit of Work)

A unit of work is a coherent, verifiable change—not a single touched file.

| When | What to write |
| :--- | :--- |
| When closing a unit of work | An entry in `HANDOFF.md` with the six fields from §6 |
| When making a decision costly to reverse | An ADR in `decisions.md` (§7) |
| When creating or modifying a component | Its record in `components.md` |
| When discovering a domain term | Its definition in `glossary.md` |
| When opening or closing a pending decision | A line in `open-questions.md` |
| When finding an unresolved defect | A record in `known-issues.md` |

Writing happens **before** declaring work finished. Work without a memory entry is incomplete, even if the code works.

---

## 6. `HANDOFF.md` Entry Format

```md
## 2026-02-14 · Session 12
**Objective:** Live numeric formatting in checkout.
**Changes:** `components/amount-input.js` (new), `checkout.html`, `styles/tokens.css`.
**Decisions:** Thousands separator derived from `Intl.NumberFormat(locale)`; see ADR-007.
**Verification:** `npm test` ✅ · `npm run audit:screen` ✅ (4/4 viewports) · `npm run lint` ✅
**Pending:** Server-side validation of raw amount.
**Risk:** none
```

Format rules:

* Absolute date `YYYY-MM-DD`. Never "yesterday", "last week", or "recently".
* All six fields are mandatory. If a field does not apply, write `N/A`; do not omit it.
* `Verification` cites commands and their actual output. Never write "✅" without having executed the command.
* `Risk` uses the project's scale (`none` or the risk item with its rationale).
* Paths are always relative to the repository root.

---

## 7. Lightweight ADR Format

```md
### ADR-007 · Locale-derived thousands separator
- **Date:** 2026-02-14
- **Status:** accepted
- **Context:** Checkout displayed raw `20000` and the user had to count zeros.
- **Decision:** Group digits live using the document locale's separator on the digit string while preserving caret position.
- **Consequences:** Payload submits raw digits. `type="number"` is ruled out. Requires server-side validation.
- **Rejected alternatives:** `toLocaleString()` without a locale (inconsistent formatting across browsers).
```

Write an ADR when reversing a decision would cost more than documenting it: library choice, data format, token schema, rendering strategy, API contract. Do not write an ADR for renaming a variable.

---

## 8. Hygiene Rules

* **Append-only.** A past entry is never rewritten. Correct it with a new entry that supersedes and names it.
* **No secrets.** Never store credentials, tokens, connection strings, or real users' personal data.
* **No generated code.** Record paths, decisions, and contracts—never copies of files that already live in the repository.
* **Bounded.** `HANDOFF.md` retains the last 20 sessions; older ones move to `docs/memory/archive/handoff-YYYY.md`.
* **One entry per unit of work**, not per modified file.
* **No duplication.** If a fact already lives in `DESIGN-SPEC.md` or in code, memory references it rather than copying it.
* **Readable without context.** Any agent opening the file must understand the entry without having participated in the session.

---

## 9. What Memory Is Not

| Anti-pattern | Why it fails | What to use instead |
| :--- | :--- | :--- |
| Dumping conversation history | Unreadable, grows unbounded, carries noise | Six-field entry in `HANDOFF.md` |
| Duplicating the README | Two diverging sources of truth | `AGENTS.md` for agents, README for users |
| Logging every touched file | Noise without decisions | One entry per unit of work |
| Storing component source code | Drifts out of sync with the repository | Path and contract in `components.md` |
| Writing "pending: review" | Not actionable | Specific question with an owner in `open-questions.md` |
| Relying on model memory | Does not persist across sessions | Versioned file |

---

## 10. Integration with the 10-Phase Operational Workflow

| Phase | Memory usage |
| :--- | :--- |
| **Phase 1 — Discovery** | Execute the full read protocol (§4). If the project has no memory yet, initialize the structure (§3). |
| **Phase 3 — Art Direction** | Write the approved direction into `DESIGN-SPEC.md` before implementing. |
| **Phase 5 — System Design** | Record approved tokens in `DESIGN-SPEC.md` and reference them from `components.md`. |
| **Phase 6 — Development** | Register every new or modified component in `components.md`. |
| **Phase 9 — Anti-AI Audit** | Verify the interface does not reintroduce defects listed in `known-issues.md`. |
| **Phase 10 — Validation & Delivery** | Write the `HANDOFF.md` entry, close resolved questions, and update `known-issues.md`. |

---

## 11. Acceptance Checklist

- [ ] `AGENTS.md` exists and declares stack, commands, and conventions.
- [ ] `HANDOFF.md` has an entry for the current session with all six fields completed.
- [ ] Every `Verification` field cites executed commands with their actual results.
- [ ] Every costly-to-reverse decision has an ADR in `decisions.md`.
- [ ] `components.md` lists reusable components with paths and variants.
- [ ] `open-questions.md` contains only genuinely pending decisions.
- [ ] `known-issues.md` reflects open defects with reproduction steps.
- [ ] No memory file contains secrets or personal data.
- [ ] `HANDOFF.md` is within its 20-session window and older entries are archived.
- [ ] No past entry was rewritten.

---

## 12. Relationship with Native Runtime Memory

Some agent environments offer built-in persistent memory (memory MCP servers, vector databases, observation stores). That capability **complements** this module; it never replaces it.

| Aspect | Repository memory (this module) | Native runtime memory |
| :--- | :--- | :--- |
| **Source of truth** | Yes | No |
| **Portability** | Any agent, any tool | Only the runtime that supports it |
| **Reviewable in a pull request** | Yes | No |
| **Survives a tool switch** | Yes | No |
| **Query speed** | File read | Index or semantic search |

Coexistence rules:

* **Nothing lives only in native memory.** If a fact matters, write it to the repository as well. Native memory is an index, not a primary store.
* **Native memory is rebuilt from the repository**, never the reverse. On conflict, the versioned file wins.
* **Never store secrets** in either one.
* **Native memory is not authorization.** Remembering a preference does not authorize a destructive action, deployment, or expenditure.

---

## 13. Symptoms and Solutions Matrix

| Observed symptom | Cause | Solution |
| :--- | :--- | :--- |
| The agent "forgot" a decision from the previous session | Memory was not written or not read | Read protocol §4 and write protocol §5 |
| Two sessions produce different components for the same purpose | `components.md` empty or outdated | Register every component upon creation |
| The agent reimplements something that already existed | Did not read `components.md` | Mandatory read before Phase 6 |
| A previously fixed defect is reintroduced | `known-issues.md` does not reflect current status | Update status upon fixing |
| `HANDOFF.md` grows unreadable | Missing window or archive | 20-session window + `archive/` |
| Memory contradicts the user | Treated as authority instead of context | User wins; record the contradiction |
| The agent claims "verified" without evidence | `Verification` field lacks commands | Always cite the command and actual output |
