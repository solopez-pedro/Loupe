# Visual Philosophy: Apple Design (HIG) Principles Applied to the Web

## 1. Apple's Three Philosophical Pillars (HIG)

Apple grounds its interface architecture in three guiding principles:
1. **Clarity:** Text is crisp and legible at every resolution, iconography is unambiguous, and every element on screen serves a defined functional or narrative purpose. Superfluous decoration is stripped away to focus attention on the message.
2. **Deference:** The interface is subtle, quiet, and recedes into the background so content takes center stage. The UI exists to serve the user's task, not to show off graphical prowess.
3. **Depth:** Consistent Z-planes, translucent materials, and physical motion help users understand hierarchical position within the digital system.

---

## 2. Anatomy of the "Clean" Feeling

* **Intentional Negative Space:** Simplicity is not an empty canvas; it is disciplined organization where every element earns its place. Breathing room around modules prevents cognitive fatigue and creates editorial poise.
* **Strict Typographic Hierarchy:** Typography carries the visual weight of the interface. Use precise mathematical scales with crisp weight contrast (Regular vs. Semibold) and negative tracking for large sizes:
  * `H1`: `-0.035em`
  * `H2`: `-0.025em`
  * `H3`: `-0.015em`
  * `Body`: `0em` to `+0.01em`
* **Concise, Action-Oriented Copy:** Short, direct microcopy built around actions the user immediately understands, using clear verbs and avoiding unnecessary subordinate clauses.
* **Design Speaks for Itself (Zero Secondary Labels):** Avoid secondary labels and unnecessary descriptions. Let the design and layout speak for themselves. Typography, spacing, and spatial composition should suffice to communicate intent. Every element must serve a clear user purpose: eliminate hollow slogans, nested cards, superfluous decorative elements, and repeated information.
* **Progressive Disclosure:** Surface explanations and warnings only for abnormal situations or mandatory actions. Place secondary details behind progressive disclosure mechanisms so they appear only when the user needs them.
* **Coherence and Visual Restraint:** Stay consistent with existing screens. Prioritize removing or simplifying elements before adding new ones. Never redesign an entire page to modify a single section.

---

## 3. Anatomy of the "Premium" Feeling (Physical *Liquid Glass* and Single Light Source)

* **4-Layer Physical *Liquid Glass* Formula:** High-craft glass is never achieved by simply lowering `opacity` uniformly. Every floating panel, navigation bar, key Bento card, or segmented control combines four mandatory physical layers (see `references/optical-craft-and-lighting.md`):
  1. **Translucent surface with vibrancy:** `--bg-surface` paired with `backdrop-filter: var(--glass-blur)` (`blur(20px–24px) saturate(165%)`).
  2. **Top-left specular rim + outer hairline:** `--specular-rim` (`inset 0 1px 0` and `inset 1px 0 0`) combined with `1px solid var(--border-hairline)`.
  3. **Internal refraction and optical thickness:** Subtle directional sheen (`linear-gradient(145deg, ...)`) or restrained warm tint (`--bg-surface-warm`, at most 1 hero card per Bento grid).
  4. **External multi-stop elevation:** Soft ambient shadow cast toward the bottom-right (`--shadow-convex` or `--shadow-floating`) separating the glass from the canvas without artificial halos.

  ```css
  .apple-liquid-glass {
    background: var(--bg-surface);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border: 1px solid var(--border-hairline);
    box-shadow: var(--specular-rim), var(--shadow-convex);
  }

  .apple-recessed-track {
    background: var(--bg-surface-recessed);
    border: 1px solid var(--border-hairline);
    box-shadow: var(--shadow-concave);
  }
  ```
* **Single Light Source Law (Top-Left — Convex vs. Concave):** The entire interface obeys a single overhead top-left light source. **Convex** elements (buttons, cards, docks) catch specular highlight along their top-left edge and cast a neutral shadow toward the bottom-right (`--shadow-convex`); **concave** cavities (segmented control tracks, recessed fields, dials) receive an inner top-left shadow and a subtle bottom-right catch-light (`--shadow-concave`). Any neon glow that contradicts this physics is forbidden.
* ***Obsidian Pill Active* Interactive Anchor and Semantic Accent:** Primary actions and active segmented-control tabs use solid obsidian black with white ink (`--control-active-bg` / `--control-active-text`, inverted to `#f4f6fa` background with `#141518` text in dark mode) to anchor the eye with maximum authority. Cobalt blue (`--accent`) is reserved for inline links, trend metrics, and `:focus-visible` states.
* **Full Adaptability (Light & Dark Mode):** All tokens respond both to `@media (prefers-color-scheme: dark)` and manual overrides (`[data-theme="dark"]` / `[data-theme="light"]`), recalculating specular rims, shadows, and WCAG 2.2 AA contrast over translucent surfaces.

---

## 4. Speed, Fluidity, and Detail Craft (*Craft*)

* **Purposeful Motion and Spring Physics:** Motion responds to user input with transitions driven by mass, stiffness, and damping:
  * *Micro-interactions / Buttons:* Stiffness 500, Damping 35, Mass 0.8 $\rightarrow$ `cubic-bezier(0.2, 0, 0, 1)`.
  * *Bento Modules / Expansions:* Stiffness 300, Damping 30, Mass 1.0 $\rightarrow$ `cubic-bezier(0.16, 1, 0.3, 1)`.
* **Immediate 60/120 fps Feedback:** Instant active visual responses (`:active`, `:focus-visible`) with zero delay and no main-thread-blocking calculations.
* **Continuous Curvature ($n=4$) and Strict Concentric Radii:** Eliminate harsh corners by applying the mandatory harmonic formula across cards, sub-cards, floating bars, and active tabs (see `references/optical-craft-and-lighting.md`):
  $$R_{\text{inner}} = \max(4\text{px}, \, R_{\text{outer}} - \text{Padding})$$
* **Optical Centering of Asymmetric Icons:** Glyphs with shifted visual mass (*Play* triangle, directional arrows, chevrons inside circular buttons or pills) are not aligned solely by their mathematical bounding box; they are optically compensated (`translateX(1px)` to `2px` or `padding-left` adjustment) to balance perceived weight.
* **Asymmetric Editorial Bento Grids:** Organize content on modular 12-column grids with proportional spans (8 columns for the hero, 4 for supporting data), avoiding blocks of repeated identical cards.
