# Spatial Studio Glass & Micro-Telemetry (WebAtelier v2.9.0)

Este módulo extiende `references/optical-craft-and-lighting.md` con cuatro patrones de composición espacial y micro-visualización táctil cero-dependencias orientados a dashboards, telemetría, IoT, movilidad y configuradores 3D de producto.

> **Regla fundamental:** Toda superficie espacial hereda la **fuente de luz única arriba-izquierda**, las **4 capas de Liquid Glass físico**, los **radios concéntricos estrictos** y el **contraste WCAG 2.2 AA** en modo claro y oscuro.

---

## 1. Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim

Las cabeceras atmosféricas, meteorológicas o fotográficas no deben cortarse con una línea dura sobre la tarjeta inferior ni sacrificar legibilidad sobre zonas claras (cielo, nubes o reflejos especulares).

### 1.1 Disolución hacia superficie de vidrio
La atmósfera se funde en bruma continua hacia la superficie translúcida inferior mediante `mask-image` (o degradados multi-stop suavizados) para eliminar bordes rígidos entre cielo/escena y contenido:

```css
.horizon-stage {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-outer);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--specular-rim), var(--shadow-convex);
}

/* Capa atmosférica que se disuelve en niebla hacia el vidrio inferior */
.horizon-atmosphere {
  position: absolute;
  inset: 0 0 auto 0;
  height: 62%;
  pointer-events: none;
  background:
    radial-gradient(62% 72% at 22% 16%, var(--horizon-sky-glow), transparent 68%),
    linear-gradient(180deg, var(--horizon-sky-start) 0%, var(--horizon-sky-mid) 56%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 54%, rgba(0, 0, 0, 0.35) 78%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0%, #000 54%, rgba(0, 0, 0, 0.35) 78%, transparent 100%);
}
```

### 1.2 Atmospheric Contrast Scrim (Obligatorio para WCAG 2.2 AA)
Siempre que exista tipografía, cifras o controles sobre la zona atmosférica, se exige un **velo de contraste direccional** (`--horizon-scrim`) que garantice una relación **>= 4.5:1** en texto normal y **>= 3:1** en texto grande o íconos, incluso sobre áreas luminosas:

```css
.horizon-scrim {
  position: absolute;
  inset: 0 0 auto 0;
  height: 58%;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    var(--horizon-scrim-top) 0%,
    var(--horizon-scrim-mid) 55%,
    transparent 100%
  );
}

.horizon-header-content {
  position: relative;
  z-index: 1;
  color: var(--horizon-text); /* >= 4.5:1 sobre --horizon-scrim-top compuesto */
}
```

* **Prohibición:** Nunca coloques texto blanco puro sobre un cielo claro sin `--horizon-scrim`, ni texto oscuro sobre una fotografía nocturna sin respaldo de contraste.
* **`prefers-reduced-transparency: reduce`:** Reemplaza el velo translúcido por una banda sólida con contraste verificado (`--bg-surface-elevated` + `--text-primary`).

---

## 2. Zero-Dependency Micro-Telemetry (CSS / SVG Nativo)

Para tarjetas compactas de estado y métricas en vivo, evita cargar librerías pesadas de gráficos (`Chart.js`, `ECharts`, `D3`) cuando CSS y SVG semántico ofrecen mayor nitidez óptica y cero sobrecarga de red.

### 2.1 Tipografía Mixta Número + Unidad (`tabular-nums`)
Separa visualmente el **valor protagonista** de su **unidad** en la misma línea base para lectura en `< 1s` sin saltos de ancho durante actualizaciones en vivo:

```html
<div class="metric-bicolor">
  <span class="metric-bicolor-value">2.48</span>
  <span class="metric-bicolor-unit">kWh</span>
</div>
```

```css
.metric-bicolor {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-variant-numeric: tabular-nums;
}

.metric-bicolor-value {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: var(--text-primary);
}

.metric-bicolor-unit {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-tertiary); /* >= 4.5:1 en claro y oscuro */
}
```

