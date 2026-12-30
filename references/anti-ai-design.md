# Anti-Slop Catalog: Subtractive Discipline Rules, AI Fingerprints, and Auditing

## 1. Loupe's Core Rule (Subtractive Discipline)
Artificial intelligence may assist during development, but **the final product must never exhibit automated fingerprints or "UI slop"**: arbitrary decorative borders, prose that over-explains the obvious, stacked modals, promotional copy inside controls, badges on every row, layout shifts, or tiny links.

Product craft comes as much from **what is built with optical rigor** as from **all the noise removed during the Subtractive Pass**.

---

## 2. Anti-Slop Catalog (5 Categories)

### Category 1 · Visual & Materiality
1. **No colored left borders (`no-colored-left-border`):** Thick colored or accent side borders (`border-left >= 3px`) used as decoration on list items or cards are forbidden. Use modular spacing, typographic hierarchy, or neutral hairline dividers (`1px solid var(--border-hairline)`). *Allowed exceptions:* editorial `<blockquote>` quotes and neutral `1px` timeline rails (e.g., `styles/news.css`).
2. **Purple-blue gradients and `background-clip: text` on headings (`CRITICAL_REJECT`):** Generic purple-blue gradients and `H1–H6` headings with gradient text (`background-clip: text` / `-webkit-text-fill-color: transparent`) are forbidden. Every heading uses solid high-contrast ink (`var(--text-primary)`).
3. **Contradictory lighting and Impossible Glow (`CRITICAL_REJECT`):** Emitting saturated outward neon halos (`box-shadow: 0 0 28px rgba(...)`) from opaque surfaces or mixing opposing light directions is forbidden. Apply only the **single top-left light source** (convex vs. concave; see `references/optical-craft-and-lighting.md`).
4. **Flat `opacity`-only frosted glass:** Simulating glass solely by lowering `opacity` or applying flat blur to every section is forbidden. Use **4-layer physical Liquid Glass** reserved for surfaces with spatial hierarchy (`<= 10` surfaces per view).
5. **Emojis in headings (`CRITICAL_REJECT`) and gimmicky typography:** Emojis (`🚀`, `✨`, `📊`) as iconography in `H1–H6` (use uniform `1.5px–2px` stroke SVGs), a single italicized/serif word inside an `H1` to feign sophistication, and flat typography lacking scale or weight contrast are forbidden.
6. **Broken concentricity (`audit-concentric`), spacing asymmetry, and `< 44px` targets:** Every nested radius must satisfy $R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - \text{padding})$; Gestalt tracks keep `gap_interno < gap_externo`; asymmetric icons (*Play*, arrows, chevrons) receive optical centering (`1px–2px`); no touch control measures less than `44×44px`.

### Category 2 · Copy, Density, and Subtractive Discipline
7. **Delete extra text:** Remove obvious explanatory paragraphs in modals or sections, redundant helper copy beneath self-explanatory inputs, and obvious disclaimers below primary buttons. Let visual hierarchy, spacing, and layout speak for themselves; use progressive disclosure only for abnormal situations or on-demand details.
8. **Write plain copy (`plain-ui-copy`):** In addition to eliminating AI filler buzzwords (*seamless*, *robust*, *elevate*, *empower*, *cutting-edge*, *game-changer*, *solución integral*, *revoluciona tu flujo*, *diseño de vanguardia*), forbid "cute", poetic, or promotional copy in controls, headers, and app menus (*"Let's go!"*, *"Welcome back, X"*, *"Here is what is happening"*, *"Room to breathe"*, *"Goodbye, clutter!"*, *"Your files, finally free"*). Use literal, restrained, functional labels.
9. **Critique it, then delete more — 2-Round Subtractive Pass:** Before the final QA audit (Phase 9), execute two mandatory pruning passes:
   * **Round 1 (Obvious noise):** remove filler greetings (*"Welcome back"*), vanity KPIs without real measurement, kickers that repeat the immediate `<h2>`, and repetitive metadata (*"Booked 3 days ago on the website"*).
   * **Round 2 (Deep critique):** re-inspect every tab, card, badge, subtitle, and block, and delete anything that does not justify its screen space.
10. **Badges are for exceptions (`badge-exception-only`):** In lists, tables, and record cards, placing status pills on every row (*On time*, *Delivered*, *Active*, *OK*, *Normal*, *Activo*, *Entregado*, *A tiempo*) is forbidden. Badges are strictly reserved for **exceptions or alerts** (*Delayed*, *Error*, *Overdue*, *Retrasado*, *Pendiente de revisión*).
11. **Excessive em dashes (`—`) and abstract copy without context:** Avoid chaining em dashes in every paragraph and replace vague claims with verifiable data and real product context.

