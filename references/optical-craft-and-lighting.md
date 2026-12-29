# Optical Craft & Physical Lighting: Iluminación Física, Liquid Glass y Correcciones Ópticas

Este módulo define las leyes físicas, ópticas y geométricas que distinguen una interfaz artesanal de precisión (**Loupe**) de una plantilla plana o generada por IA. Toda decisión de luz, materialidad, espaciado y curvatura debe obedecer reglas reproducibles y coherentes entre los modos claro y oscuro.

---

## 1. Ley de Fuente de Luz Única (*Physical Lighting*)

Toda interfaz declara una **única dirección de luz** que rige la totalidad de sus superficies. Por defecto en Loupe, la luz proviene de **arriba-izquierda (cenital suave)**. Ningún componente puede contradecir esa dirección proyectando sombras o brillos desde el eje opuesto.

### 1.1 Prohibición de *Glow* Imposible
* Queda prohibido que un contenedor, botón o tarjeta opaca emita un halo difuso de color hacia el exterior (`box-shadow: 0 0 28px rgba(99, 102, 241, 0.55)`) sin desplazamiento direccional ni justificación física.
* Las superficies opacas **reciben** luz y **proyectan** sombra; no irradian neón.
* La elevación se expresa mediante contraste de superficie, realce especular en el borde expuesto a la luz y sombra ambiental neutra multi-stop hacia abajo-derecha.

### 1.2 Geometría de Relieve: Convexo vs. Cóncavo

| Tipo de Superficie | Uso en Interfaz | Borde Arriba-Izquierda (expuesto a la luz) | Borde Abajo-Derecha / Exterior |
| :--- | :--- | :--- | :--- |
| **Convexo (Elevado)** | Tarjetas Bento, botones primarios, cápsulas activas, docks y paneles flotantes | Realce especular luminoso (`inset 0 1px 0` + `inset 1px 0 0`) | Sombra proyectada multi-stop neutra hacia abajo-derecha (`--shadow-convex` / `--shadow-floating`) |
| **Cóncavo (Hundido)** | Cavidades, rieles (*tracks*) de controles segmentados, sliders, barras de progreso, inputs y diales | Sombra interior (`inset 1px 2px 4px`) proyectada por el borde superior del contenedor | Ligero *catch-light* inferior (`inset 0 -1px 0`) que recoge el rebote de la luz cenital |

### 1.3 Tokens Exactos de Iluminación Física (Modo Claro y Modo Oscuro)

Los siguientes tokens corresponden al contrato oficial de Loupe v1.1.0 (`styles/loupe-tokens.css` y `DESIGN-SPEC.md` — **Industrial Ice-Glass**) y deben consumirse siempre por variable semántica, nunca por valores literales repetidos:

