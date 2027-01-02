---
description: Non-negotiable Loupe v1.2.0 Complete Optical Suite & Full Liquid Glass Lab (Industrial Ice-Glass & Liquid Lens Motion), Anti-Slop UI, Spatial Studio Glass, single-DOM chrome, blur-budget, no-layout-morph-transition, concentric radii, token parity, accessibility, and project memory guardrails applied when the Loupe plugin is active.
---

# Loupe Guardrails (Active Plugin Rules — v1.2.0)

These non-negotiable invariants apply to all web/UI work when the Loupe plugin is enabled:

1. **Hard Gate & Study Real Apps before production UI code:** Read project memory first (`AGENTS.md`, last 3 entries of `HANDOFF.md`, `DESIGN-SPEC.md`, `docs/memory/`), study real app conventions for standard flows (optionally consulting `21ar/open-ui`, including verified invariants `1188853640` and `1379141033`), and obtain user approval before large UI rewrites.
2. **Optical Craft, Industrial Ice-Glass, Liquid Lens Motion & Single Top-Left Light Source:**
   - Convex surfaces use top-left specular highlights (`inset 0 1px 0`) + neutral multi-stop downward-right shadows; concave cavities and monospace micro-chips (`.tech-chip`) use top-left inset shadows + subtle bottom catch-light.
   - Floating glass uses all 4 physical Liquid Glass layers within **`blur-budget` (`<= 10` active `backdrop-filter: blur()` surfaces per view)**, never flat `opacity`-only glass; strict concentric radii `R_inner = max(4px, R_outer - padding)` (`audit-concentric`).
   - Apply optical padding compensation on icon-bearing pills/buttons (`12px` icon side / `16px` text side) and calibrated motion tokens (`--spring-snappy`, `--spring-fluid`, `--duration-lens`, zero cartoonish overshoot).
   - **Liquid Lens Motion (`references/liquid-lens-motion.md`, `scripts/liquid-lens.js`):** animate ONLY compositor properties (`transform`, `opacity`, `clip-path`). **`no-layout-morph-transition`:** never animate `width`, `height`, `min-*`, or `max-*` on morphing menus, popovers, pills, drawers, toasts, or sliding lenses; bound sliding *squash & stretch* to `<= 1.08 / >= 0.94`, restore exact trigger focus on dismiss, and collapse to instant state swaps under `prefers-reduced-motion: reduce`.
   - Atmospheric dissolved headers require an Atmospheric Contrast Scrim (`>= 4.5:1` WCAG AA top & mid); floating docks keep active icons solid-filled and inactive icons 1.5px stroke with `>= 44×44px` targets and single-DOM navigation.
3. **Anti-Slop Prohibitions (`CRITICAL_REJECT` / `HIGH`):**
   - Never apply `background-clip: text` or gradients to headings (`H1–H6`), outward saturated neon glows, emojis as heading iconography, or `"AI-Powered"` badges above `H1`.
   - **Never nest modals:** resolve sub-flows inline instead of stacking dialogs.
   - **No colored left borders:** forbid decorative chromatic `border-left >= 3px` on cards/list rows (editorial `blockquote` and neutral `1px` timelines exempt).
   - **Delete extra text, plain copy & 2-round Subtractive Pass:** cut obvious helper copy, greetings (*"Welcome back"*), promotional fluff (*"Let's go!"*), and vanity KPIs before QA.
   - **Badges for exceptions & full-row clickable:** reserve status pills for exceptions/alerts only; make navigable list rows clickable end-to-end (forbid tiny `"View"`/`"Ver"` action links).
   - **CLS = 0 & one skeleton:** declare explicit `width`+`height` or `aspect-ratio` on all media/embeds; never flash empty states before async resolution and use one exact-geometry skeleton respecting `prefers-reduced-motion`.
   - **Single-DOM `<nav>`, zero Dead UI & zero visual/inline drift:** keep one canonical `<nav>` in the DOM (`< 880px` drawer with `inert`), forbid `<a href="#">` without real handler/target, `javascript:void(0)`, inline `style="..."` drift, and hardcoded token hex duplicates outside `:root` (`npm run audit:tokens`).
4. **Universal Ergonomics & WCAG 2.2 AA:**
   - Verify WCAG 2.2 AA contrast (`>= 4.5:1` text, `>= 3:1` UI) in light (*Glacial Optics*) and dark (*Darkroom*) modes (alpha-composited on translucent surfaces, `--lens-surface`, `--pill-bg`/`--pill-text`, `--bg-surface-ice`, component pills, copied states, and mid-scrim).
   - Touch targets `>= 44×44px`, `100dvh` fallback alongside `100vh`, `:hover` guarded inside `@media (hover: hover)`, `:focus-visible` high-contrast outline (10-foot Smart TV ready at `min-width: 1920px`), `prefers-reduced-motion`, and `prefers-reduced-transparency`.
5. **Input UX & Data Capture:**
   - Never use `type="number"` for currency or formatted quantities; format thousands separators live with non-destructive `placeholder` hints (never prefilled example `value`s).
6. **Memory & Plain-Language Handoff:**
   - Close each completed UI work unit with a 6-field entry in `HANDOFF.md` (with verified command output) and report outcomes to non-technical users in plain language without jargon or raw code dumps unless requested.
