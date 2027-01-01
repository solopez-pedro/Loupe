# Advanced Animations, Micro-Interactions, and Interactive 3D Experiences

## 1. 3D Experiences on the Web: From Passive Site to Immersive Experience

Unlike a pre-rendered video or a static image, interactive 3D is drawn **in real time inside the browser canvas**, leveraging GPU hardware acceleration:

### Strategic Use Cases
1. **Product Configurators and E-Commerce:** 360° object inspection, three-dimensional *exploded view*, and real-time texture and material switching.
2. **Immersive Scroll Storytelling:** Cinematic scrolling where the spatial camera advances, rotates, and transforms the scene as the user scrolls.
3. **Portfolios and Creative Sites:** Interactive shader backgrounds, subtle deformations, and physical three-dimensional micro-interactions.

---

## 2. 3D Technology Stack (Ecosystem and Libraries)

* **WebGL and WebGPU:**
  * **WebGL 2.0:** Mature GPU graphics rendering standard universally supported across browsers.
  * **WebGPU:** Next-generation standard with lower CPU overhead and direct access to modern graphics compute capabilities (with progressive detection and automatic fallback).
* **Development Libraries (Three.js and Babylon.js):** Abstract complex low-level matrix math by managing scenes, cameras, lighting, geometries, and PBR (*Physically Based Rendering*) materials.
* **Declarative Frameworks (React Three Fiber - R3F):** Integrates Three.js through reactive modular components in React/Next.js/Astro ecosystems.
* **Web-First Design Tools (Spline and Vectary):** Visual platforms for modeling optimized 3D scenes and embedding them via lightweight web components (`<spline-viewer>`).

---

## 3. Mandatory Performance and VRAM Management Protocol

Using 3D graphics demands strict discipline to avoid draining mobile device batteries or freezing the main thread:

### 3.1 Memory Leak Prevention (Dispose Pattern)
In WordPress and web applications with dynamic navigation, you must destroy meshes, textures, and WebGL contexts when unmounting components or navigating between pages:

```javascript
import * as THREE from 'three';

export function disposeThreeScene(scene, renderer) {
  if (!scene) return;

  scene.traverse((object) => {
    if (!object.isMesh) return;

    if (object.geometry) {
      object.geometry.dispose();
    }

    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach((mat) => disposeMaterial(mat));
      } else {
        disposeMaterial(object.material);
      }
    }
  });

  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }
}

function disposeMaterial(mat) {
  Object.keys(mat).forEach((prop) => {
    if (mat[prop] && typeof mat[prop].dispose === 'function') {
      mat[prop].dispose();
    }
  });
  mat.dispose();
}
```

### 3.2 Automatic Render Loop Pause (Off-Screen Pause)
Pause `requestAnimationFrame` when the 3D canvas is not visible in the browser viewport using `IntersectionObserver`:

```javascript
export function observeCanvasVisibility(canvasElement, renderCallback) {
  let isVisible = false;

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
  }, { threshold: 0.05 });

  observer.observe(canvasElement);

  function loop() {
    if (isVisible) {
      renderCallback();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  return () => observer.disconnect();
}
```

---

## 4. Scroll Storytelling with GSAP and ScrollTrigger

To synchronize visual storytelling with user scrolling without compromising accessibility:

```javascript
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollNarrative(sectionSelector = '.story-section') {
  const section = document.querySelector(sectionSelector);
  if (!section) return;

  const mm = gsap.matchMedia();

  // 1. Mandatory respect for prefers-reduced-motion
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.story-element', { opacity: 1, y: 0 });
  });

  // 2. Motion enabled on medium and large screens
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 75%',
        end: 'bottom 25%',
        toggleActions: 'play none none reverse',
        invalidateOnRefresh: true,
      }
    });

    tl.from('.story-card', {
      duration: 0.8,
      y: 40,
      opacity: 0,
      stagger: 0.15,
      ease: 'power3.out',
    });

    return () => tl.kill();
  });
}
```