```css
:root {
  /* Física de Luz Única (Arriba-Izquierda) — Modo Claro (Óptica Glacial) */
  --glass-blur: blur(20px) saturate(165%);
  --lens-blur: blur(20px) saturate(175%);
  --lens-surface: rgba(248, 251, 255, 0.64);
  --lens-specular: inset 0 1px 0 rgba(255, 255, 255, 0.98), inset 0 -1px 0 rgba(16, 21, 34, 0.07);
  --lens-dispersion-border: linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(164, 212, 255, 0.56) 46%, rgba(196, 188, 255, 0.34) 76%, rgba(255, 255, 255, 0.88) 100%);
  --border-hairline: rgba(16, 21, 34, 0.08);
  --border-hairline-strong: rgba(16, 21, 34, 0.15);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.96), inset 1px 0 0 rgba(255, 255, 255, 0.72);
  --shadow-convex: 0 2px 6px rgba(16, 21, 34, 0.045), 0 14px 32px rgba(16, 21, 34, 0.07);
  --shadow-floating: 0 4px 12px rgba(16, 21, 34, 0.065), 0 18px 40px rgba(16, 21, 34, 0.11);
  --shadow-concave: inset 1px 2px 4px rgba(16, 21, 34, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.88);
  --spring-snappy: cubic-bezier(0.2, 0.9, 0.25, 1);
  --spring-fluid: cubic-bezier(0.16, 1, 0.3, 1);
}

[data-theme="dark"] {
  /* Física de Luz Única (Arriba-Izquierda) — Modo Oscuro (Cámara Oscura) */
  --lens-blur: blur(20px) saturate(180%);
  --lens-surface: rgba(26, 35, 52, 0.68);
  --lens-specular: inset 0 1px 0 rgba(198, 222, 255, 0.26), inset 0 -1px 0 rgba(0, 0, 0, 0.32);
  --lens-dispersion-border: linear-gradient(135deg, rgba(198, 222, 255, 0.42) 0%, rgba(94, 160, 255, 0.46) 46%, rgba(164, 184, 255, 0.26) 76%, rgba(198, 222, 255, 0.32) 100%);
  --border-hairline: rgba(198, 222, 255, 0.11);
  --border-hairline-strong: rgba(198, 222, 255, 0.20);
  --specular-rim: inset 0 1px 0 rgba(198, 222, 255, 0.16), inset 1px 0 0 rgba(198, 222, 255, 0.09);
  --shadow-convex: 0 4px 12px rgba(0, 0, 0, 0.34), 0 18px 36px rgba(0, 0, 0, 0.44);
  --shadow-floating: 0 6px 16px rgba(0, 0, 0, 0.44), 0 22px 48px rgba(0, 0, 0, 0.58);
  --shadow-concave: inset 1px 2px 5px rgba(0, 0, 0, 0.50), inset 0 -1px 0 rgba(198, 222, 255, 0.09);
}
```

> Si el proyecto usa detección automática del sistema además de `[data-theme="dark"]`, replica el bloque oscuro dentro de `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }`.

### 1.4 Aplicación Práctica Convexo / Cóncavo

```css
/* Superficie convexa elevada (tarjetas, módulos Bento) */
.surface-convex {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--specular-rim), var(--shadow-convex);
}

/* Superficie flotante (cabecera cápsula, popovers, docks) */
.surface-floating {
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

/* Cavidad cóncava (track de control segmentado, input, progreso) */
.surface-concave {
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
}
```

---

## 2. Liquid Glass Físico (4 Capas Obligatorias)

**Nunca** se implementa vidrio simplemente bajando `opacity` en un fondo plano. El cristal físico requiere cuatro capas simultáneas que simulan transmisión, espesor, borde biselado y separación espacial:

1. **Capa 1 — Superficie translúcida con desenfoque y vibración cromática:**
   Fondo semitransparente (`--bg-surface` o `--bg-surface-elevated`) combinado con `backdrop-filter: blur(20px–24px) saturate(165%)` (y su prefijo `-webkit-backdrop-filter`).
2. **Capa 2 — Borde especular superior/izquierdo + *hairline* externo:**
   Bisel interior iluminado (`rgba(255, 255, 255, 0.88–0.92)` en claro; `rgba(255, 255, 255, 0.14)` en oscuro) más un borde exterior de `1px solid var(--border-hairline)` que define el perímetro del cristal.
3. **Capa 3 — Refracción y profundidad óptica sutil:**
   Un velo interno direccional muy tenue (`linear-gradient(145deg, ...)`) orientado desde arriba-izquierda hacia abajo-derecha que sugiere espesor del vidrio sin lavar el contraste tipográfico.
4. **Capa 4 — Elevación externa multi-stop:**
   Sombra proyectada suave (`--shadow-convex` o `--shadow-floating`) que despega la placa de vidrio del lienzo posterior.

```css
.liquid-glass {
  position: relative;
  background:
    linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.36) 0%,
      rgba(255, 255, 255, 0.04) 48%,
      rgba(255, 255, 255, 0) 100%
    ),
    var(--bg-surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--specular-rim), var(--shadow-convex);
}

[data-theme="dark"] .liquid-glass {
  background:
    linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.07) 0%,
      rgba(255, 255, 255, 0.015) 45%,
      rgba(255, 255, 255, 0) 100%
    ),
    var(--bg-surface);
}

/* Degradación elegante si el usuario solicita transparencia reducida */
@media (prefers-reduced-transparency: reduce) {
  .liquid-glass {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    background: var(--bg-surface-elevated);
  }
}
```

