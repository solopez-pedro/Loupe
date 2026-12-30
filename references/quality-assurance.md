# Quality Evaluation System (18 Dimensions) and Automatic Rejection

## 1. Real vs. Virtual Validation Methodology
Inspired by quality control protocols that cross-check virtual records against real physical evidence to catch discrepancies:
* **No Fabricated Metrics:** Inventing Lighthouse scores, millisecond timings, or unmeasured pass percentages is strictly forbidden.
* **State Separation:** The Skill must classify its results into two columns:
  1. *Verified Static Checks:* Syntax, CSS rules, absence of headline gradients, semantic DOM, valid links, token parity (`npm run audit:tokens`), mathematical WCAG 2.2 AA contrast (`npm run audit:wcag`), live HTML/CSS file audit (`npm run audit:files`, including `audit-concentric`), and JSON-LD schemas.
  2. *Pending Live-Server Measurements:* Real-network LCP, active-CDN metrics, and Google Search Console crawl auditing.

### 1.1 Dual Visual Inspection and Audit Flow (Phases 8–10)
Loupe adapts its verification tools to the agent's environment without lowering standards:
* **In Google Antigravity (App, CLI, IDE, and Remote Agents):**
  * **Multi-viewport visual inspection and Loupe Mode:** Delegate to the **native Browser subagent** to open the live preview, inspect computed styles (`getComputedStyle`), validate all 4 viewports (`375px`, `414px`, `768px`, `1280px`), verify touch targets `>= 44×44px`, activate **Loupe Mode** (`scripts/loupe-overlay.js`), and verify `:focus-visible` focus rings without requiring a local Playwright installation.
  * **Independent audit:** Invoke the read-only `loupe-auditor` subagent (or the `/loupe-audit` skill) prior to delivery, complemented by the `PostToolUse` and `Stop` hooks in `hooks.json`.
* **In CI (GitHub Actions) and other agents (Claude Code, Cursor, Codex, Pi):**
  * Run `npm run audit:files` (or `-- --changed`), `npm run audit:tokens`, `npm run audit:wcag`, `npm test`, and `node scripts/audit-screen.js <target>` (headless Playwright when installed, or static fallback).

---

## 2. Detailed Rubric for the 18 Dimensions

| Dimension | Approval Criteria | Risk Level on Failure |
| :--- | :--- | :---: |
| **1. Aesthetic Quality** | Calibrated negative space, zero thick colored side borders (chromatic `border-left >= 3px`), coherent single light source (top-left, convex vs. concave), strict concentric radii ($R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - \text{padding})$), optical padding compensation, Gestalt column lane alignment, and optical centering of asymmetric icons (`references/optical-craft-and-lighting.md`). | MEDIUM |
| **2. Brand Originality** | Unique visual identity; does not look like a clone of another company or a commercial template. | HIGH |
| **3. Anti-Slop Compliance** | Zero gradients on H1–H6, zero impossible neon/glow, zero nested modals, zero decorative chromatic side borders, zero flat `opacity`-only glass, zero emojis in headings, badges reserved strictly for exceptions, plain functional copy (*Write plain copy*), and 2-round Subtractive Pass completed (*Critique it, then delete more*). | **CRITICAL_REJECT** |
| **4. Typography & Hierarchy** | Fluid scale with `clamp()`, solid colors, and crisp editorial legibility. | HIGH |
| **5. Usability (UX)** | Flows aligned with proven conventions (*Study real apps*), full-row clickable navigation (tiny `"View"` links prohibited), progressive disclosure without filler text, a single exact-geometry skeleton (no empty-state flash), touch targets $\ge 44\times44\text{px}$, and consistent localization. | HIGH |
| **6. Responsive Design** | Zero unintended horizontal scroll and a single navigation menu without duplicating lists in the DOM. | HIGH |
| **7. Animation Quality** | Smooth 60fps motion and non-negotiable respect for `prefers-reduced-motion` (including skeletons). | HIGH |
| **8. 3D Integration** | VRAM disposal implemented (`dispose`), off-screen render pause, and static fallback. | HIGH |
| **9. Performance & Stability (`CLS = 0`)** | Verified `CLS = 0` (explicit `width`+`height` or `aspect-ratio` on every `<img>`, `<video>`, `<iframe>`, map, or async block), zero broken iframes, *facade pattern*, and WebP/AVIF compression. | HIGH |
| **10. Accessibility** | WCAG 2.2 AA compliance verified even over translucent / *Luminous Glass* surfaces and *Atmospheric Contrast Scrim* ($\ge 4.5:1$ for text, $\ge 3:1$ for controls), touch targets $\ge 44\times44\text{px}$, crisp `:focus-visible` (including 10-Foot UI), `skip-link`, and zero `javascript:void(0)` links. | **CRITICAL_REJECT** |
| **11. Semantic SEO** | Sequential H1–H6 heading hierarchy with no skipped levels, canonical URLs, and complete metadata. | HIGH |
| **12. AEO** | Question-formatted headings, verified executive summary, and comparison tables. | MEDIUM |
| **13. GEO** | Entities linked to Wikidata (`sameAs`), bibliography with official links, and clear authorship. | MEDIUM |
| **14. Conversions (CRO)** | Muscle memory respected (e.g., total directly above the purchase CTA), forms free of redundant helper text, and absence of aggressive popups or nested modals. | MEDIUM |
| **15. Security** | `/wp-login.php` routes hidden from public links and properly sanitized outputs. | HIGH |
| **16. Maintainability** | Clean code, zero unprocessed PHP tokens (`%d`), and zero `ads.txt` lines leaked into the DOM. | HIGH |
| **17. WordPress Compatibility** | FSE-compatible blocks, `theme.json` v3, and decoupled components. | HIGH |
| **18. Requirement Alignment & Work Discipline** | Strict compliance with user directives, first-principles analysis, root-cause fixes, Subtractive Pass applied, `HANDOFF.md` entry logged, and production performance budget respected. | **CRITICAL_REJECT** |

---

## 3. Blocking Automatic Rejection Criteria (CRITICAL_REJECT)

Any deliverable exhibiting one or more of the following defects **will not be approved or delivered** until completely resolved:
1. **Gradients in Headings:** Use of `background-clip: text` or chromatic gradients on `H1`, `H2`, `H3`, `H4`, `H5`, or `H6`.
2. **Emojis Used as Iconography:** Replacing vector icons with emojis (`📊`, `🚀`, `✨`) in headings or primary cards.
3. **Nested Modals (*Never Nest Modals*):** Opening a modal/dialog on top of an already active modal instead of using inline controls or confirmations.
4. **Accessibility Blockers:** Missing keyboard navigation, absent visible focus indicator, or empty `javascript:void(0)` links.
5. **Critical Template Leftovers:** Duplicated navigation menus in the DOM, mixed language strings, or raw PHP formatting tokens rendered on screen.
6. **Mobile Overflow or Clipped Header:** Any layout whose top bar clips horizontally on mobile screens (< 880px) due to missing an accessible hamburger menu with a drawer panel.
7. **Symptomatic Patches or Unjustified Invasive Redesign:** Applying superficial band-aids that mask symptoms instead of fixing the root cause, or rewriting entire pre-existing screens when only a contained, coherent update to one section was requested.