---

## 5. Canonical Apple Crystalline 3D Stage Pattern (Liquid Glass + Titanium)

To incorporate high-end 3D objects that convey Apple-grade product quality without degrading performance:

```javascript
import * as THREE from 'three';

export function createApple3DStage(containerElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, containerElement.clientWidth / containerElement.clientHeight, 0.1, 100);
  camera.position.z = 4.8;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(containerElement.clientWidth, containerElement.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  containerElement.appendChild(renderer.domElement);

  // Studio lighting
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x2997ff, 3.5, 12);
  rimLight.position.set(0, 3, -3);
  scene.add(rimLight);

  // Composite geometry: Metallic core + Liquid Glass outer layer
  const group = new THREE.Group();
  scene.add(group);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.85, 1),
    new THREE.MeshStandardMaterial({ color: 0x0066cc, metalness: 0.85, roughness: 0.22 })
  );
  group.add(core);

  const glass = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.05, 0.32, 128, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      ior: 1.52,
      thickness: 1.5,
      roughness: 0.12,
      clearcoat: 1.0
    })
  );
  group.add(glass);

  return { scene, camera, renderer, group, core, glass };
}
```

---

## 6. 3D Perspective Tilt Micro-Interaction Pattern on Bento Cards

Adds physical three-dimensionality when hovering over cards on desktop screens with a pointer:

```javascript
export function enableBentoCard3DTilt(selector = '.bento-card') {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll(selector).forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
}
```

---

## 7. "Studio Floor 3D + Glass HUD Callouts" Pattern (Loupe)

To present 3D objects in dashboards, product configurators, mobility interfaces, or hardware showcases **without trapping the piece inside an artificial dark box**, ground the model directly on the card's own luminous floor using a transparent canvas (`alpha: true`), a real contact shadow (`THREE.ShadowMaterial`), and 1–2 floating *Liquid Glass* callouts.

### 7.1 Studio Floor Stage Principles
1. **Transparent canvas integrated into the surface:** The CSS container draws a soft studio floor using tokens (`--studio-floor-bg`, `--studio-floor-vignette`) consistent with both light and dark themes; the `WebGLRenderer` uses `{ alpha: true, antialias: true }`.
2. **Real contact shadow (`THREE.ShadowMaterial`):** Place a horizontal receiver plane (`rotation.x = -Math.PI / 2`) directly beneath the object with `ShadowMaterial({ opacity })` (approx. `0.18` in light mode, `0.36` in dark mode), lit by a directional light aligned with the **single top-left light source** (`castShadow = true`, `PCFSoftShadowMap`).
3. **Discreet floating glass callouts (1–2 maximum):** Position key data badges (a *Liquid Glass* pill or circular gauge with `tabular-nums`) around the object without obstructing its silhouette or duplicating redundant text.
4. **Mandatory hygiene:** Dispose of geometries, materials (including the floor plane and its `ShadowMaterial`), and the WebGL context in `cleanup()`, pause off-screen rendering with `IntersectionObserver`, and freeze auto-rotation when `prefers-reduced-motion: reduce` is active.

### 7.2 Canonical Implementation (Three.js + ShadowMaterial + HUD Callouts)