### 2.1 Velos Ambientales Controlados (Óptica Glacial)
El vidrio físico necesita atmósfera detrás para revelar su profundidad. En lugar de degradados morado-azul saturados o tintes cálidos/durazno (evitados en Industrial Ice-Glass), se proyectan como máximo **dos velos de bruma cenital fría de baja saturación** detrás de las capas translúcidas:

```css
.ambient-canvas {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background:
    radial-gradient(48% 42% at 18% 12%, var(--bg-ambient-cool), transparent 72%),
    radial-gradient(44% 38% at 84% 22%, var(--bg-ambient-frost), transparent 74%),
    var(--bg-main);
}
```

* Los velos llevan siempre `pointer-events: none`, saturación contenida y **nunca** compiten con la legibilidad del texto.
* Dentro de una grilla Bento, se permite como máximo **1 tarjeta protagonista** con superficie glacial translúcida (`--bg-surface-ice`) para establecer ancla visual sin romper la sobriedad industrial del lienzo.

### 2.2 Límite Anti-AI del Vidrio
El *Liquid Glass* se reserva exclusivamente para:
* Superficies flotantes (cabecera cápsula, menú *drawer* móvil, popovers, barras de acción).
* Tarjetas Bento clave que flotan sobre un lienzo atmosférico.
* Controles segmentados y docks.

Queda prohibido aplicar vidrio esmerilado de forma indiscriminada a cada bloque de texto, tabla densa o contenedor sin jerarquía espacial (ver `references/anti-ai-design.md`).

---

## 3. Alineación por Carriles y Agrupación Gestalt

La sensación de rigor arquitectónico nace de la alineación invisible. Cuando los elementos comparten ejes consistentes, el cerebro procesa la pantalla sin esfuerzo consciente.

### 3.1 Alineación por Carriles (*Column Lanes*)
En listas estructuradas, tablas de métricas, comparativas y paneles de ajuste, cada tipo de dato ocupa su propio **carril vertical consistente** a lo largo de todas las filas:

1. **Carril de Ícono:** ancho fijo y centrado óptico (ej. `24px` o `32px`).
2. **Carril de Etiqueta:** alineado a la izquierda (`1fr` mínimo legible).
3. **Carril de Valor:** alineado a la derecha con cifras tabulares (`font-variant-numeric: tabular-nums`) para que unidades y decimales formen una columna exacta.
4. **Carril de Acción:** ancho estable al extremo derecho para switches, botones o chevrons.

```css
.lane-row {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) auto 44px;
  align-items: center;
  column-gap: 12px;
  min-height: 52px;
  padding-inline: 16px;
}

.lane-value {
  justify-self: end;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
```

### 3.2 Ley de Proximidad
Los elementos que pertenecen a la misma unidad lógica deben estar visiblemente más cerca entre sí que respecto a otros grupos:

* **`gap_interno` (dentro de un grupo relacionado):** `8px` a `12px` (`--space-2` a `--space-3`).
* **`gap_externo` (entre grupos o bloques distintos):** `20px` a `28px` (`--space-5` a `--space-7`), siempre claramente mayor que el `gap_interno` (relación recomendada $\ge 2:1$).

```css
.settings-panel {
  display: flex;
  flex-direction: column;
  gap: 24px; /* gap_externo entre secciones */
}

.settings-group {
  display: flex;
  flex-direction: column;
  gap: 10px; /* gap_interno entre controles hermanos */
}
```

### 3.3 Simetría de Espaciado
* Dentro de un mismo contenedor, el *padding* superior/inferior e izquierdo/derecho debe ser simétrico (salvo compensación óptica documentada en cápsulas con icono).
* Las distancias entre controles hermanos y su botón o separador central deben ser **idénticas** (prohibido `10px` a un lado y `12px` al otro).
* Todos los valores provienen de la escala modular del sistema (`--space-*`); nunca de ajustes arbitrarios por elemento.

---

