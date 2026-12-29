# Liquid Lens Motion & Industrial Ice-Glass Physics (Loupe v1.1.0)

Este módulo formaliza los **tres arquetipos reutilizables de movimiento óptico (*Liquid Lens UI*)** de **Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion")** para cualquier proyecto web o sistema de diseño que invoque `/loupe`.

> **Regla fundamental:** Toda superficie móvil de cristal obedece la **fuente de luz única arriba-izquierda**, anima **exclusivamente propiedades del hilo compositor** (`transform`, `opacity`, `clip-path`), respeta el presupuesto duro **`<= 10` superficies `backdrop-filter: blur()` por vista** (`blur-budget`) y colapsa limpiamente bajo `prefers-reduced-motion: reduce` y `prefers-reduced-transparency: reduce`.

---

## 1. Tokens Canónicos de Movimiento y Lente (`styles/loupe-tokens.css`)

Los tres arquetipos consumen los tokens calibrados de Loupe v1.1.0 (nunca curvas elásticas exageradas ni literales duplicados):

```css
:root {
  /* Curvas físicas calibradas (sin rebote caricaturesco) */
  --spring-snappy: cubic-bezier(0.2, 0.9, 0.25, 1);
  --spring-fluid: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-lens: 320ms;

  /* Óptica del Lente Activo — Modo Claro (Óptica Glacial) */
  --lens-blur: blur(20px) saturate(175%);
  --lens-surface: rgba(248, 251, 255, 0.64);
  --lens-specular: inset 0 1px 0 rgba(255, 255, 255, 0.98), inset 0 -1px 0 rgba(16, 21, 34, 0.07);
  --lens-dispersion-border: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.96) 0%,
    rgba(164, 212, 255, 0.56) 46%,
    rgba(196, 188, 255, 0.34) 76%,
    rgba(255, 255, 255, 0.88) 100%
  );

  /* Dynamic Pill / Action Toast */
  --pill-bg: rgba(16, 21, 34, 0.92);
  --pill-text: #f2f6fa;
}

[data-theme="dark"] {
  /* Óptica del Lente Activo — Modo Oscuro (Cámara Oscura) */
  --lens-blur: blur(20px) saturate(180%);
  --lens-surface: rgba(26, 35, 52, 0.68);
  --lens-specular: inset 0 1px 0 rgba(198, 222, 255, 0.26), inset 0 -1px 0 rgba(0, 0, 0, 0.32);
  --lens-dispersion-border: linear-gradient(
    135deg,
    rgba(198, 222, 255, 0.42) 0%,
    rgba(94, 160, 255, 0.46) 46%,
    rgba(164, 184, 255, 0.26) 76%,
    rgba(198, 222, 255, 0.32) 100%
  );
  --pill-bg: rgba(242, 246, 250, 0.94);
  --pill-text: #101522;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --spring-snappy: linear;
    --spring-fluid: linear;
    --duration-lens: 0ms;
    --duration-normal: 0ms;
  }
}

@media (prefers-reduced-transparency: reduce) {
  :root,
  [data-theme="dark"] {
    --lens-blur: none;
    --lens-surface: var(--bg-surface-solid);
  }
}
```

---

## 2. Arquetipo 1 — Sliding Liquid Lens (Capsule Dock / Controles Segmentados)

**Base empírica (`21ar/open-ui` `1188853640` — *Perplexity Plan Tab Switcher*):**
1. **Ancla persistente:** un único lente móvil (`[data-lens-thumb]`) recorre el riel cóncavo sin destruir ni recrear nodos ni alterar el flujo del documento (`CLS = 0`).
2. **Reversión interrumpible:** si el usuario pulsa o arrastra hacia otra opción a mitad de trayecto, el lente recalcula desde su posición actual sin congelarse ni reiniciar en `0`.
3. **Cero overshoot bajo movimiento reducido:** con `prefers-reduced-motion: reduce`, el lente salta de forma instantánea al destino sin deformación elástica ni recorrido lateral.