### 2.2 Arco de Trayectoria SVG con Marcador de Vidrio
Trazo discontinuo suave (`stroke-dasharray`) con un nodo translúcido posicionado sobre la curva Bézier:

```html
<svg class="trajectory-arc-svg" viewBox="0 0 280 116" role="img" aria-label="Trayectoria de ciclo al 68%">
  <path
    class="trajectory-arc-track"
    d="M 20 102 Q 140 -6 260 102"
    fill="none"
    stroke-width="1.5"
    stroke-dasharray="4 5"
    stroke-linecap="round"
  />
  <circle class="trajectory-glass-node" cx="184" cy="54" r="9" />
</svg>
```

```css
.trajectory-arc-track {
  stroke: var(--border-hairline-strong);
}

.trajectory-glass-node {
  fill: var(--glass-thumb-bg);
  stroke: var(--glass-thumb-border);
  stroke-width: 1.5;
  filter: drop-shadow(0 3px 6px rgba(20, 21, 24, 0.16));
}
```

### 2.3 Barra de Espectro Continuo con *Glass Thumb* Translúcido
Ideal para índices ambientales, temperatura cromática o carga térmica. Usa una pista cóncava con gradiente continuo tokenizado (`--spectrum-track`) y un marcador de vidrio físico posicionado por porcentaje (`--thumb-pos`):

```css
.spectrum-bar {
  position: relative;
  height: 10px;
  border-radius: var(--radius-pill);
  background: var(--spectrum-track);
  box-shadow: var(--shadow-concave);
}

.spectrum-glass-thumb {
  position: absolute;
  top: 50%;
  left: clamp(6%, var(--thumb-pos, 50%), 94%);
  width: 18px;
  height: 18px;
  transform: translate(-50%, -50%);
  border-radius: var(--radius-pill);
  background: var(--glass-thumb-bg);
  backdrop-filter: blur(8px) saturate(160%);
  -webkit-backdrop-filter: blur(8px) saturate(160%);
  border: 1.5px solid var(--glass-thumb-border);
  box-shadow: var(--specular-rim), 0 3px 8px rgba(20, 21, 24, 0.22);
}
```

> Si la barra es interactiva, vincula un `<input type="range">` accesible (target táctil `>= 44px` de alto) o sincroniza `aria-valuenow`, `aria-valuemin` y `aria-valuemax` en un control `role="slider"`.

### 2.4 Barra de Progreso Fina de Alto Contraste
Pista cóncava esbelta (`4px–6px`) con relleno sólido en ancla *Obsidian Ink* (`--progress-thin-fill` / `--control-active-bg`), evitando degradados neón:

```css
.progress-thin-track {
  width: 100%;
  height: 5px;
  border-radius: var(--radius-pill);
  background: var(--progress-thin-track);
  box-shadow: var(--shadow-concave);
  overflow: hidden;
}

.progress-thin-fill {
  height: 100%;
  width: var(--progress-pct, 70%);
  border-radius: var(--radius-pill);
  background: var(--progress-thin-fill);
  transition: width var(--duration-normal) var(--ease-apple-spring);
}
```

---

## 3. Floating Capsule Docks & Icon Semantics

Las barras de navegación flotantes en superficies espaciales siguen dos arquetipos estrictos, siempre con **una única estructura de navegación en el DOM** (sin duplicar menús ocultos) y **targets táctiles `>= 44×44px`**.

### 3.1 Los Dos Arquetipos Oficiales