## 4. Correcciones Ópticas (*Visual Polish*)

La geometría matemática pura suele verse torcida para el ojo humano. Estas cuatro correcciones son obligatorias en todo sistema de diseño Loupe.

### 4.1 Radios Concéntricos Estrictos
Cuando un elemento redondeado vive dentro de otro contenedor redondeado, ambos arcos deben compartir el mismo centro geométrico para evitar esquinas pellizcadas o espacios irregulares:

$$R_{\text{interno}} = \max(4\text{px}, \, R_{\text{externo}} - \text{padding})$$

```css
:root {
  --radius-outer: 28px;
  --radius-card-pad: 10px;
  --radius-inner: max(4px, calc(var(--radius-outer) - var(--radius-card-pad))); /* 18px */
  --radius-pill: 9999px;
}

/* Tarjeta Bento y sub-tarjeta interna */
.bento-shell {
  padding: var(--radius-card-pad);
  border-radius: var(--radius-outer);
}

.bento-inner {
  border-radius: var(--radius-inner);
}

/* Barra flotante y pestaña activa (cuando no es cápsula total 9999px) */
.segmented-track {
  --track-radius: 16px;
  --track-pad: 4px;
  padding: var(--track-pad);
  border-radius: var(--track-radius);
}

.segmented-option {
  border-radius: max(4px, calc(var(--track-radius) - var(--track-pad))); /* 12px */
}
```

Aplica esta regla sistemáticamente entre tarjetas y sub-tarjetas, barras flotantes y pestañas activas, contenedores de imagen y sus marcos, y modales respecto al margen del viewport.

### 4.2 Jerarquía de Entrada (< 1 Segundo)
Al mirar una tarjeta, métrica o módulo por primera vez, el ojo debe distinguir en **menos de 1 segundo** qué es el **dato protagonista**, cuál es su **título/contexto** y cuál es el **metadato**. Nunca iguales tamaño y peso entre estos tres niveles.

| Nivel Visual | Rol | Tratamiento Recomendado |
| :--- | :--- | :--- |
| **1. Dato Protagonista** | Cifra clave, titular principal o estado central | Escala dominante (`clamp(2rem, 3.5vw, 3.25rem)`), peso `600–700`, tracking negativo (`-0.03em`), `--text-primary`, `tabular-nums` |
| **2. Título / Etiqueta** | Nombre de la métrica o encabezado de tarjeta | Tamaño medio (`0.9375rem–1.125rem`), peso `500–600`, `--text-primary` o `--text-secondary` |
| **3. Metadato** | Unidad, fecha, variación o nota auxiliar | Tamaño compacto (`0.8125rem`), peso `400–500`, `--text-tertiary` (siempre $\ge 4.5:1$ en WCAG AA) |

### 4.3 Centrado Óptico de Íconos Asimétricos
Los íconos cuya masa visual se concentra en un extremo (triángulo *Play*, flechas direccionales, chevrons dentro de botones circulares) se perciben desplazados si se alinean solo por el centro matemático de su caja (`viewBox`). Deben compensarse ópticamente desplazando el glifo hacia su vértice más ligero (`1px` a `2px`):

```css
/* Botón circular base con target táctil mínimo >= 44px */
.icon-circle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  border-radius: var(--radius-pill);
}

/* Compensaciones ópticas según masa visual del glifo */
.icon-optical-play > svg {
  transform: translateX(1.5px); /* El triángulo apunta a la derecha; compensa peso izquierdo */
}

.icon-optical-chevron-right > svg {
  transform: translateX(1px);
}

.icon-optical-chevron-left > svg {
  transform: translateX(-1px);
}

.icon-optical-arrow-up-right > svg {
  transform: translate(0.5px, -0.5px);
}
```

Alternativamente, en controles de audio o reproducción dedicados puede aplicarse `padding-left: 2px` compensado sobre el contenedor del icono.