### 2.1 Física del Desplazamiento y *Squash & Stretch* Acotado
* **Entradas unificadas:** responde a `pointerdown` / `pointermove` / `pointerup` (arrastre directo 1:1 sobre el riel), `click` y teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`, `Enter`, `Space`).
* **Deformación proporcional a la velocidad (acotada):** durante el traslado o arrastre rápido, el lente aplica una compresión óptica sutil estrictamente limitada a **`scaleX <= 1.08`** y **`scaleY >= 0.94`** (prohibido el rebote gelatinoso o caricaturesco). Al asentarse vuelve a `scale(1, 1)` mediante `--spring-snappy`.
* **Refracción progresiva con fallback nítido:**
  * En navegadores compatibles con filtros SVG sobre `backdrop-filter`, se puede enlazar un filtro ligero `<filter><feDisplacementMap .../></filter>` con desplazamiento máximo de `4–6px` en el borde.
  * **Fallback obligatorio:** todos los navegadores reciben `--lens-blur` + `--lens-surface` + `--lens-specular`, preservando legibilidad WCAG 2.2 AA (`--text-primary` sobre `--lens-surface` sobre `--bg-main` $\ge 4.5:1$).
* **Micro-dispersión prismática restringida:** `--lens-dispersion-border` vive **únicamente** en el bisel de `1px` del lente activo (`mask-composite: exclude` o borde pseudoelemento); nunca se aplica como halo exterior ni sobre tarjetas estáticas.

### 2.2 Patrón CSS de Referencia (Compositor-Only)

```css
.lens-track {
  position: relative;
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(44px, 1fr);
  align-items: center;
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
  touch-action: pan-y;
}

.lens-indicator {
  position: absolute;
  inset-block: 4px;
  inset-inline-start: 4px;
  width: var(--lens-w, 0px);
  border-radius: var(--radius-pill);
  background: var(--lens-surface);
  backdrop-filter: var(--lens-blur);
  -webkit-backdrop-filter: var(--lens-blur);
  box-shadow: var(--lens-specular), var(--shadow-convex);
  transform: translate3d(var(--lens-x, 0px), 0, 0) scale(var(--lens-sx, 1), var(--lens-sy, 1));
  transition:
    transform var(--duration-lens) var(--spring-snappy),
    opacity 180ms ease;
  will-change: transform;
  pointer-events: none;
}

.lens-indicator::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: var(--lens-dispersion-border);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.lens-option {
  position: relative;
  z-index: 1;
  min-width: 44px;
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}

.lens-option[aria-selected="true"],
.lens-option[aria-pressed="true"] {
  color: var(--text-primary);
}
```

> **Nota sobre `width`:** El ancho base `--lens-w` se sincroniza sin animar `width` en CSS (`transition` anima únicamente `transform` y `opacity`), o bien el indicador usa `scaleX` relativo al primer ítem con `transform-origin: left center` para mantener `0` reflows incluso entre etiquetas de distinta longitud.

---

## 3. Arquetipo 2 — Morphing Glass Menu (Botón → Popover / Menú Contextual)

**Base empírica (`21ar/open-ui` `1379141033` — *Linear Issue Actions Popup*):**
1. **Estabilidad de layout (solo compositor):** la transformación visual desde el botón disparador hacia el panel de menú se ejecuta mediante **FLIP (`transform: translate3d(...) scale(...)`) + `clip-path: inset(... round ...)` + `opacity`**.
2. **Prohibición `no-layout-morph-transition`:** queda **estrictamente prohibido** animar `width`, `height`, `min-width`, `min-height`, `max-width` o `max-height` en menús, popovers, drawers, píldoras o lentes (`scripts/loupe-auditor.js` lo marca como `HIGH`).
3. **Contención y restauración exacta del foco:** al abrir, el foco entra al primer ítem interactivo del menú (`ArrowDown`/`ArrowUp`, `Home`/`End`, ciclo de `Tab`); al cerrar con `Escape`, clic fuera o selección de acción, el foco **regresa exactamente al botón disparador** (`trigger.focus()`).

### 3.1 Contratos de Ergonomía del Menú
* **Filas clickeables completas:** cada opción ocupa el 100% del ancho interno del menú con altura mínima **`>= 44×44px`** (regla Anti-Slop `full-row-clickable`).
* **Sin modales anidados:** un Morphing Glass Menu nunca abre un segundo modal superpuesto; sub-acciones simples se resuelven inline dentro del propio panel o reemplazan la vista interna manteniendo el mismo marco anclado.
* **Radio concéntrico:** si el menú usa `border-radius: 20px` y `padding: 6px`, cada fila interna usa `border-radius: 14px` ($R_{\text{interno}} = \max(4\text{px}, 20 - 6)$).

### 3.2 Patrón CSS Compositor-Only

```css
.morph-menu {
  position: absolute;
  padding: 6px;
  border-radius: 20px;
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--lens-blur);
  -webkit-backdrop-filter: var(--lens-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
  transform-origin: var(--morph-origin, top right);
  clip-path: inset(0 0 100% 0 round 20px);
  transform: translate3d(0, -6px, 0) scale(0.94);
  opacity: 0;
  pointer-events: none;
  transition:
    transform var(--duration-lens) var(--spring-fluid),
    clip-path var(--duration-lens) var(--spring-fluid),
    opacity 180ms ease;
}