```javascript
import * as THREE from 'three';

export function createStudioFloorStage(containerElement, { isDark = false } = {}) {
  const width = containerElement.clientWidth || 360;
  const height = containerElement.clientHeight || 360;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.55, 5.1);
  camera.lookAt(0, -0.1, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  containerElement.appendChild(renderer.domElement);

  // Single top-left light source with cast shadow
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(-3.2, 5.4, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 5;
  scene.add(keyLight);

  // Invisible studio floor that only renders the contact shadow
  const floorGeometry = new THREE.PlaneGeometry(12, 12);
  const floorMaterial = new THREE.ShadowMaterial({ opacity: isDark ? 0.36 : 0.18 });
  const studioFloor = new THREE.Mesh(floorGeometry, floorMaterial);
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = -1.48;
  studioFloor.receiveShadow = true;
  scene.add(studioFloor);

  const heroGroup = new THREE.Group();
  scene.add(heroGroup);
  // Every mesh of the hero object must declare mesh.castShadow = true

  function setTheme(dark) {
    floorMaterial.opacity = dark ? 0.36 : 0.18;
    floorMaterial.needsUpdate = true;
  }

  function dispose() {
    floorGeometry.dispose();
    floorMaterial.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return { scene, camera, renderer, heroGroup, setTheme, dispose };
}
```

```html
<div class="studio-stage-frame">
  <div id="studio-3d-canvas" class="studio-3d-canvas" role="img" aria-label="3D object on studio floor"></div>
  <div class="studio-hud-callout studio-hud-callout--ring" aria-live="polite">
    <span class="studio-hud-value">94%</span>
  </div>
  <div class="studio-hud-callout studio-hud-callout--pill" aria-live="polite">
    <span class="studio-hud-dot" aria-hidden="true"></span>
    <span class="studio-hud-label">IOR 1.52</span>
  </div>
</div>
```

### 7.3 "UI Material Bench" Pattern (Loupe v1.1.0 — Industrial Ice-Glass)
For design system showcases and optical benches where the 3D object demonstrates **real interface material physics** (rather than an abstract sculpture disconnected from the product), replace generic geometries with a **biconvex optical lens inside a precision-machined ring** suspended over a cool studio floor (`THREE.ShadowMaterial`, zero warm tints or black boxes):

* **4 UI-Relevant Material Presets:**
  1. **Optical Crystal:** `transmission: 0.94`, `ior: 1.52`, `roughness: 0.06`, `thickness: 1.4`, `clearcoat: 1.0`, cool brushed aluminum ring.
  2. **Glacial Glass:** `transmission: 0.78`, `ior: 1.46`, `roughness: 0.24`, `thickness: 1.8`, glacial tint `#dce7f2` (`--bg-ambient-cool`) reproducing frosted `backdrop-filter` glass.
  3. **Fluid Gel:** `transmission: 0.88`, `ior: 1.38`, `roughness: 0.12`, `thickness: 2.1`, subtle edge dispersion consistent with *Sliding Liquid Lens*.
  4. **Cool Aluminum:** `metalness: 0.88`, `roughness: 0.24`, color `#cbd6e4` (light) / `#7b8ba3` (dark), showcasing the machined solid surfaces of Industrial Ice-Glass.
* **Compact Live Telemetry Controls:** Accessible sliders or steppers (`>= 44×44px`, `tabular-nums` figures) strictly for **`IOR`** (`1.20–1.80`), **`Diffusion`** (`roughness` `0.04–0.45`), and **`Light`** (intensity/angle of the single top-left overhead light).
* **Mandatory Performance and Accessibility Contracts:**
  * **`prefers-reduced-motion: reduce`:** Renders **a single high-precision static frame** on load (or when changing preset/control) and completely halts the `requestAnimationFrame` loop.
  * **Off-screen pause:** `IntersectionObserver` pauses rendering whenever the bench scrolls out of the viewport.
  * **Deterministic VRAM release:** A `pagehide` listener (in addition to `cleanup()`) runs `dispose()` on all geometries, materials, `ShadowMaterial`, `PMREMGenerator` / environment textures, and calls `renderer.dispose()` + `renderer.forceContextLoss()`.

---

## 8. Micro-Interaction Protocol with Real-World References (`21ar/open-ui`)