### 4.4 Compensación Óptica de *Padding* (*Optical Padding Compensation*)
En píldoras y botones que combinan un ícono inicial (*leading*) o final (*trailing*) con texto, un `padding-inline` simétrico genera la ilusión de exceso de aire en el lado del ícono (porque el glifo ocupa menos masa sólida y tiene márgenes internos dentro de su `viewBox`). Para equilibrar la masa visual, reduce el *padding* del lado del ícono respecto al lado del texto (regla práctica `12px` lado ícono / `16px` lado texto, o `2px–4px` menos en el extremo del glifo):

```css
/* Botón o píldora con ícono inicial (leading icon) */
.pill-leading-icon {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding-block: 0;
  padding-inline-start: 12px; /* Lado del ícono compensado */
  padding-inline-end: 16px;   /* Lado del texto */
  border-radius: var(--radius-pill);
}

/* Botón o píldora con ícono final (trailing icon / chevron) */
.pill-trailing-icon {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding-block: 0;
  padding-inline-start: 16px; /* Lado del texto */
  padding-inline-end: 12px;   /* Lado del ícono compensado */
  border-radius: var(--radius-pill);
}
```

* Esta compensación aplica exclusivamente a contenedores asimétricos (`ícono + etiqueta`). Botones solo-texto o solo-ícono conservan *padding* estrictamente simétrico (§3.3).

---

## 5. Píldoras Activas *Obsidian Ink*, Barras Cápsula y Controles Flotantes

En composiciones luminosas de vidrio físico, los controles interactivos primarios y los estados seleccionados necesitan un **ancla cromática de alto contraste** que guíe la mirada sin ruido visual.

### 5.1 Pareja Cromática *Obsidian Ink* (Contraste > 15:1)
En lugar de rellenos grises ambiguos o gradientes saturados, las píldoras activas, los botones primarios y la pestaña seleccionada de controles segmentados utilizan **Obsidian Ink** frío:

| Modo | Fondo Activo (`--control-active-bg`) | Texto Activo (`--control-active-text`) | Contraste Aproximado |
| :--- | :--- | :--- | :--- |
| **Modo Claro (Óptica Glacial)** | `#101522` (Obsidiana Fría) | `#f7f9fc` (Aluminio Claro) | **17.4 : 1** (WCAG AAA) |
| **Modo Oscuro (Cámara Oscura)** | `#f2f6fa` (Hielo Luminoso) | `#101522` (Obsidiana Fría) | **16.9 : 1** (WCAG AAA) |

### 5.2 Patrón de Barra Cápsula y Control Segmentado Accesible
Combina un riel **cóncavo** (`--bg-surface-recessed` + `--shadow-concave`) con una píldora activa **convexa** *Obsidian Ink* (o un lente móvil translúcido según [`references/liquid-lens-motion.md`](liquid-lens-motion.md)) y targets táctiles $\ge 44\times44\text{px}$:

```css
/* Barra flotante tipo cápsula (cabecera o dock) */
.floating-pill-bar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

/* Riel cóncavo de control segmentado (ej. Auto / Claro / Oscuro) */
.segmented-control {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
}

/* Cada botón garantiza ergonomía táctil >= 44x44px */
.segmented-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-secondary);
  font-weight: 500;
  cursor: pointer;
  transition: background-color 180ms ease, color 180ms ease, transform 150ms var(--spring-snappy);
}

.segmented-btn[aria-pressed="true"],
.segmented-btn[aria-selected="true"],
.segmented-btn.is-active {
  background: var(--control-active-bg);
  color: var(--control-active-text);
  box-shadow: 0 2px 6px rgba(16, 21, 34, 0.16);
}

.segmented-btn:active {
  transform: scale(0.97);
}
```

### 5.3 Accesibilidad Universal: Foco Smart TV, WCAG 2.2 AA y Movimiento Reducido