| Arquetipo | Geometría | Cuándo elegirlo |
| :--- | :--- | :--- |
| **A. Capsule + Detached Circular FAB** | Cápsula translúcida de 3–5 ítems (`border-radius: 9999px`) separada `10px–12px` de un botón circular independiente (`+` o acción primaria) de **idéntica altura, radio y material físico**. | Apps de telemetría, monitoreo o utilidades donde la acción primaria es contextual y debe despegarse de la navegación. |
| **B. Elevated Center FAB Bar** | Barra flotante continua con grupos simétricos (2 ítems a la izquierda, 2 a la derecha) y un FAB circular central elevado ligeramente sobre el eje horizontal. | Dashboards operativos y movilidad con acción principal protagonista equidistante a ambos pulgares. |

```css
/* Arquetipo A: Cápsula + FAB Circular Separado */
.dock-row-detached {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
}

.dock-capsule {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 6px;
  min-height: 56px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

.dock-fab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  min-width: 44px;
  min-height: 44px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-elevated);
  color: var(--text-primary);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
  cursor: pointer;
}

/* Arquetipo B: Barra con FAB Central Elevado */
.dock-bar-centered {
  display: grid;
  grid-template-columns: repeat(2, minmax(44px, 1fr)) 60px repeat(2, minmax(44px, 1fr));
  align-items: center;
  gap: var(--space-1);
  padding: 6px var(--space-3);
  border-radius: var(--radius-outer);
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

.dock-bar-centered .dock-fab {
  margin-top: -14px;
  justify-self: center;
}
```

### 3.2 Semántica de Íconos (Activo Sólido vs. Inactivo Trazo)
La distinción entre destino actual y destinos inactivos se expresa por **peso de masa visual**, no por halos de color:

* **Ícono Activo (`aria-current="page"` / `aria-pressed="true"`):** relleno sólido (`fill="currentColor"`, `stroke="none"`) en `--text-primary`.
* **Ícono Inactivo:** trazo limpio (`fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"`, `stroke-linecap="round"`, `stroke-linejoin="round"`) en `--text-secondary`.
* **Ergonomía y Foco:** Todo botón del dock mide al menos `44×44px`, guarda `:hover` dentro de `@media (hover: hover)` y conserva `:focus-visible` de alto contraste (`outline: 4px solid var(--accent)`).

---

## 4. Media & Map Harmonization (Paleta Neutra + Concentricidad)

Cuando una tarjeta de telemetría integra un mini-mapa, plano técnico o vista previa multimedia, nunca debe inyectar colores saturados de mapa callejero genérico que rompan el equilibrio 60-30-10.

1. **Paleta cartográfica neutra tokenizada:** usa tokens dedicados en `styles/anti-ai-reset-and-tokens.css` (`--map-land`, `--map-water`, `--map-road`, `--map-pin`) con saturación contenida en claro y oscuro.
2. **Radios concéntricos estrictos:** si la tarjeta contenedora usa `--radius-outer` y un padding `pad`, el marco del mini-mapa aplica:
   $$R_{\text{mapa}} = \max(4\text{px}, \, R_{\text{externo}} - \text{pad})$$
3. **Bisel de integración:** rodea el preview con `1px solid var(--border-hairline)` y `overflow: hidden` para que el recorte se integre físicamente en la placa de vidrio.

---

## 5. Checklist Rápido de Aceptación Spatial Studio Glass

- [ ] Toda cabecera con *Atmospheric Horizon Dissolve* incluye *Atmospheric Contrast Scrim* verificado `>= 4.5:1` en modo claro y oscuro.
- [ ] Las métricas bicolores usan `font-variant-numeric: tabular-nums`, tinta primaria para el número y tinta terciaria (`>= 4.5:1`) para la unidad.
- [ ] Los micro-widgets (arco SVG, barra de espectro con *glass thumb*, barra fina) funcionan con CSS/SVG nativo sin librerías externas y respetan `prefers-reduced-motion`.
- [ ] Los docks flotantes siguen el Arquetipo A o B, con ícono activo en relleno sólido e inactivo en trazo `1.5px`, targets `>= 44×44px` y navegación única en el DOM.
- [ ] Los mini-mapas y previews respetan la paleta neutra tokenizada y la fórmula de radios concéntricos.
