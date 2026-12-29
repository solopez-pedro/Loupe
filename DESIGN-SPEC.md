# DESIGN-SPEC.md — Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion")

- **Estado activo:** `v1.1.0` ("Industrial Ice-Glass & Liquid Lens Motion") en rama dedicada (`feat/v1.1-ice-glass-liquid-lens`) — ver **PARTE H** abajo
- **Alcance:** Evolución de especificación arquitectónica (`v2.7.0 → v3.1.0 → Loupe v1.0.0 → Loupe v1.1.0`) incorporando el 7.º arquetipo **Industrial Ice-Glass**, el sistema de movimiento compositor-only **Liquid Lens Motion** (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`), el banco 3D **UI Material Bench** y las reglas deterministas `blur-budget` y `no-layout-morph-transition`
- **Invariantes no negociables:** Un único `<nav>` en el DOM (`< 880px`), `blur-budget` (`<= 10` superficies activas `backdrop-filter: blur()` por vista), `no-layout-morph-transition` (cero animaciones de `width`/`height` en menús/popovers/píldoras/lentes), paridad 100% entre `styles/loupe-tokens.css`, `configs/theme.json` y `themes/loupe-optical-{light,dark}.json`, contraste WCAG 2.2 AA (`>= 4.5:1`) en todos los estados (incluidos `--lens-surface`, `--pill-bg`/`--pill-text`, `--bg-surface-ice`, hover/copiado, pills de excepción y mid-scrim), `CLS = 0`, cero Dead UI, cero `style="..."` inline y radios concéntricos estrictos.

---

## PARTE A — Actualización de la Skill (`SKILL.md`, `references/`, `scripts/`)

### A.1 Nuevo módulo de referencia: `references/optical-craft-and-lighting.md`
Crear este documento y referenciarlo desde `SKILL.md` (Pilar 1, Fase 3 y Fase 5) con 5 reglas obligatorias:

1. **Ley de Fuente de Luz Única (Physical Lighting):**
   - Toda interfaz declara una única dirección de luz (por defecto: **arriba-izquierda / cenital suave**).
   - **Prohibición de Glow Imposible:** Ningún borde o contenedor opaco puede emitir un halo difuso de color hacia el exterior que contradiga la física del material.
   - **Convexo (elevado / botones / tarjetas / docks):** borde superior-izquierdo iluminado (`inset 0 1px 0`) + sombra proyectada hacia afuera (abajo-derecha) multi-stop.
   - **Cóncavo (cavidades / tracks / inputs / diales hundidos):** sombra interior (`inset`) en el borde superior-izquierdo + ligero catch-light en el borde inferior-derecho.

2. **Liquid Glass Físico (4 capas obligatorias):**
   - Nunca se implementa vidrio solo bajando `opacity`.
   - Todo elemento de vidrio flotante combina:
     1. Superficie translúcida con `backdrop-filter: blur(20px–24px) saturate(165%)`.
     2. Borde especular superior/izquierdo (`inset 0 1px 0 rgba(255,255,255,0.88)` en claro; `0.14` en oscuro) + hairline externo sutil.
     3. Refracción / profundidad óptica sutil (velo interno direccional o gradiente especular tenue que simula espesor del cristal).
     4. Elevación externa (`box-shadow` multi-stop suave) que despega el control del lienzo.
   - **Límite Anti-AI:** Se reserva para superficies flotantes, tarjetas Bento clave, controles segmentados y docks; jamás se aplica sin jerarquía espacial.

3. **Alineación por Carriles y Agrupación Gestalt:**
   - Listas, tablas y paneles de ajuste deben respetar ejes verticales consistentes: carril de ícono, carril de etiqueta, carril de valor y carril de acción.
   - **Ley de Proximidad:** `gap_interno` (dentro de un grupo relacionado, ej. `8px–12px`) siempre debe ser claramente menor que `gap_externo` (entre grupos distintos, ej. `20px–28px`).
   - **Simetría de Espaciado:** Mismo padding horizontal/vertical dentro de un contenedor y distancias idénticas entre controles hermanos y su botón central (prohibido `10px` de un lado y `12px` del otro).

4. **Correcciones Ópticas (Visual Polish):**
   - **Radios Concéntricos Estrictos:** $R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$. Aplicar rigurosamente entre tarjetas y sub-tarjetas, barras flotantes y pestañas activas, modales y bordes de viewport.
   - **Jerarquía de Entrada:** Nunca igualar tamaño y peso entre título, dato principal y metadato. El ojo debe identificar en <1 segundo qué es el dato protagonista.
   - **Centrado Óptico de Íconos Asimétricos:** Íconos con mayor masa visual a un lado (triángulo *Play*, flechas direccionales, chevrons dentro de círculos) deben compensarse con un desplazamiento óptico (`translateX(1px)` a `2px` o `padding-left` compensado) en lugar de depender solo del centro matemático de la caja.

### A.2 Actualizaciones a archivos existentes de la Skill
- **`references/design-brainstorming.md`:** Agregar un **5.º arquetipo estético oficial**: **Luminous Atmospheric Glass** (lienzo alabastro con luz ambiental fría/cálida ultra-tenue, vidrio físico con borde especular, anclas interactivas en negro obsidiana sólido y datos en cápsulas suaves).
- **`references/anti-ai-design.md`:** Refinar la regla de *Glow* y *Frosted Glass* para diferenciar explícitamente el **glow neón artificial / vidrio indiscriminado (prohibido)** del **relieve físico con luz direccional y Liquid Glass estructurado (aprobado)**.
- **`references/design-system.md` y `references/apple-design.md`:** Incorporar los tokens de iluminación convexa/cóncava, las parejas cromáticas de *Obsidian Pill Active* y la regla de centrado óptico.
- **`SKILL.md`:** Sumar los triggers y el resumen de *Optical Craft & Physical Lighting*.
- **`scripts/loupe-auditor.js` y `scripts/test-auditor.js`:** Agregar chequeo que detecte halos neón/glow imposibles (`box-shadow` saturado sin desplazamiento direccional) sin generar falsos positivos sobre sombras ambientales multi-stop neutras.

---

## PARTE B — Rediseño de la Web Showcase (`index.html`, `news.html`, `styles/`)

### B.1 Dirección Visual: "Luminous Atmospheric Glass + Obsidian Anchor"
Evolucionar el estilo Cupertino hacia una estética luminosa, aérea y táctil, manteniendo 100% la seriedad de estudio arquitectónico:

- **Lienzo ambiental (60%):** Base alabastro fría (`#F4F6FA`) con dos velos de luz atmosférica fija y muy sutiles en el fondo (`pointer-events: none`, baja saturación: bruma periwinkle `#D8E2F8` + resplandor durazno cálido `#FDE3D2` detrás de las tarjetas traslúcidas). *Nunca* degradados morado-azul saturados.
- **Superficies de Vidrio Físico (30%):** Tarjetas Bento, cabecera flotante tipo cápsula, switcher de tema y dock/controles con vidrio esmerilado luminoso, borde especular superior blanco, sombra multi-stop suave y **máximo 1 tarjeta protagonista por grilla Bento** con tinte durazno cálido suave (`--surface-warm-glass`) para romper la monotonía y guiar la vista.
- **Ancla Interactiva Obsidiana (10%):** Botones primarios, pestañas activas de controles segmentados (`Auto / Claro / Oscuro`, toggles del Playground, filtros) y estados activos en **negro obsidiana sólido (`#141518`) con texto blanco `#FFFFFF`** en modo claro (invertido a `#F5F7FA` con texto `#141518` en modo oscuro).
- **Acento de Datos y Semántica:** Azul cobalto limpio (`#2563EB`) exclusivamente para enlaces inline, métricas de tendencia y foco de accesibilidad; durazno suave (`#F5B895`) y periwinkle (`#B9C7EE`) para gráficos/barras en cápsula (*pill bars*) en la sección de métricas VS y Playground.

### B.2 Tokens CSS exactos (`styles/loupe-tokens.css` y `styles/landing.css`)

```css
:root {
  /* 60% Lienzo Ambiental Diurno */
  --bg-main: #f4f6fa;
  --bg-ambient-cool: rgba(186, 204, 245, 0.36);
  --bg-ambient-warm: rgba(250, 211, 185, 0.34);

  /* 30% Superficies de Vidrio Físico & Relieve */
  --bg-surface: rgba(255, 255, 255, 0.68);
  --bg-surface-elevated: rgba(255, 255, 255, 0.86);
  --bg-surface-recessed: rgba(20, 21, 24, 0.045); /* Cavidades / tracks */
  --bg-surface-warm: linear-gradient(145deg, rgba(254, 224, 203, 0.72), rgba(255, 248, 243, 0.84));
  --bg-overlay: rgba(244, 246, 250, 0.82);

  /* Tinta Sólida Alto Contraste (WCAG AA/AAA) */
  --text-primary: #141518;     /* > 14:1 sobre lienzo */
  --text-secondary: #475061;   /* > 7.5:1 */
  --text-tertiary: #505a6c;    /* > 6.5:1 */

  /* 10% Ancla Interactiva Obsidiana + Acento Semántico */
  --control-active-bg: #141518;
  --control-active-text: #ffffff;
  --accent: #2563eb;
  --accent-hover: #1d4ed8;
  --accent-text: #ffffff;
  --accent-surface: rgba(37, 99, 235, 0.10);

  /* Datos & Visualización en Cápsulas */
  --viz-bar-cool: #b9c7ee;
  --viz-bar-warm-start: #f7c3a1;
  --viz-bar-warm-end: #fcebe0;
  --success-solid: #116932;
  --success-surface: rgba(17, 105, 50, 0.12);
  --danger-solid: #b91c1c;
  --danger-surface: rgba(185, 28, 28, 0.10);

  /* Física de Luz Única (Arriba-Izquierda) */
  --glass-blur: blur(22px) saturate(165%);
  --border-hairline: rgba(20, 21, 24, 0.075);
  --border-hairline-strong: rgba(20, 21, 24, 0.14);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 1px 0 0 rgba(255, 255, 255, 0.65);
  --shadow-convex: 0 2px 6px rgba(20, 21, 24, 0.04), 0 14px 32px rgba(20, 21, 24, 0.065);
  --shadow-floating: 0 4px 12px rgba(20, 21, 24, 0.06), 0 18px 40px rgba(20, 21, 24, 0.10);
  --shadow-concave: inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85);

  /* Radios Concéntricos (R_inner = R_outer - pad) */
  --radius-outer: 28px;
  --radius-card-pad: 10px;
  --radius-inner: calc(var(--radius-outer) - var(--radius-card-pad)); /* 18px */
  --radius-pill: 9999px;
}

[data-theme="dark"] {
  --bg-main: #0b0d12;
  --bg-ambient-cool: rgba(130, 165, 235, 0.10);
  --bg-ambient-warm: rgba(243, 166, 120, 0.08);
  --bg-surface: rgba(24, 27, 34, 0.72);
  --bg-surface-elevated: rgba(34, 38, 48, 0.84);
  --bg-surface-recessed: rgba(0, 0, 0, 0.36);
  --bg-surface-warm: linear-gradient(145deg, rgba(243, 166, 120, 0.16), rgba(34, 38, 48, 0.82));
  --bg-overlay: rgba(11, 13, 18, 0.86);

  --text-primary: #f4f6fa;
  --text-secondary: #a7b0c0;
  --text-tertiary: #8e99ad;

  --control-active-bg: #f4f6fa;
  --control-active-text: #141518;
  --accent: #60a5fa;
  --accent-hover: #93c5fd;
  --accent-text: #0b0d12;

  --border-hairline: rgba(244, 246, 250, 0.10);
  --border-hairline-strong: rgba(244, 246, 250, 0.18);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.08);
  --shadow-convex: 0 4px 12px rgba(0, 0, 0, 0.32), 0 18px 36px rgba(0, 0, 0, 0.42);
  --shadow-concave: inset 1px 2px 5px rgba(0, 0, 0, 0.48), inset 0 -1px 0 rgba(255, 255, 255, 0.08);
}
```

---

## PARTE C — Evolución v2.8.0 ("Antigravity Native & Automated Craft")

- **Rama dedicada:** `feat/v2.8-antigravity-native`
- **Compatibilidad:** Google Antigravity (App, CLI `agy`, IDE, Remote Agents) + 100% paridad con Claude Code, Cursor, Codex y Pi.
- **Componentes incorporados (hoy migrados al espacio de nombres Loupe):**
  1. **Plugin Nativo Multiproveedor y Autodescubrimiento:** `.antigravity-plugin/plugin.json`, `.agents/skills.json`, `.agents/agents.json`, `rules/AGENTS.md` y paquete modular `skills/` (`loupe`, `loupe-audit`, `loupe-mem`), manteniendo `SKILL.md` optimizado (`< 24 KB`, `description <= 1024 chars` con negative triggers) en la raíz.
  2. **Hooks de Ciclo de Vida (`hooks.json`):** `SessionStart` (`scripts/hooks/session-start.js`), `PostToolUse` en ediciones `.html`/`.css` (`scripts/hooks/post-tool-use.js`) y `Stop` con protección anti-bucle `continuationActive` (`scripts/hooks/stop-gate.js`).
  3. **Subagente Auditor Independiente:** `agents/loupe-auditor.md` (`subagent: true`, perfil solo lectura).
  4. **Temas Adaptativos Oficiales (`/theme`):** `themes/loupe-optical-light.json` (`#F4F6FA` / `#141518` / `#2563EB`) y `themes/loupe-optical-dark.json` (`#0B0D12` / `#F4F6FA` / `#60A5FA`), ambos verificados WCAG 2.2 AA.
  5. **Auditores CLI Cero-Dependencias:** `scripts/audit-files.js` (`npm run audit:files`), `scripts/audit-wcag.js` + `scripts/lib/wcag-contrast.js` (`npm run audit:wcag`), `scripts/validate-antigravity.js` (`npm run validate:antigravity`) e instalador multi-agente `scripts/install.js`.
  6. **CSS Modern Baseline (2025/2026) y Dogfooding de Memoria:** Popover API + `<dialog>` + `@starting-style`, Anchor Positioning, Scroll-Driven Animations y `oklch()` con fallback sRGB en `references/optical-craft-and-lighting.md` (§6); memoria real poblada en `AGENTS.md`, `HANDOFF.md` y `docs/memory/`.

---

## PARTE D — Evolución v2.9.0 ("Spatial Studio Glass & Micro-Telemetry")

- **Estado:** Aprobado e implementado en rama dedicada `feat/v2.9-spatial-studio-glass`
- **Alcance:** Doble — Bloque 1 (Reglas de la Skill, referencias, manifiestos y pruebas) + Bloque 2 (Evolución 3D Studio Floor en `index.html`, Laboratorio de Micro-Telemetría en `showcase.html` y actualización documental en `news.html`, `README.md` y `llms.txt`).
- **Invariantes no negociables:** Cero copia literal de textos/marcos de referencias visuales; una sola hoja de tokens (`styles/loupe-tokens.css`, cero deriva); WCAG 2.2 AA en claro y oscuro (`npm run audit:wcag`); cero `CRITICAL_REJECT` ni *Dead UI* (`npm run audit:files`); targets `>= 44×44px`; navegación única en DOM; `SKILL.md` y `skills/*/SKILL.md` bajo 24,000 bytes con `description <= 1,024` caracteres; `dispose()`, `IntersectionObserver` y `prefers-reduced-motion` en 3D.

### D.1 Bloque 1 — Reglas de la Skill (`references/`, `SKILL.md`, `skills/`, manifiestos)

1. **Nuevo módulo dedicado `references/spatial-studio-glass.md` (enlazado desde `references/optical-craft-and-lighting.md` §8 y `SKILL.md`):**
   - **Atmospheric Horizon Dissolve:** Cabeceras atmosféricas/fotográficas que se funden en niebla hacia la superficie inferior de vidrio mediante `mask-image` / degradados multi-stop suaves (`--horizon-fade-mask`), siempre acompañadas de un **Atmospheric Contrast Scrim** (`--horizon-scrim`) que garantiza contraste WCAG 2.2 AA (`>= 4.5:1` en texto, `>= 3:1` en íconos/controles) incluso sobre zonas luminosas de cielo o reflejo.
   - **Zero-Dependency Micro-Telemetry (CSS/SVG nativo):**
     - *Arco de trayectoria:* `<svg>` semántico con trazo discontinuo (`stroke-dasharray`) y marcador translúcido de vidrio posicionado sobre la curva sin librerías externas.
     - *Barra de espectro continuo con Glass Thumb:* pista de espectro cromático controlado (`--spectrum-track`) y cursor translúcido (`backdrop-filter`, borde especular, hairline) sincronizado vía CSS custom property (`--thumb-pos`).
     - *Barra de progreso fina de alto contraste:* pista cóncava fina (`4px–6px`) con relleno en tinta primaria / *Obsidian Ink* (`--control-active-bg`).
     - *Tipografía mixta número + unidad:* cifra protagonista en `--text-primary` con `font-variant-numeric: tabular-nums` y unidad atenuada en `--text-tertiary` (siempre `>= 4.5:1`).
   - **Floating Capsule Docks & Icon Semantics:**
     - *Arquetipo A (Capsule + Detached Circular FAB):* cápsula principal de vidrio flotante acompañada de un botón circular independiente (`+` / acción primaria) de igual altura, radio y material físico.
     - *Arquetipo B (Elevated Center FAB Bar):* barra inferior translúcida con acción circular central elevada simétricamente entre grupos de íconos.
     - *Semántica de íconos:* estado activo con relleno sólido (`fill="currentColor"`, `--text-primary`), estado inactivo con trazo fino (`stroke-width="1.5"`, `--text-secondary`), targets táctiles `>= 44×44px` y **navegación única en el DOM** (sin duplicar menús).
   - **Media & Map Harmonization:** Integración de mini-mapas, previews cartográficos o medios visuales con paleta desaturada/neutra (`--map-surface`, `--map-water`, `--map-grid`) y radios concéntricos estrictos ($R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$).

2. **Actualización de `references/motion-3d.md`:**
   - Nueva sección **"Studio Floor 3D + Glass HUD Callouts"**: escenario Three.js con canvas transparente (`alpha: true`) integrado sobre el piso claro/escénico de la tarjeta (sin encerrar el objeto en una caja negra), piso invisible receptor con `THREE.ShadowMaterial({ opacity })` para sombra de contacto física desde luz cenital arriba-izquierda, y 1–2 callouts flotantes de *Liquid Glass* (anillo/píldora con dato en vivo) respetando `dispose()`, `IntersectionObserver` y `prefers-reduced-motion`.

3. **Actualización de `references/design-brainstorming.md`, `SKILL.md` y superficie Antigravity:**
   - Agregar el **6.º arquetipo estético oficial**: **Spatial Studio Glass** (orientado a dashboards, telemetría, IoT, movilidad y configuradores 3D de producto).
   - Mantener todos los `SKILL.md` (`SKILL.md`, `skills/loupe/SKILL.md`, `skills/loupe-audit/SKILL.md`, `skills/loupe-mem/SKILL.md`) muy por debajo del límite de 24,000 bytes y sin inflar `description`.

### D.2 Bloque 2 — Web Showcase (`styles/`, `scripts/`, `index.html`, `showcase.html`, `news.html`, docs)

1. **Tokens semánticos nuevos en `styles/loupe-tokens.css` (única fuente de verdad, modo claro y oscuro):**
   - `--studio-floor-bg` / `--studio-floor-vignette`: piso de luz suave del estudio 3D (claro alabastro en día, grafito suave en noche) sin encerrar el objeto en una caja oscura.
   - `--horizon-sky-start`, `--horizon-sky-mid`, `--horizon-scrim`, `--horizon-text-on-scrim`: atmósfera con velo de contraste verificado `>= 4.5:1` WCAG AA en `npm run audit:wcag`.
   - `--spectrum-track`, `--glass-thumb-bg`, `--glass-thumb-border`, `--progress-thin-track`, `--progress-thin-fill`: tokens de micro-telemetría táctil.
   - `--map-land`, `--map-water`, `--map-road`, `--map-pin`: paleta neutra armonizada para preview cartográfico/espacial con radios concéntricos.

2. **Evolución de `#hero-3d-stage` (`index.html`, `styles/landing.css`, `scripts/landing-3d.js`):**
   - Transicionar el escenario 3D al patrón **Studio Floor 3D**: iluminación física coherente arriba-izquierda con `castShadow`, plano de piso invisible con `THREE.ShadowMaterial` que proyecta sombra de contacto real bajo la pieza (actualizando opacidad según tema claro/oscuro), limpieza total en `cleanup()` (`dispose()` de geometrías, materiales y shadow map).
   - Añadir **2 callouts flotantes de Liquid Glass discretos** sobre el escenario (uno de índice óptico/IOR o reflectancia en píldora y otro circular compacto con estado de renderizado/material activo) sincronizados en vivo al cambiar entre Cristal Óptico, Titanio Aeroespacial y Cerámica Alabastro, sin texto redundante y respetando `prefers-reduced-motion`.

3. **Laboratorio 6 en `showcase.html` (`#lab-telemetry` — Spatial Studio Glass & Micro-Telemetry):**
   - Nueva sección interactiva en `showcase.html` (enlazada desde `.showcase-jump-bar`) con controles reales y cero *Dead UI*:
     - **Cabecera con Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim** (toggle en vivo para activar/desactivar el scrim y ver el contraste garantizado).
     - **Tarjeta de Micro-Telemetría CSS/SVG nativa (cero librerías):**
       - Arco de trayectoria SVG con trazo discontinuo y marcador de vidrio controlado por slider accesible (`input[type="range"]`).
       - Barra de espectro continuo con *glass thumb* translúcido interactivo.
       - Barra de progreso fina de alto contraste + métrica bicolor número (`--text-primary`, `tabular-nums`) + unidad (`--text-tertiary`).
       - Preview espacial/mapa armonizado en paleta neutra con radios concéntricos estrictos.
     - **Demostración interactiva de Floating Capsule Dock & Icon Semantics:** alterna entre Arquetipo A (*Capsule + Detached Circular FAB*) y Arquetipo B (*Elevated Center FAB Bar*), cambiando estados activo (relleno sólido) vs. inactivo (trazo `1.5px`) con targets `>= 44×44px`.

---

## PARTE E — Evolución v3.0.0 ("Unslop Edition — Product Craft & Subtractive Discipline")

- **Estado:** Aprobado e implementado en rama dedicada `feat/v3.0-unslop-ui`
- **Alcance:** Triple — Bloque 1 (Catálogo Anti-Slop en 5 categorías, `SKILL.md`, referencias, subagente auditor y manifiestos) + Bloque 2 (6 nuevas reglas deterministas en `scripts/loupe-auditor.js`, pruebas unitarias slop/limpio, hooks y CI) + Bloque 3 (dogfooding real con Pase Sustractivo en `index.html`, `showcase.html`, `news.html`, demo interactiva "UI Slop vs. Unslopped" y documentación pública).
- **Invariantes no negociables:** `SKILL.md` y `skills/*/SKILL.md` `< 24,000` bytes con `description <= 1,024` caracteres y *negative triggers*; cero falsos positivos en `blockquote`, rieles neutros de `1px` (`styles/news.css`) y especímenes marcados con `loupe-ignore`; `CLS = 0` en todas las imágenes y canvas; WCAG 2.2 AA en claro y oscuro (`npm run audit:wcag`); cero `CRITICAL_REJECT` ni *Dead UI* (`npm run audit:files`); una única hoja de tokens (`styles/loupe-tokens.css`).

### E.1 Catálogo Anti-Slop (5 Categorías — `references/anti-ai-design.md`)
Consolidación sin duplicidades de las 28 huellas previas + las 10 reglas de disciplina sustractiva:
1. **Visual:** degradados morado-azul, `background-clip: text` en `H1–H6`, halos neón imposibles, **#1 No colored left borders** (`border-left >= 3px` cromáticos en tarjetas/filas; exime `blockquote` editorial y rieles neutros `1px`), cursivas/serif solitarias, emojis en titulares, tipografía plana, vidrio plano solo-`opacity` y ruptura de concentricidad/targets `< 44px`.
2. **Copy y Densidad:** **#2 Delete extra text** (párrafos obvios en modales/secciones, ayudas redundantes bajo inputs autoexplicativos y disclaimers obvios bajo CTAs), **#4 Write plain copy** (cero buzzwords IA ni copy "simpático"/publicitario en controles y menús), **#5 Critique it, then delete more** (Pase Sustractivo obligatorio en 2 rondas antes de Fase 9), **#6 Badges are for exceptions** (pills estrictamente para excepciones/alertas, nunca en todos los registros normales) y exceso de guiones largos (`—`).
3. **Interacción y Flujos:** **#3 Never nest modals** (prohibido modal sobre modal; resolver inline), **#8 Make the full row clickable** (fila completa interactiva con chevron discreto y `:hover`/`:focus-visible`, prohibido reemplazarla por enlace diminuto `"Ver"`/`"View"`), **#9 Study real apps** (respetar convenciones probadas y memoria muscular en checkout, tablas, bandejas y ajustes), cero efectos que persiguen al cursor y cero *Dead UI*.
4. **Estabilidad y Carga:** **#7 No layout shift (`CLS = 0`)** (todo `<img>`, `<video>`, `<iframe>`, mapa o bloque asíncrono reserva `width`+`height` o `aspect-ratio` desde el primer render) y **#10 Use one skeleton** (prohibido flashear estados vacíos antes de resolver datos o encadenar skeletons genéricos; usar un único skeleton con la geometría exacta del componente final respetando `prefers-reduced-motion`).
5. **Arquitectura y Código:** cero filas mecánicas clónicas de 3 cajas, cero badges `"AI-Powered"` sobre `H1`, cero tarjetas anidadas, cero sopa de divs, cero cabeceras móviles cortadas (`< 880px`), cero deriva visual entre páginas y cero residuos de constructores/plantillas.

### E.2 Reglas Deterministas Automatizadas (`scripts/loupe-auditor.js` + `scripts/test-auditor.js`)
* `no-colored-left-border` (`HIGH`) · `no-layout-shift-media` (`HIGH`) · `no-nested-modals` (`CRITICAL_REJECT`) · `badge-exception-only` (`HIGH`) · `full-row-clickable` (`HIGH`) · `plain-ui-copy` (`HIGH` / `MEDIUM`).
* Ejecutadas automáticamente por `npm run audit:files`, `npm test`, el hook `PostToolUse` (`scripts/hooks/post-tool-use.js`) y GitHub Actions.

### E.3 Dogfooding en Showcase (`index.html`, `showcase.html`, `news.html`)
* **CLS = 0:** reservar `width` y `height` explícitos en las etiquetas `<img>` y mantener geometría estable en `#hero-3d-stage`.
* **Pase Sustractivo en `index.html`:** eliminar chips decorativos estáticos del Hero, podar kickers redundantes sobre `H2`, corregir conteos (`6 Roles`, `18 módulos`), sustituir copy publicitario (`eleva`, `superpoderes`, `de lujo`) y reemplazar porcentajes no medidos por resultados reales comprobables de las puertas de calidad.
* **Demo Interactiva "UI Slop vs. Unslopped" en `#playground`:** alterna en vivo entre una lista con slop (bordes laterales de colores, badges en cada fila, saludo de relleno y enlace `"Ver"` chico) y su versión curada (filas clickeables completas con chevron y badge únicamente en la excepción).

---

## PARTE F — Evolución v3.1.0 ("Craft Revamp — 21 Hallazgos Resueltos de Raíz")

- **Estado:** Implementado y verificado en rama dedicada `feat/v3.1-craft-revamp`
- **Propósito:** Corregir desde la causa raíz los 21 hallazgos de la auditoría integral previa (críticos, altos y medios), haciendo que el propio repositorio y showcase cumplan 100% sus propias reglas sin blindspots en los auditores.

### F.1 Cabecera Canónica de Un Único `<nav>` (`< 880px` + `scripts/loupe-chrome.js`)
Basada en el invariante `21ar/open-ui` `1379141033` (*Linear Issue Actions Popup*):
- **Un único `<nav id="primary-nav" class="site-nav">` en el DOM** (prohibido duplicar `<nav class="mobile-nav">`).
- **6 enlaces en el orden vertical exacto del DOM** de `index.html`:
  1. `Arquitectura` (`#arquitectura` / `index.html#arquitectura`)
  2. `Pruebas` (`#playground` / `index.html#playground`)
  3. `Auditor` (`#auditor-en-vivo` / `index.html#auditor-en-vivo`)
  4. `Calidad` (`#calidad` / `index.html#calidad`)
  5. `Laboratorio` (`showcase.html`)
  6. `Novedades` (`news.html`)
- **Breakpoint oficial `< 880px`:** en `>= 880px` el `<nav>` se renderiza en línea con controles de tema (`Auto`/`Claro`/`Oscuro`), tamaño de lectura (`A-`/`A`/`A+`) y botón `GitHub`; en `< 880px` el mismo `<nav>` actúa como panel desplegable denso (`--bg-drawer-surface`, sin transparencia excesiva), posicionado dinámicamente mediante `--header-height` (sin `top: 65px` hardcodeado).
- **Accesibilidad:** `nav.inert = true` + `aria-hidden="true"` cuando está cerrado en móvil (cero trampa de `Tab`), focus trap al abrir, cierre con `Escape`/clic externo/clic en enlace y restauración de foco a `#menu-toggle`.
- **Persistencia real:** `scripts/loupe-chrome.js` guarda `loupe-theme` y `loupe-font` en `localStorage`, sincroniza `aria-pressed` en todos los botones y alterna dinámicamente sol/luna en `#mobile-theme-btn`.

### F.2 Estructura Podada de `index.html` (7 Secciones Nítidas — Pase Sustractivo Real)
Se reduce `index.html` de 13 a **7 secciones enfocadas** sin repetir contenido de `showcase.html`:
1. **Hero + Escenario Studio Floor 3D (`#hero`):** titular limpio en español, lead breve, 2 CTAs y configurador 3D con skeleton exacto en carga, `.fallback-static` estilizado, `cleanup()` en `pagehide` y pausa real de `requestAnimationFrame` fuera de pantalla o con `prefers-reduced-motion`.
2. **Arquitectura y Capacidades (`#arquitectura`):** Bento asimétrico único (4 tarjetas con jerarquía 8/4 + 4/8) que consolida especialidades, diseño universal, 3D con descarte de VRAM, GEO/LLMO y blindaje Anti-Slop — eliminando los 4 muros repetitivos y la tarjeta huérfana.
3. **Pruebas Interactivas (`#playground`):** exactamente **2 tabs reales en una sola fila** (`Unslopped` y `Anti-AI`), siguiendo `21ar/open-ui` `1188853640` (*Perplexity Plan Tab Switcher*) con `aria-controls`, `aria-labelledby`, flechas `ArrowLeft`/`ArrowRight`/`Home`/`End`, `aria-pressed` y enlace directo al Laboratorio (`showcase.html`) para radios concéntricos y vistas.
4. **Auditor DOM en Vivo (`#auditor-en-vivo`):** simulación con SVG data URI (cero 404 `/banner.jpg`) y auditoría real de `document` que reporta `APROBADO (0 Incidencias)` de forma 100% consistente respetando `[data-loupe-ignore="true"]`.
5. **Comparativa Técnica y Calidad Verificable (`#calidad`):** tabla comparativa (`UI Slop` vs. `Loupe`, con `data-loupe-ignore="true"` en ejemplos citados), 3 KPIs verificados en CI y divulgación progresiva (`<details>`) para las 18 dimensiones QA + 1 único sello `AgentShield A+`.
6. **Recetario de Prompts (`#prompts`):** 4 prompts listos para copiar en español limpio (sin Spanglish).
7. **Instalación Rápida (`#instalacion`):** 4 bloques esenciales con encabezados `<p class="install-label">` (cero `<label for="div">` inválidos) y `.terminal-copy-btn.is-copied` con contraste WCAG AA/AAA (`--success-solid` + `--success-contrast-text`).

### F.3 Presupuesto Estricto de Vidrio, Radios Concéntricos y Contraste WCAG 2.2 AA
- **Límite duro de `backdrop-filter: blur()`:** máximo **≤ 10 superficies flotantes** por vista (header, drawer, callouts HUD del 3D, tarjeta protagonista cálida y barra de salto/dock). Tarjetas planas, tablas y consolas usan `--bg-surface-solid` / `--bg-surface-elevated` sin blur indiscriminado.
- **Cero estilos inline (`style="..."`):** 0 atributos `style` en `index.html`, `showcase.html` y `news.html` (todo color y espaciado vive en `styles/*.css` vía tokens).
- **Radios concéntricos estrictos (`R_inner = max(4px, R_outer - pad)`):**
  - Contenedor `28px` con `padding: 20px–24px` → hijo `8px` (`4px`–`8px`).
  - Contenedor `28px` con `padding: 32px` → sin tarjetas anidadas `28px` dentro de `28px`; los paneles internos usan superficie empotrada con radio `12px` o sin doble envoltorio.
  - Contenedor `18px` con `padding: 16px` → hijo `4px`–`6px`.
- **Tokens WCAG 2.2 AA verificados (`styles/loupe-tokens.css`):** `--text-tertiary` (`#505a6c` claro / `#8e99ad` oscuro), `--danger-solid` (`#b91c1c` claro / `#f87171` oscuro), `--success-solid` (`#116932` claro / `#4ade80` oscuro), `--success-contrast-text` (`#ffffff` / `#0b0d12`), `--horizon-scrim-mid` (`rgba(14,30,52,0.50)` claro / `rgba(8,12,20,0.52)` oscuro) y `:focus-visible { transform: scale(1.02) }` exclusivo en `@media (min-width: 1920px)`.

---

## PARTE G — Loupe v1.0.0 ("Precision Optical Instrument")

- **Estado:** En desarrollo en rama dedicada `feat/loupe-v1-rebrand` (ver **ADR-007** en `docs/memory/decisions.md`).
- **Identidad Canónica:**
  - **Marca:** **Loupe** `v1.0.0` (*"Precision Optical Instrument"*).
  - **Repositorio y URLs:** `solopez-pedro/Loupe`, `https://github.com/solopez-pedro/Loupe`, `https://solopez-pedro.github.io/Loupe/`.
  - **Paquete npm y Plugin:** `loupe-design@1.0.0`, plugin Antigravity `loupe` (`displayName: "Loupe"`), comandos `/loupe`, `/loupe-audit`, `/loupe-mem` y subagente de solo lectura `agents/loupe-auditor.md`.
  - **Hooks:** `loupe-memory-check` (`SessionStart`), `loupe-edit-guard` (`PostToolUse`) y `loupe-stop-gate` (`Stop`) en `hooks.json`.
- **Arquitectura de Archivos y Superficie Unificada:**
  - `styles/loupe-tokens.css` (única fuente de tokens) + `styles/loupe-chrome.css` (cabecera y drawer compartido).
  - `scripts/loupe-chrome.js` (persistencia `loupe-theme` y `loupe-font` en `localStorage`), `scripts/loupe-auditor.js` (motor compartido con `audit-concentric`), `scripts/loupe-overlay.js` (**Modo Lupa** interactivo en vivo) y `scripts/audit-tokens.js` (`npm run audit:tokens`).
  - `favicon.svg` (emblema óptico vectorial de precisión) y directivas de exclusión unificadas (`<!-- loupe-ignore -->`, `/* loupe-ignore-start */` / `/* loupe-ignore-end */`, `data-loupe-ignore="true"`).
- **Nuevas Capacidades del Instrumento Óptico (`v1.0.0`):**
  1. **Modo Lupa (`scripts/loupe-overlay.js`):** overlay de inspección óptica en tiempo real sin dependencias externas (montado en `showcase.html`, activable por botón `[data-loupe-toggle]` o tecla `L`) que visualiza radios concéntricos (`R_ext - pad = R_in`, tolerancia `±2px`), verifica hitboxes táctiles (`< 44×44px`) y traza líneas verticales *hairline* de alineación Gestalt.
  2. **Paridad de Tokens Multi-Superficie (`npm run audit:tokens`):** verificación determinista que garantiza 100% sincronización cromática entre `styles/loupe-tokens.css`, `configs/theme.json` y `themes/loupe-optical-{light,dark}.json`.
  3. **Auditoría de Radios Concéntricos (`audit-concentric`) y Diff Incremental (`--changed`):** validación determinista de concentricidad en CSS/DOM y bandera `--changed` en `scripts/audit-files.js` para auditar únicamente archivos modificados en git.
  4. **Reglas Ópticas Ampliadas (`references/optical-craft-and-lighting.md`):** **Optical Padding Compensation** (`12px` lado ícono / `16px` lado texto en píldoras/botones con ícono) y **Calibrated Physical Easing** (tabla de curvas físicas de desaceleración sin overshoot caricaturesco alineada con `21ar/open-ui`).
  5. **Migración Limpia (`--clean-legacy`):** soporte en `scripts/install.js` para retirar instalaciones previas de forma segura y preservar `LICENSE` intacta con atribución explícita al origen en `README.md`.

---

## PARTE H — Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion")

- **Estado:** En desarrollo en rama dedicada `feat/v1.1-ice-glass-liquid-lens` (ver **ADR-008** en `docs/memory/decisions.md`).
- **Identidad y Paquetes:** `loupe-design@1.1.0`, plugin Antigravity `loupe@1.1.0`, `SKILL.md` optimizado (`< 16,000` bytes), `references/liquid-lens-motion.md` y módulo reutilizable cero-dependencias `scripts/liquid-lens.js`.
- **7.º Arquetipo Oficial — Industrial Ice-Glass (Cero Tintes Cálidos ni Durazno):**
  - **Modo Claro (*Óptica Glacial*):** lienzo `#ECF1F6`, bruma cenital fría `#DCE7F2` (`--bg-ambient-cool` + `--bg-ambient-frost`), aluminio mate mecanizado `#F7F9FC`, vidrio `rgba(248, 251, 255, 0.72)`, superficie glacial protagonista `--bg-surface-ice`, tinta obsidiana fría `#101522` / `#465164` / `#556277`, acento óptico único `#1D5CE6`, semánticos `#116932` (éxito), `#B91C1C` (peligro), `#9A4408` (advertencia, `5.77:1` AA sobre `#ECF1F6`), micro-chips cóncavos `.tech-chip` en monoespaciada.
  - **Modo Oscuro (*Cámara Oscura*):** lienzo `#090C12`, superficie sólida `#111622`, vidrio ahumado `rgba(20, 26, 38, 0.72)`, bisel especular frío `rgba(198, 222, 255, 0.16)`, tinta `#F2F6FA` / `#A4B1C4` / `#8B99AF`, acento `#5EA0FF`.
  - **Paridad 3-Vías 100%:** `styles/loupe-tokens.css` ↔ `configs/theme.json` ↔ `themes/loupe-optical-{light,dark}.json` validada por `npm run audit:tokens`.
- **Tokens Calibrados de Movimiento y Lente:**
  - `--spring-snappy: cubic-bezier(0.2, 0.9, 0.25, 1)`, `--spring-fluid: cubic-bezier(0.16, 1, 0.3, 1)`, `--duration-lens: 320ms`, `--lens-blur`, `--lens-surface`, `--lens-specular`, `--lens-dispersion-border`, `--pill-bg`, `--pill-text`.
  - En `@media (prefers-reduced-motion: reduce)`: `--spring-snappy: linear`, `--spring-fluid: linear`, `--duration-lens: 0ms`, `--duration-normal: 0ms`. En `@media (prefers-reduced-transparency: reduce)`: superficies sólidas opacas sin `backdrop-filter`.
- **Tres Arquetipos Reutilizables de *Liquid Lens Motion* (`references/liquid-lens-motion.md`, `scripts/liquid-lens.js`):**
  1. **Sliding Liquid Lens (Capsule Dock / Segmented Controls):** basado en `21ar/open-ui` `1188853640` (*Perplexity Plan Tab Switcher*) — ancla deslizante persistente, arrastre + teclado (`ArrowLeft`/`ArrowRight`/`Home`/`End`), *squash & stretch* acotado (`<= 1.08 / >= 0.94`), refracción SVG progresiva con fallback `--lens-blur`, borde especular + micro-dispersión solo en el lente activo y reversión interrumpible.
  2. **Morphing Glass Menu (Button → Popover/Menu):** basado en `21ar/open-ui` `1379141033` (*Linear Issue Actions Popup*) — transición continua FLIP + `clip-path` + `transform` (cero animaciones de `width`/`height`), filas clickeables completas `>= 44×44px`, cierre con `Escape`/clic exterior y restauración exacta del foco al disparador.
  3. **Dynamic Pill / Action Toast (`.loupe-dynamic-pill`):** cápsula de estado anclada con `transform` + `clip-path` + `opacity`, `aria-live="polite"` y `CLS = 0`.
- **Patrón 3D *UI Material Bench* (`references/motion-3d.md`, `scripts/landing-3d.js`):**
  - Lente óptica biconvexa + aro de precisión sobre `THREE.ShadowMaterial`, 4 presets relevantes para UI (*Cristal Óptico*, *Vidrio Glacial*, *Gel Fluido*, *Aluminio Frío*), controles compactos `IOR`, `Difusión` y `Luz`, fotograma único estático bajo `prefers-reduced-motion: reduce` y `dispose()` determinista en `pagehide`.
- **Nuevas Puertas Deterministas en Auditores (`scripts/loupe-auditor.js`, `scripts/audit-wcag.js`, `scripts/test-auditor.js`):**
  - `blur-budget` (`HIGH`): máximo `<= 10` superficies activas `backdrop-filter: blur()` por vista en CSS y DOM visible simultáneo.
  - `no-layout-morph-transition` (`HIGH`): prohíbe animar `width`/`height`/`min-*`/`max-*` en menús morphing, popovers, píldoras, lentes, drawers o toasts.
  - Nuevos pares WCAG 2.2 AA en claro y oscuro: `Liquid Lens Active Ink`, `Morphing Glass Menu Primary Ink`, `Dynamic Pill / Action Toast` y `--bg-surface-ice` (en reemplazo de `--bg-surface-warm`).