1. **Targets Táctiles $\ge 44\times44\text{px}$:** Todo botón, chip interactivo, botón de cierre, control de carrusel y opción segmentada debe mantener una caja interactiva mínima de `44px × 44px` (pueden usarse pseudoelementos o *padding* transparente si el glifo visual es más compacto).
2. **Foco `:focus-visible` Ampliado (Teclado y Smart TV 10-Foot UI):**
   ```css
   :where(button, a, input, select, textarea, [tabindex]):focus-visible {
     outline: 3px solid var(--accent);
     outline-offset: 3px;
   }

   /* Entornos de gran formato / Smart TV (10-foot UI a 3 metros) */
   @media (min-width: 1920px) and (hover: none), (pointer: coarse) and (min-width: 1280px) {
     :where(button, a, [role="tab"]):focus-visible {
       outline-width: 4px;
       outline-offset: 4px;
       transform: scale(1.03);
     }
   }
   ```
3. **Contraste WCAG 2.2 AA en Claro y Oscuro:**
   * Texto normal $\ge 4.5:1$, texto grande $\ge 3:1$, bordes y controles interactivos $\ge 3:1$, evaluado sobre la superficie resultante (incluyendo el desenfoque del vidrio sobre los velos ambientales).
   * `--text-tertiary` debe mantenerse siempre sobre `4.5:1` en ambos temas (`#556277` sobre lienzo glacial `#ecf1f6`; `#8b99af` sobre Cámara Oscura `#090c12`).
4. **Respeto a `prefers-reduced-motion`:**
   ```css
   @media (prefers-reduced-motion: reduce) {
     .segmented-btn,
     .floating-pill-bar,
     .liquid-glass {
       transition: none !important;
       animation: none !important;
     }

     .segmented-btn:active {
       transform: none;
     }
   }
   ```

---

## 6. CSS Modern Baseline (2025/2026): Artesanía Nativa Sin JS Extra

Loupe prioriza primitivas nativas del navegador para reducir JavaScript, evitar librerías de posicionamiento/animación innecesarias y mantener 60fps reales sobre superficies *Liquid Glass*:

### 6.1 Popover API + `<dialog>` + `@starting-style` (Entrada/Salida Sin JS)
Combina `popover` o `<dialog>` con `transition-behavior: allow-discrete` y `@starting-style` para transiciones suaves desde `scale(0.96)` (regla Emil Kowalski) respetando `prefers-reduced-motion`:

```html
<button popovertarget="info-sheet" class="btn-secondary">Detalles ópticos</button>
<div id="info-sheet" popover class="liquid-glass glass-popover">
  <p>Superficie nativa en Top Layer sin z-index hacks.</p>
</div>
```

```css
.glass-popover,
dialog.glass-modal {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
  transition:
    opacity 180ms ease-out,
    transform 220ms var(--ease-apple-spring),
    overlay 220ms allow-discrete,
    display 220ms allow-discrete;
}

.glass-popover:popover-open,
dialog.glass-modal[open] {
  opacity: 1;
  transform: translateY(0) scale(1);
}

@starting-style {
  .glass-popover:popover-open,
  dialog.glass-modal[open] {
    opacity: 0;
    transform: translateY(6px) scale(0.96);
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-popover,
  dialog.glass-modal {
    transition: none;
    transform: none;
  }
}
```

### 6.2 CSS Anchor Positioning (Menús y Tooltips Sin Popper/Floating UI)
Ancla popovers y menús contextuales a su disparador con reposicionamiento automático al borde del viewport:

```css
.trigger-btn {
  anchor-name: --loupe-trigger;
}

.anchored-popover {
  position: fixed;
  position-anchor: --loupe-trigger;
  position-area: block-end span-inline-end;
  position-try-fallbacks: flip-block, flip-inline;
  margin-block-start: var(--space-2);
}
```

### 6.3 Scroll-Driven Animations (`animation-timeline: view()`)
Para revelados editoriales simples, sustituye GSAP/ScrollTrigger por animaciones nativas en el hilo compositor, **siempre** condicionadas a `@media (prefers-reduced-motion: no-preference)`:

```css
@keyframes loupe-reveal {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal-on-scroll {
      animation: loupe-reveal linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 32%;
    }
  }
}
```

### 6.4 Color Perceptual `oklch()` con Respaldo sRGB Obligatorio
Define siempre un fallback hexadecimal/sRGB primero y mejora progresivamente a `oklch()` dentro de `@supports (color: oklch(0 0 0))` para rampas perceptualmente uniformes en pantallas P3 sin romper contraste WCAG 2.2 AA:

```css
:root {
  --accent: #1d5ce6;
  --bg-main: #ecf1f6;
}

@supports (color: oklch(0 0 0)) {
  :root {
    --accent: oklch(0.518 0.214 261.8);
    --bg-main: oklch(0.955 0.009 248.0);
  }

  [data-theme="dark"] {
    --accent: oklch(0.706 0.162 254.2);
    --bg-main: oklch(0.150 0.014 260.0);
  }
}
```

### 6.5 Curvas Físicas de Desaceleración Calibradas (*Calibrated Physical Easing*)
En alineación con los invariantes de movimiento de **`21ar/open-ui`** (`1188853640` y `1379141033`, *start → peak → settle* con seguimiento directo y asentamiento firme), las transiciones de interfaz utilizan **desaceleración física calibrada sin rebote caricaturesco (*zero cartoonish overshoot*)**. Se prohíben curvas elásticas exageradas (`cubic-bezier(..., > 1.05)`) en menús, tabs, popovers y cajones:

| Rol de Movimiento | Curva Canónica | Duración | Uso Recomendado |
| :--- | :--- | :---: | :--- |
| **Respuesta Táctil (`--ease-press`)** | `cubic-bezier(0.2, 0, 0, 1)` | `120ms–160ms` | Pulsación `:active`, toggle y foco instantáneo |
| **Spring Snappy (`--spring-snappy`)** | `cubic-bezier(0.2, 0.9, 0.25, 1)` | `240ms–320ms` | *Sliding Liquid Lens*, controles segmentados y *Dynamic Pill* |
| **Spring Fluid (`--spring-fluid`)** | `cubic-bezier(0.16, 1, 0.3, 1)` | `260ms–320ms` | *Morphing Glass Menu* (`clip-path` + `transform`), popovers y drawers |
| **Salida Ágil (`--ease-exit`)** | `cubic-bezier(0.4, 0, 1, 1)` | `120ms–170ms` | Cierre de popovers/diálogos (~30% más rápido que la entrada) |

* Toda transición debe animar únicamente propiedades de compositor (`transform`, `opacity`, `clip-path`) — **nunca** `width`/`height` (`no-layout-morph-transition`) — y colapsar limpiamente bajo `@media (prefers-reduced-motion: reduce)` (`--spring-snappy: linear`, `--spring-fluid: linear`, `--duration-lens: 0ms`).

---

## 7. Checklist de Aceptación Óptica (Fases 3, 5, 9 y 10)

Antes de aprobar una interfaz o cerrar la auditoría final, certifica cada punto en **modo claro (*Óptica Glacial*) y modo oscuro (*Cámara Oscura*)**:

- [ ] **Luz única coherente:** Todas las superficies elevadas iluminan arriba-izquierda (`--specular-rim`) y proyectan sombra abajo-derecha (`--shadow-convex` / `--shadow-floating`); las cavidades y micro-chips `.tech-chip` se hunden con `--shadow-concave`.
- [ ] **Cero glow imposible:** Ningún contenedor o botón opaco emite halos neón saturados sin dirección física.
- [ ] **Liquid Glass de 4 capas y `blur-budget`:** Todo panel de vidrio combina desenfoque (`backdrop-filter`), borde especular + *hairline*, refracción interna sutil y elevación multi-stop, aplicado solo con jerarquía espacial (`<= 10` superficies activas por vista).
- [ ] **Liquid Lens Motion & `no-layout-morph-transition`:** Docks deslizantes, menús morphing y píldoras dinámicas usan únicamente `transform`, `clip-path` y `opacity` (`--spring-snappy`, `--spring-fluid`, cero animaciones de `width`/`height`, *squash & stretch* acotado `<= 1.08/0.94`, restauración exacta de foco).
- [ ] **Alineación por carriles y Gestalt:** Listas y paneles respetan carriles verticales consistentes (`tabular-nums` en valores), `gap_interno` (`8–12px`) $<$ `gap_externo` (`20–28px`) y simetría de espaciado entre hermanos.
- [ ] **Radios concéntricos estrictos (`audit-concentric`):** Todo elemento anidado cumple $R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$.
- [ ] **Jerarquía < 1s, centrado óptico y compensación de padding:** El dato protagonista domina de inmediato sobre título y metadato; íconos asimétricos (*Play*, flechas, chevrons) llevan compensación óptica (`1px–2px`); píldoras y botones con ícono compensan `padding-inline` (`12px` lado ícono / `16px` lado texto).
- [ ] **CSS Modern Baseline y desaceleración física calibrada:** Popovers/modales usan Popover API/`<dialog>` + `@starting-style`, curvas físicas sin overshoot caricaturesco (`21ar/open-ui`), reveals simples usan `animation-timeline: view()` con guardia `prefers-reduced-motion`, y `oklch()` incluye fallback sRGB.
- [ ] **Obsidian Ink y accesibilidad universal:** Controles activos usan *Obsidian Ink* frío (`> 16:1`), todos los targets miden $\ge 44\times44\text{px}$, el foco `:focus-visible` es nítido y ampliado para Smart TV, WCAG 2.2 AA se cumple en ambos temas (`--lens-surface`, `--pill-bg`/`--pill-text`, `--bg-surface-ice`) y `prefers-reduced-motion` / `prefers-reduced-transparency` degradan limpiamente.
- [ ] **Spatial Studio Glass & Micro-Telemetry:** Cabeceras atmosféricas disueltas llevan *Atmospheric Contrast Scrim* `>= 4.5:1`, micro-visualizaciones usan CSS/SVG nativo con `tabular-nums`, docks flotantes aplican ícono activo sólido / inactivo trazo `1.5px` y mini-mapas mantienen paleta neutra + radios concéntricos.

---

## 8. Extensión Espacial: Spatial Studio Glass & Micro-Telemetry

Para interfaces de dashboards, telemetría, IoT, movilidad y configuradores 3D de producto, consulta el módulo dedicado [`references/spatial-studio-glass.md`](spatial-studio-glass.md), que documenta con patrones CSS/SVG cero-dependencias:

1. **Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim:** disolución en niebla con `mask-image` y velo de contraste obligatorio WCAG 2.2 AA (`>= 4.5:1`).
2. **Zero-Dependency Micro-Telemetry:** arcos de trayectoria SVG con marcador de vidrio, barras de espectro continuo con *glass thumb*, barras finas de alto contraste y métricas bicolores (`valor` + `unidad` con `tabular-nums`).
3. **Floating Capsule Docks & Icon Semantics:** Arquetipo A (cápsula + FAB circular separado) y Arquetipo B (barra con FAB central elevado), con semántica activo-sólido / inactivo-trazo `1.5px`, targets `>= 44×44px` y navegación única en el DOM.
4. **Media & Map Harmonization:** previews y mini-mapas en paleta neutra con radios concéntricos ($R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$).

---

## 9. Extensión de Movimiento Óptico: Liquid Lens Motion (`v1.1.0`)

Para controles interactivos de cristal en movimiento y microinteracciones táctiles de 60 fps, consulta el módulo dedicado [`references/liquid-lens-motion.md`](liquid-lens-motion.md) y su implementación reutilizable cero-dependencias en `scripts/liquid-lens.js`:

1. **Sliding Liquid Lens (Capsule Dock / Segmented Controls):** lente deslizante con *squash & stretch* acotado (`<= 1.08 / >= 0.94`), refracción SVG progresiva + fallback `--lens-blur`, `--lens-specular` y micro-dispersión `--lens-dispersion-border` solo en el borde activo (`21ar/open-ui` `1188853640`).
2. **Morphing Glass Menu (Button → Popover/Menu):** transición continua FLIP + `clip-path` + `transform` (cero animaciones de `width`/`height`), filas clickeables `>= 44×44px` y restauración exacta del foco (`21ar/open-ui` `1379141033`).
3. **Dynamic Pill / Action Toast:** cápsula de estado anclada con `aria-live="polite"`, `CLS = 0` y curvas `--spring-snappy` / `--spring-fluid`.