.morph-menu.is-open {
  clip-path: inset(0 0 0 0 round 20px);
  transform: translate3d(0, 0, 0) scale(1);
  opacity: 1;
  pointer-events: auto;
}

.morph-menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
}
```

---

## 4. Arquetipo 3 — Dynamic Pill / Action Toast (Píldora de Estado Anclada)

Una cápsula de estado o confirmación breve (`.loupe-dynamic-pill`) que se expande y repliega desde su origen fijo sin empujar ni desplazar el contenido de la página (**`CLS = 0`**).

### 4.1 Reglas de Construcción
* **Posición fija fuera de flujo:** anclada con `position: fixed` (por ejemplo, centro inferior respetando `env(safe-area-inset-bottom)` o bajo la cabecera dinámica `var(--header-height)`).
* **Animación compositor-only:** alterna entre estado reposo y `.is-visible` usando únicamente `transform`, `clip-path` y `opacity` con `--spring-snappy` / `--spring-fluid` (nunca `width`/`height`).
* **Accesibilidad en vivo:** declara `role="status"` y `aria-live="polite"` (o `aria-atomic="true"`), con alto contraste verificado en `npm run audit:wcag` (`--pill-text` sobre `--pill-bg` sobre `--bg-main` $\ge 4.5:1$ en claro y oscuro).
* **Botón de acción opcional (`>= 44×44px`):** si incluye una acción rápida (*Deshacer*, *Abrir*), el control mantiene target táctil completo y `:focus-visible` nítido.

```css
.loupe-dynamic-pill {
  position: fixed;
  inset-inline: 50% auto;
  inset-block-end: max(20px, env(safe-area-inset-bottom));
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 18px;
  border-radius: var(--radius-pill);
  background: var(--pill-bg);
  color: var(--pill-text);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--shadow-floating);
  transform: translate3d(-50%, 14px, 0) scale(0.92);
  clip-path: inset(0 18% 0 18% round 9999px);
  opacity: 0;
  pointer-events: none;
  transition:
    transform var(--duration-lens) var(--spring-snappy),
    clip-path var(--duration-lens) var(--spring-fluid),
    opacity 180ms ease;
}

