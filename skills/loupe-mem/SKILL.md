---
name: loupe-mem
description: >-
  Initializes and maintains Loupe persistent repository memory (AGENTS.md,
  append-only HANDOFF.md with 6 mandatory fields, DESIGN-SPEC.md, docs/memory/
  ADRs, component registry, glossary, open questions, known issues) and writes
  plain-language final handoff reports for non-technical stakeholders. Use when
  setting up project memory, closing a work unit, writing an ADR, or summarizing
  completed work clearly. Don't use for visual design, coding new UI, or running
  Anti-Slop/WCAG audits (use loupe or loupe-audit).
version: 1.2.0
author: solopez-pedro
license: MIT
---

# SKILL: Loupe Memory & Plain-Language Handoff (`/loupe-mem`)

*The agent forgets; the project remembers.* This skill manages versioned repository memory and plain-language final handoffs per `../../references/agent-memory.md` and `../../references/plain-language-reporting.md`.

## 1. Memory Initialization (New or Incomplete Project)

If memory files are missing, initialize them without overwriting prior work (you can run `node <loupe-path>/scripts/install.js --init-memory --dest <repo>` or create them manually):

* `AGENTS.md` — stack, build/test/audit commands, conventions, and protected paths.
* `HANDOFF.md` — *append-only* session log (20-session rolling window; archive older entries in `docs/memory/archive/handoff-YYYY.md`).
* `DESIGN-SPEC.md` — approved art direction, tokens, and layout architecture.
* `docs/memory/decisions.md` — lightweight ADRs for decisions costly to reverse.
* `docs/memory/components.md` — reusable component registry (path, variants, usage; never paste code).
* `docs/memory/glossary.md` — exact client/domain terminology.
* `docs/memory/open-questions.md` — genuinely pending decisions only (with owner and date).
* `docs/memory/known-issues.md` — open defects with reproduction steps and severity.

## 2. Work Unit Closure Protocol

Before declaring a task complete:

1. **Append an *append-only* entry to `HANDOFF.md`** (never rewrite prior entries) with the **6 mandatory fixed fields** and absolute date `YYYY-MM-DD`:
   * **Objective:** what problem was solved.
   * **Changes:** repository-relative file paths.
   * **Decisions:** choices made or ADR references.
   * **Verification:** commands actually run and their real outcomes (never write `✅` without executing them).
   * **Pending:** concrete next steps or `N/A`.
   * **Risk:** `none` or a short description with rationale.
2. **Update `docs/memory/`:** record ADRs in `decisions.md`, new/modified modules in `components.md`, close resolved items in `open-questions.md`, and update `known-issues.md`.
3. **Hygiene:** zero secrets, zero tokens, zero raw chat dumps, zero pasted generated code.

## 3. Plain-Language Final Report (`../../references/plain-language-reporting.md`)

When replying to the user (unless they explicitly requested technical detail):
* Include all **4 mandatory blocks**: (1) what is ready, (2) what they can do now, (3) how to verify it, (4) what remains open.
* If work spanned more than 3 stages, present it as a **timeline** (*before → now → next* or numbered progression with visible outcomes).
* Keep code blocks, internal file/function/library names, and unexplained acronyms out of the main summary.