### Category 3 · Interaction, Conventions, and Flows
12. **Never nest modals (`no-nested-modals`, `CRITICAL_REJECT`):** Opening a modal on top of another modal (including confirmation dialogs over an open modal) is forbidden. Resolve sub-flows via inline controls (e.g., token/tag input, in-place expansion, or inline confirmation within the same dialog).
13. **Make the full row clickable (`full-row-clickable`):** In lists or cards that navigate to a detail view, the entire row must be the clickable hit area (with a discreet `>` chevron and `:hover` states scoped to `@media (hover: hover)` + `:focus-visible`). Relegating navigation to a tiny `"View"` / `"Ver"` / `"Detalles"` link on the far right is forbidden.
14. **Study real apps — Conventions and Mental Models:** Before designing standard flows (checkout, forms, tables, inboxes, settings panels), study proven real-world applications and respect user muscle memory (e.g., placing the total directly above the purchase confirmation button rather than at the top of the screen; keeping destructive actions separated and unmistakable).
15. **Fake Functionality — *Dead UI* (`HIGH` / `CRITICAL_REJECT`):** `<a href="#">` without a real destination/handler, `javascript:void(0)`, dead buttons, no-op tabs, or fake confirmations are forbidden. If backend support is absent, mark the control `disabled` with a visible reason or remove it.
16. **Cursor-chasing effects and unjustified animations:** Cursor followers, pointer particles, and constant fade-ins that waste CPU cycles and distract from the task are forbidden.

### Category 4 · Visual Stability and Loading
17. **No layout shift — `CLS = 0` (`no-layout-shift-media`):** Every `<img>`, `<video>`, `<iframe>`, embedded map, or async container must explicitly reserve its geometry from initial render (`width` + `height` or `aspect-ratio` + stable dimensions). Pages must never jump as images or scripts load.
18. **Use one skeleton:** Flashing empty states (*"No messages yet"*) before an async load resolves and chaining generic skeletons whose silhouette does not match the final content are forbidden. Use a **single skeleton matching the exact geometry** of the final component, respecting `prefers-reduced-motion` (no animated pulse when enabled).

### Category 5 · Architecture, Coherence, and Code
19. **Mechanical 3-box identical rows, `"AI-Powered"` badges above `H1`, and fake dashboards:** Use asymmetric Bento Grids (`8/4` or `6/6`) whenever hierarchy is non-uniform; forbid `"AI-Powered"` / `"New Feature"` pills above `H1` (`CRITICAL_REJECT`) and simulated panels with no real utility.
20. **Nested cards and structural redundancy:** Boxes inside boxes without a clear purpose are forbidden.
21. **Cross-page visual drift (*Visual Drift*) and invasive redesigns:** A single semantic token stylesheet (`styles/loupe-tokens.css`) governs every view; duplicating literal hex colors outside `:root` or redesigning entire pages when a scoped change was requested is forbidden.
22. **Div soup, arbitrary spacing, and clipped mobile headers:** Use semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), the 4px/8px modular scale (`--space-*`), an accessible Drawer menu below `880px` without duplicated DOM menus, and zero site-builder residue (`<meta name="generator" content="Framer / Wix / 10Web / Durable">`) or unlocalized strings.

---

## 3. CSS Code Guardrails (`styles/loupe-tokens.css`)

```css
/* 1. Strict ban on gradients in headings */
h1, h2, h3, h4, h5, h6,
.wp-block-heading,
.editorial-heading {
  color: var(--text-primary) !important;
  background-image: none !important;
  -webkit-background-clip: initial !important;
  background-clip: initial !important;
  -webkit-text-fill-color: currentColor !important;
  text-shadow: none !important;
  text-wrap: balance;
  letter-spacing: -0.025em;
}

/* 2. Ban on decorative cursor-following effects */
.cursor-follower,
.pointer-glow,
.cursor-trail {
  display: none !important;
}

/* 3. Single skeleton respecting prefers-reduced-motion */
.loupe-skeleton {
  background: var(--bg-surface-recessed);
  border-radius: var(--radius-inner);
}

@media (prefers-reduced-motion: reduce) {
  .loupe-skeleton {
    animation: none !important;
  }
}
```

---

## 4. Anti-Slop Audit Protocol (Phase 9 of the Operational Workflow)

Before delivering any project:
1. **Run the 2-Round Subtractive Pass** (*Critique it, then delete more*) on the live DOM and real copy.
2. **Deterministic CLI gates:** run `npm run audit:files` (or `-- --changed`), `npm run audit:tokens`, `npm run audit:wcag`, and `npm test`, verifying zero `CRITICAL_REJECT` findings and zero blocking issues (`no-colored-left-border`, `no-layout-shift-media`, `no-nested-modals`, `badge-exception-only`, `full-row-clickable`, `plain-ui-copy`, `audit-concentric`, Dead UI, Input UX, and cross-page drift).
3. **Independent semantic review:** validate with `loupe-auditor` (or `/loupe-audit`) the rules not reducible to regex: Subtractive Pass (#5), *Study real apps* (#9), and *Use one skeleton* (#10).
