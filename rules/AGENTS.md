---
description: Non-negotiable WebAtelier v2.9.0 visual craft, Spatial Studio Glass, Anti-AI, accessibility, and project memory guardrails applied when the WebAtelier plugin is active.
---

# WebAtelier Guardrails (Active Plugin Rules)

These non-negotiable invariants apply to all web/UI work when the WebAtelier plugin is enabled:

1. **Hard Gate before production UI code:** Read project memory first (`AGENTS.md`, last 3 entries of `HANDOFF.md`, `DESIGN-SPEC.md`, `docs/memory/`) and obtain user approval on the visual/architectural direction before large UI rewrites.
2. **Optical Craft, Spatial Studio Glass & Single Top-Left Light Source:**
   - Convex surfaces use top-left specular highlights (`inset 0 1px 0`) + neutral multi-stop downward-right shadows.
   - Concave cavities/tracks use top-left inset shadows + subtle bottom catch-light.
   - Floating glass uses all 4 physical Liquid Glass layers (`backdrop-filter: blur(20px–24px) saturate(165%)`, specular rim + 1px hairline, subtle directional refraction, multi-stop elevation), never flat `opacity`-only glass.
   - Strict concentric radii: `R_inner = max(4px, R_outer - padding)`.
   - Atmospheric dissolved headers must include an Atmospheric Contrast Scrim (`>= 4.5:1` WCAG AA); floating docks keep active icons solid-filled and inactive icons 1.5px stroke with `>= 44×44px` targets and single-DOM navigation.
3. **Anti-AI `CRITICAL_REJECT` Prohibitions:**
   - Never apply `background-clip: text` or gradients to headings (`H1–H6`).
   - Never emit outward saturated neon glows (`box-shadow` with ~0 offset and saturated chroma) on opaque surfaces.
   - Never use emojis as heading iconography or generic `"AI-Powered"` badges above `H1`.
   - Zero Dead UI: never ship `<a href="#">` without a real target/handler, `javascript:void(0)`, or fake confirmations.
   - Zero visual drift across pages: reuse one authoritative CSS token sheet; do not hardcode duplicate literal colors outside `:root`.
4. **Universal Ergonomics & WCAG 2.2 AA:**
   - Verify WCAG 2.2 AA contrast (`>= 4.5:1` text, `>= 3:1` UI) in both light and dark modes (alpha-composited on translucent surfaces).
   - Touch targets `>= 44×44px`, `100dvh` fallback alongside `100vh`, `:hover` guarded inside `@media (hover: hover)`, `:focus-visible` high-contrast outline (10-foot Smart TV ready), and `@media (prefers-reduced-motion: reduce)`.
5. **Input UX & Data Capture:**
   - Never use `type="number"` for currency or formatted quantities; format thousands separators live with non-destructive `placeholder` hints (never prefilled example `value`s).
6. **Memory & Plain-Language Handoff:**
   - Close each completed UI work unit with a 6-field entry in `HANDOFF.md` (with verified command output) and report outcomes to non-technical users in plain language without jargon or raw code dumps unless requested.
