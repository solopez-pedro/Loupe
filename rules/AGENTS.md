---
description: Non-negotiable WebAtelier v3.0.0 Unslop UI, visual craft, Spatial Studio Glass, accessibility, and project memory guardrails applied when the WebAtelier plugin is active.
---

# WebAtelier Guardrails (Active Plugin Rules)

These non-negotiable invariants apply to all web/UI work when the WebAtelier plugin is enabled:

1. **Hard Gate & Study Real Apps before production UI code:** Read project memory first (`AGENTS.md`, last 3 entries of `HANDOFF.md`, `DESIGN-SPEC.md`, `docs/memory/`), study real app conventions for standard flows, and obtain user approval before large UI rewrites.
2. **Optical Craft, Spatial Studio Glass & Single Top-Left Light Source:**
   - Convex surfaces use top-left specular highlights (`inset 0 1px 0`) + neutral multi-stop downward-right shadows; concave cavities use top-left inset shadows + subtle bottom catch-light.
   - Floating glass uses all 4 physical Liquid Glass layers, never flat `opacity`-only glass; strict concentric radii `R_inner = max(4px, R_outer - padding)`.
   - Atmospheric dissolved headers require an Atmospheric Contrast Scrim (`>= 4.5:1` WCAG AA); floating docks keep active icons solid-filled and inactive icons 1.5px stroke with `>= 44×44px` targets and single-DOM navigation.
3. **Anti-Slop v3.0 Prohibitions (`CRITICAL_REJECT` / `HIGH`):**
   - Never apply `background-clip: text` or gradients to headings (`H1–H6`), outward saturated neon glows, emojis as heading iconography, or `"AI-Powered"` badges above `H1`.
   - **Never nest modals:** resolve sub-flows inline instead of stacking dialogs.
   - **No colored left borders:** forbid decorative chromatic `border-left >= 3px` on cards/list rows (editorial `blockquote` and neutral `1px` timelines exempt).
   - **Delete extra text, plain copy & 2-round Subtractive Pass:** cut obvious helper copy, greetings (*"Welcome back"*), promotional fluff (*"Let's go!"*), and vanity KPIs before QA.
   - **Badges for exceptions & full-row clickable:** reserve status pills for exceptions/alerts only; make navigable list rows clickable end-to-end (forbid tiny `"View"`/`"Ver"` action links).
   - **CLS = 0 & one skeleton:** declare explicit `width`+`height` or `aspect-ratio` on all media/embeds; never flash empty states before async resolution and use one exact-geometry skeleton respecting `prefers-reduced-motion`.
   - **Zero Dead UI & zero visual drift:** forbid `<a href="#">` without real handler/target, `javascript:void(0)`, and hardcoded token hex duplicates outside `:root`.
4. **Universal Ergonomics & WCAG 2.2 AA:**
   - Verify WCAG 2.2 AA contrast (`>= 4.5:1` text, `>= 3:1` UI) in light and dark modes (alpha-composited on translucent surfaces).
   - Touch targets `>= 44×44px`, `100dvh` fallback alongside `100vh`, `:hover` guarded inside `@media (hover: hover)`, `:focus-visible` high-contrast outline (10-foot Smart TV ready), and `@media (prefers-reduced-motion: reduce)`.
5. **Input UX & Data Capture:**
   - Never use `type="number"` for currency or formatted quantities; format thousands separators live with non-destructive `placeholder` hints (never prefilled example `value`s).
6. **Memory & Plain-Language Handoff:**
   - Close each completed UI work unit with a 6-field entry in `HANDOFF.md` (with verified command output) and report outcomes to non-technical users in plain language without jargon or raw code dumps unless requested.
