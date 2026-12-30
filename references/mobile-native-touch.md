# Mobile-Native Standard: Installed-App Feel on Phones

## 1. Mobile-First Engineering Philosophy
A modern website should never feel like a heavy page trapped inside a mobile browser; it must behave with the immediacy, fluidity, and ergonomics of a **native iOS or Android application**.

Most reports of an interface feeling "clunky" on a phone are not visual design flaws, but platform-layer friction: 300ms tap delays, gray tap flashes on buttons, viewport jumps from Safari's URL bar, or forced zooming when typing into forms.

---

## 2. Mobile Symptom & Mandatory Solution Matrix

| Common Mobile Defect | Technical Cause | Canonical Loupe Solution |
| :--- | :--- | :--- |
| **Sticky Hover** | Touchscreens have no pointer; the browser simulates hover on first tap and leaves it stuck active. | Wrap all `:hover` rules inside `@media (hover: hover) and (pointer: fine)`. |
| **Gray Tap Flash** | WebKit/Blink adds a default semi-transparent gray highlight on every tap. | Apply `-webkit-tap-highlight-color: transparent;` on all interactive controls. |
| **Viewport Jump (`100vh` Bug)** | Safari/Chrome's navigation bar expands and collapses, clipping the background. | Use `100dvh` (*Dynamic Viewport Height*) for the app shell and `100svh` for the hero. |
| **Forced Zoom on Input Focus** | iOS Safari triggers an automatic zoom if an `<input>` or `<textarea>` has a font size below 16px. | Enforce a minimum `font-size: 16px` or `1rem` on all form fields. |
| **Tap Lag** | The browser waits 300ms to check whether the user is performing a double-tap. | Declare `touch-action: manipulation;` on buttons, links, and interactive cards. |
| **Pull-to-Refresh Hijacks Scroll** | Dragging downward inside a modal or drawer reloads the entire page. | Apply `overscroll-behavior-y: contain;` (or `none`) on the drawer container. |
| **Content Obscured by Notch / Dynamic Island** | The iPhone safe area is not declared in the document head. | `<meta name="viewport" content="..., viewport-fit=cover">` and `padding-top: env(safe-area-inset-top)`. |
| **Accidental Text Selection on Buttons** | Long-pressing a button triggers the OS blue text-selection highlight. | Apply `user-select: none; -webkit-user-select: none;` on buttons and links. |
| **Carousel Blocks Vertical Scroll** | Horizontal gestures improperly capture vertical touch events. | Declare `touch-action: pan-y;` on the carousel or slider surface. |

---

## 3. Canonical CSS Implementation

The following rules are built into Loupe's base architecture:

```css
/* 1. Dynamic Viewport & Global Touch Reset */
html {
  min-height: 100dvh;
  -webkit-tap-highlight-color: transparent;
}

body {
  min-height: 100dvh;
  /* Respects the Notch safe area and iOS bottom home-indicator bar */
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: env(safe-area-inset-right, 0px);
}

/* 2. Buttons with Touch Ergonomics & Immediate Response */
button,
a,
.btn,
.interactive-chip {
  touch-action: manipulation; /* Eliminates 300ms tap delay */
  user-select: none;          /* Prevents accidental selection on long press */
  -webkit-user-select: none;
}

/* 3. Eliminating Sticky Hover on Phones */
@media (hover: hover) and (pointer: fine) {
  /* Only devices with a precise pointer (mouse or trackpad) activate hover */
  .btn-primary:hover {
    background-color: var(--accent-hover);
    transform: translateY(-1px);
  }
}

/* 4. Preventing Unwanted Zoom on iOS Forms */
input,
select,
textarea {
  font-size: 16px !important; /* Never smaller than 16px on mobile */
}

/* 5. Scroll Isolation in Drawers & Modals */
.mobile-drawer,
.modal-overlay {
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
}
```

---

## 4. Non-Negotiable Rules
1. **Ban on Disabling Zoom (`user-scalable=no`):** Blocking pinch-zoom with `maximum-scale=1` or `user-scalable=no` is a severe accessibility failure (WCAG 2.2). Prevent unwanted zoom by setting inputs to 16px—never by locking out the user.
2. **Capability Over Device Sniffing:** Always use `@media (hover: hover)` instead of guessing the device via JavaScript or User-Agent. An iPad with a keyboard and trackpad supports hover; a phone does not.
3. **Minimum Touch Target Zones:** Every interactive control must have a minimum touch area of **44×44 px**.
