# UI Polish, Invisible Microinteractions, and Native Transitions

## 1. Emil Kowalski's Philosophy: High-Craft Design Engineering

In contemporary software and the web, where most products are merely "good enough," **artisanal polish (*craft*)** is the true differentiator.

1. **Taste Is Trained, Not Innate:** It is not subjective preference; it is the cultivated instinct built by studying why an interface feels extraordinary, spending time dissecting animations, and caring about every micro-decision.
2. **Invisible Details Compound:** Most users do not consciously notice individual details. When a menu expands with elastic inertia or a button responds instantaneously to a press, the user does not think about the code; they simply feel that the application has soul and unmistakable quality.
3. **Beauty Is a Competitive Advantage:** Customers choose tools for the holistic experience. A beautiful, fluid interaction is not superfluous cosmetics; it is a direct competitive advantage.

---

## 2. Before / After Code Review Rubric (Mandatory Format)

When auditing or refactoring any interactive component, the Skill must evaluate decisions using this comparison table:

| Weak Anti-Pattern (Before) | Loupe Standard (After) | Technical Engineering Rationale |
| :--- | :--- | :--- |
| `transition: all 300ms ease;` | `transition: transform 200ms ease-out, opacity 180ms ease;` | Specify exact properties to avoid unintentionally animating layout (*reflows*). |
| Element enters from `scale(0)` | Enters from `scale(0.96); opacity: 0;` | Nothing in the physical world appears out of thin air; scaling from 0.96 conveys natural depth. |
| `ease-in` on dropdown menus | `ease-out` or spring physics (`cubic-bezier`) | `ease-in` feels sluggish on launch; `ease-out` delivers immediate tactile feedback. |
| No `:active` state on buttons | `:active { transform: scale(0.97); }` | Physical buttons depress when pushed; digital buttons should mirror that elasticity. |
| Popover scales from the center | `transform-origin: var(--origin-trigger);` | Dropdown panels should visually emerge from the trigger button that invoked them. |
| Slow exit animation | Exit 30% faster than entrance | When the user dismisses a modal, their task is finished; the exit should be brisk and fade away without lingering. |

---

## 3. Luxury Agency Component Architecture (Awwwards-Tier)

### 3.1 Double-Bezel and Concentric Radii (Double-Bezel Architecture)
No premium card or container should sit flat against the background; construct it like precision-machined hardware (like a glass plate seated inside an aluminum tray):

```css
.card-outer-shell {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-outer); /* e.g. 24px */
  padding: var(--space-2);             /* 8px */
}

.card-inner-core {
  background: var(--bg-surface-elevated);
  /* Exact mathematical concentric radius: 24px - 8px = 16px */
  border-radius: calc(var(--radius-outer) - var(--space-2));
  padding: var(--space-6);
  border: 1px solid var(--border-hairline-strong);
}
```

### 3.2 Multi-Stop Layered Ambient Shadows (*Layered Ambient Shadows*)
Harsh black drop shadows (`box-shadow: 0 4px 20px rgba(0,0,0,0.3)`) are prohibited. Build soft shadows composed of three subtle layers:

```css
:root {
  --shadow-layered: 
    0 1px 2px rgba(0, 0, 0, 0.04),         /* Layer 1: Immediate contact shadow */
    0 4px 12px -2px rgba(0, 0, 0, 0.06),   /* Layer 2: Soft medium dispersion */
    0 16px 32px -4px rgba(0, 0, 0, 0.08);  /* Layer 3: Deep ambient atmosphere */
}
```

### 3.3 Nested Button Architecture (*Button-in-Button Island*)
On primary call-to-action buttons with an arrow icon (`→` or `↗`), the icon should not float loosely beside the label; house it in its own circular capsule with kinematic micro-displacement:

```html
<a href="#contact" class="btn-island">
  <span class="btn-text">Start Project</span>
  <span class="btn-icon-bubble" aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <line x1="7" y1="17" x2="17" y2="7"></line>
      <polyline points="7 7 17 7 17 17"></polyline>
    </svg>
  </span>
</a>
```