Before designing or coding a complex interaction (*switcher*, *drawer*, carousel, *drag*/*swipe* gesture, or multi-phase state transition), use **`21ar/open-ui`** (`../_refs/open-ui` locally or `https://github.com/21ar/open-ui`) as an empirical reference for rule #9 (*Study real apps*), alongside the archetypes formalized in [`references/liquid-lens-motion.md`](liquid-lens-motion.md):

* **Optional, read-only source:** `open-ui` files and recordings are consulted solely as reference data. If no network connection or local clone is available, the workflow proceeds without blocking by using the patterns in this document, `references/liquid-lens-motion.md`, and `references/ui-polish-interactions.md`.
* **Verified invariants incorporated into Loupe v1.1.0:**
  * **`1188853640` (*Perplexity Plan Tab Switcher*):** Persistent sliding anchor, mid-transition interruptible reversal, and zero overshoot under `prefers-reduced-motion: reduce` → foundation of **Sliding Liquid Lens**.
  * **`1379141033` (*Linear Issue Actions Popup*):** Compositor-only layout stability (`transform` + `clip-path`, never animate `width`/`height`), focus containment, and exact focus restoration to the trigger button on close → foundation of **Morphing Glass Menu** and the single-DOM drawer.
* **Structured lookup (2 real examples):**
  1. Read `AI.md` and resolve paths from `guides/index.json` (`apps` for per-app guides, `entries` via the 10-digit `reference_code` for `guides/references/<code>/DESIGN.md`, `images`, and `legacy_entries`).
  2. Study **2 real examples**: one matching the target interaction type and device, and a second under a different constraint (another screen scale or an interruptible interaction).
* **Extract 3 invariants before writing CSS/JS:**
  1. **Trigger and state lifecycle:** Initial entry, in-progress preview separated from the *committed* state, commit condition, and cancellation exit.
  2. **Persistent anchor:** Which element or frame stays fixed to preserve spatial continuity and prevent layout jumps.
  3. **Transition settlement:** Clear separation between *gesture tracking* (1:1 tracking) and *release/settle* animation, final focus destination, and response to rapid or interrupted inputs.
* **Project adaptation and mandatory verification:**
  * Always map colors, radii, shadows, and durations to project tokens (`--spring-snappy`, `--spring-fluid`, `--duration-lens`; never copy literal dimensions, hex codes, or curves from a recording as ground truth).
  * Validate before sign-off: **touch** (`>= 44×44px`, no sticky `:hover`), **keyboard** (gesture-equivalent controls and `:focus-visible`), **`CLS = 0`** at rest and during transition, `no-layout-morph-transition` (zero `width`/`height` animations), `blur-budget` (`<= 10` blur surfaces per view), and **`prefers-reduced-motion: reduce`** (direct state switch without lateral travel).

---

## 9. Curated Animation Vocabulary (`references/animation-handbook.md`)

For discrete UI animations across scroll, entrances, page transitions, micro-interactions, typography, 3D, and ambient layers, consult Loupe's curated offline index of all **208 MIT Animation Handbook techniques** ([`references/animation-handbook.md`](animation-handbook.md) · [`scripts/animation-catalog.js`](../scripts/animation-catalog.js), attributed to Matin Monshizadeh):

* **Offline CLI lookup:** `node scripts/animation-catalog.js --tier approved --category 04-micro-interactions` or `node scripts/animation-catalog.js --slug <slug> --prompt`.
* **Built-in calibrated primitives:** Reuse [`scripts/liquid-lens.js`](../scripts/liquid-lens.js) (3 *Liquid Lens* archetypes) and [`scripts/loupe-motion.js`](../scripts/loupe-motion.js) (`attachTactilePress`, `runFlipTransition`, `observeScrollReveal`, `animateCounter`, `attachSwipeDismiss`, `triggerErrorShake`, `attachCopyMorph`) before writing ad-hoc animation code.
* **Strict Anti-Slop gate:** Never ship any of the **24 blocked techniques** (impossible neon glows, cursor-chasing trails, heading gradients, photosensitive flashes, blocking preloaders); adopt their approved Loupe alternatives listed in `references/animation-handbook.md`.