.loupe-dynamic-pill.is-visible {
  transform: translate3d(-50%, 0, 0) scale(1);
  clip-path: inset(0 0 0 0 round 9999px);
  opacity: 1;
  pointer-events: auto;
}
```

---

## 5. Contratos No Negociables y Reglas del Auditor (`v1.1.0`)

| Contrato / Regla CLI | Severidad | Exigencia Determinista |
| :--- | :---: | :--- |
| **`blur-budget`** | `HIGH` | Máximo **`<= 10` superficies activas `backdrop-filter: blur()` por vista** (hoja CSS y DOM visible simultáneo). Excluye `backdrop-filter: none`, `@media (prefers-reduced-transparency: reduce)`, pares `-webkit-` duplicados y bloques `loupe-ignore`. |
| **`no-layout-morph-transition`** | `HIGH` | Prohibido animar `width`, `height`, `min-width`, `min-height`, `max-width` o `max-height` en selectores `.morph*`, `.menu*`, `.popover*`, `.pill*`, `.lens*`, `.drawer*`, `.toast*` o `.dropdown*`. Usar `transform`, `clip-path` y `opacity`. |
| **60 fps Compositor-Only** | Obligatorio | Cero mutaciones de layout por frame (`offsetWidth` intercalado con escritura de estilos); leer medidas antes de escribir y animar solo `transform` / `opacity` / `clip-path`. |
| **`prefers-reduced-motion: reduce`** | Obligatorio | Cambio de estado instantáneo (`--duration-lens: 0ms`), cero *squash & stretch*, cero recorrido elástico. |
| **`prefers-reduced-transparency: reduce`** | Obligatorio | Sustitución de vidrio translúcido por superficie sólida opaca (`--bg-surface-solid` / `--bg-surface-elevated`) manteniendo contraste $\ge 4.5:1$. |
| **Ergonomía Táctil y Teclado** | Obligatorio | Todo ítem del dock, opción de menú o botón de píldora mide `>= 44×44px`, soporta teclado completo (`Arrow*`, `Home`, `End`, `Escape`, `Enter`/`Space`) y `:focus-visible` de alto contraste. |

---

## 6. Referencia de API del Módulo Cero-Dependencias (`scripts/liquid-lens.js`)

Loupe v1.1.0 provee el módulo ES nativo **`scripts/liquid-lens.js`** (cero dependencias, compatible con cualquier proyecto HTML/CSS o framework moderno) que implementa los tres arquetipos cumpliendo automáticamente todos los contratos anteriores:

### 6.1 Inicialización Declarativa y Programática

```javascript
import {
  initLiquidLensDock,
  initMorphingGlassMenu,
  createDynamicPill,
  initAllLiquidLens
} from './scripts/liquid-lens.js';

// 1. Sliding Liquid Lens sobre un dock o control segmentado
const dock = initLiquidLensDock(document.querySelector('[data-liquid-lens]'), {
  maxStretchX: 1.08,
  minSquashY: 0.94,
  onChange: ({ index, value, element }) => {
    // Sincroniza paneles o estado de la aplicación
  }
});

// 2. Morphing Glass Menu (FLIP + clip-path + restauración exacta de foco)
const menu = initMorphingGlassMenu({
  trigger: document.querySelector('[data-morph-trigger]'),
  menu: document.querySelector('[data-morph-menu]'),
  onSelect: ({ value, item }) => {
    pill.show(`Acción aplicada: ${value}`);
  }
});

// 3. Dynamic Pill / Action Toast (CLS = 0 + aria-live="polite")
const pill = createDynamicPill(document.querySelector('.loupe-dynamic-pill'), {
  duration: 2600
});
pill.show('Perfil óptico actualizado');

// Alternativa rápida: auto-inicializa todos los nodos [data-liquid-lens] y [data-morph-trigger]
const teardown = initAllLiquidLens(document);

// Limpieza determinista en desmontaje o pagehide
window.addEventListener('pagehide', () => {
  dock?.destroy?.();
  menu?.destroy?.();
  pill?.destroy?.();
  teardown?.();
});
```

### 6.2 Garantías Integradas en `scripts/liquid-lens.js`
* Detecta `window.matchMedia('(prefers-reduced-motion: reduce)')` de forma reactiva y desactiva instantáneamente deformación *squash & stretch* y desplazamientos elásticos.
* Gestiona `ResizeObserver` para recolocar el lente al cambiar ancho de pantalla o fuente (`loupe-font`) sin animar `width` ni causar reflows en cascada.
* Garantiza `inert` / `aria-expanded` / `aria-selected`, cierre por `Escape` y clic exterior, y retorno exacto del foco al botón disparador en Morphing Glass Menu.