```css
.btn-island {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  background: var(--accent);
  color: var(--accent-text);
  padding: 8px 10px 8px 24px;
  border-radius: var(--radius-pill);
  text-decoration: none;
  font-weight: 600;
  transition: transform var(--duration-normal) var(--ease-apple-press);
}

.btn-icon-bubble {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform var(--duration-normal) ease;
}

.btn-island:hover .btn-icon-bubble {
  transform: translate(2px, -2px);
}

.btn-island:active {
  transform: scale(0.97);
}
```

### 3.4 Convex vs. Concave Physical Relief (Single Top-Left Light Source)
Every microinteraction and tactile surface obeys a single directional top-left light source (see `references/optical-craft-and-lighting.md`), clearly distinguishing what protrudes from what is recessed:

```css
/* Elevated surface (buttons, cards, floating controls) */
.surface-convex {
  background: var(--bg-surface);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--specular-rim), var(--shadow-convex);
}

/* Recessed cavity / track (inputs, segmented control tracks) */
.surface-concave {
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
}
```

### 3.5 Optical Centering of Asymmetric Icons
Inside circular buttons or capsules, mathematically centering the SVG bounding box makes icons with heavier visual mass on one side (*Play* triangle, directional arrows, chevrons) appear shifted backward. Compensate with a slight optical nudge toward their lighter end:

```css
.icon-btn-circle {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-pill);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* Optical compensation based on visual mass direction */
.icon-optical-play    { transform: translateX(1.5px); }
.icon-optical-right   { transform: translateX(1px); }
.icon-optical-left    { transform: translateX(-1px); }
```

### 3.6 Capsule Segmented Bars and Floating Controls (Obsidian Pill & $\ge 44\times44\text{px}$)
Theme switchers, filters, and floating bars pair a concave capsule track with tabs featuring a minimum `44×44px` touch target, symmetric sibling padding, and a **solid obsidian black** active state (`--control-active-bg` / `--control-active-text`):

```css
.segmented-bar {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
}

.segmented-option {
  min-width: 44px;
  min-height: 44px;
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-secondary);
  font-weight: 500;
  transition: background-color 180ms ease-out, color 180ms ease-out, transform 160ms ease-out;
}

.segmented-option[aria-pressed="true"],
.segmented-option[aria-selected="true"] {
  background: var(--control-active-bg);
  color: var(--control-active-text);
  box-shadow: var(--shadow-convex);
}

.segmented-option:active {
  transform: scale(0.97);
}
```

---

## 4. Native Page Transitions (View Transitions API)

Loupe implements fluid navigation transitions using the native browser **View Transitions API**, eliminating heavy libraries like Barba.js:

```javascript
export function navigateWithViewTransition(url) {
  if (!document.startViewTransition) {
    window.location.href = url;
    return;
  }

  document.startViewTransition(async () => {
    const response = await fetch(url);
    const text = await response.text();
    const newDoc = new DOMParser().parseFromString(text, 'text/html');

    document.title = newDoc.title;
    document.querySelector('main').innerHTML = newDoc.querySelector('main').innerHTML;
  });
}
```

```css
/* Smooth native browser-level transition */
::view-transition-old(root) {
  animation: 200ms cubic-bezier(0.2, 0, 0, 1) both fade-out;
}

::view-transition-new(root) {
  animation: 260ms cubic-bezier(0.16, 1, 0.3, 1) both fade-in;
}

@keyframes fade-out {
  from { opacity: 1; transform: scale(1); }
  to { opacity: 0; transform: scale(0.98); }
}

@keyframes fade-in {
  from { opacity: 0; transform: scale(1.02); }
  to { opacity: 1; transform: scale(1); }
}
```

---

## 5. CSS Modern Baseline (2025/2026) Without JS Dependencies

For popovers, modals, anchored tooltips, and simple editorial reveals, prioritize native primitives documented with complete examples in `references/optical-craft-and-lighting.md` (§6):
* **Popover API + `<dialog>` + `@starting-style` + `transition-behavior: allow-discrete`** for Top Layer entrances/exits without `z-index` hacks.
* **CSS Anchor Positioning** (`anchor-name`, `position-anchor`, `position-area`, `position-try-fallbacks`) instead of JS positioning libraries.
* **Scroll-Driven Animations** (`animation-timeline: view()`) scoped inside `@media (prefers-reduced-motion: no-preference)`.
* **Perceptual `oklch()` color with mandatory sRGB fallback** inside `@supports (color: oklch(0 0 0))`.
