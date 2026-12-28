# WebAtelier · Spatial Studio Glass & Micro-Telemetry (v2.9.0)

[![GitHub Pages Live](https://img.shields.io/badge/Live%20Showcase-GitHub%20Pages-141518.svg)](https://solopez-pedro.github.io/WebAtelier/)
[![Optical Craft Lab](https://img.shields.io/badge/Interactive%20Lab-Optical%20Craft-2563EB.svg)](https://solopez-pedro.github.io/WebAtelier/showcase.html)
[![Anti-AI Quality Gate](https://github.com/solopez-pedro/WebAtelier/actions/workflows/anti-ai-quality-gate.yml/badge.svg)](https://github.com/solopez-pedro/WebAtelier/actions/workflows/anti-ai-quality-gate.yml)
[![Deploy GitHub Pages](https://github.com/solopez-pedro/WebAtelier/actions/workflows/pages.yml/badge.svg)](https://github.com/solopez-pedro/WebAtelier/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/Version-2.9.0-141518.svg)](https://solopez-pedro.github.io/WebAtelier/news.html)
[![Antigravity Native](https://img.shields.io/badge/Antigravity-Native%20Plugin-2563EB.svg)](#instalación-y-uso)
[![Accessibility: WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA%20%2F%20AAA-15803D.svg)](https://solopez-pedro.github.io/WebAtelier/showcase.html#lab-wcag)
[![License: MIT](https://img.shields.io/badge/License-MIT-4E5768.svg)](LICENSE)

> **Sitio en vivo:** [https://solopez-pedro.github.io/WebAtelier/](https://solopez-pedro.github.io/WebAtelier/)  
> **Laboratorio Interactivo Optical Craft & Spatial Studio Glass:** [https://solopez-pedro.github.io/WebAtelier/showcase.html](https://solopez-pedro.github.io/WebAtelier/showcase.html)  
> **Historial de Versiones:** [https://solopez-pedro.github.io/WebAtelier/news.html](https://solopez-pedro.github.io/WebAtelier/news.html)  
> **Repositorio:** [https://github.com/solopez-pedro/WebAtelier](https://github.com/solopez-pedro/WebAtelier)  
> **Compatibilidad:** **Google Antigravity (Plugin Nativo: App, CLI `agy`, IDE y Remote Agents)**, Claude Code, Cursor, Codex, Pi y agentes compatibles con Agent Skills.

**WebAtelier v2.9.0 ("Spatial Studio Glass & Micro-Telemetry")** amplía el plugin nativo de Google Antigravity y la filosofía **Optical Craft & Luminous Glass** con un lenguaje espacial táctil para dashboards, telemetría, IoT, movilidad y configuradores 3D. Combina **Atmospheric Horizon Dissolve con Atmospheric Contrast Scrim (WCAG 2.2 AA)**, **Studio Floor 3D con `THREE.ShadowMaterial` y callouts flotantes de vidrio**, **micro-telemetría cero-dependencias CSS/SVG**, **docks cápsula flotantes con semántica sólido/trazo** y una **única fuente de tokens semánticos** verificada por auditores CLI.

---

## Novedades de v2.9.0: Spatial Studio Glass & Micro-Telemetry

* **Nuevo módulo dedicado [`references/spatial-studio-glass.md`](references/spatial-studio-glass.md)** (enlazado desde `references/optical-craft-and-lighting.md` §8 y `SKILL.md`):
  * **Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim:** disolución en niebla con `mask-image` hacia la placa de vidrio inferior y velo direccional obligatorio verificado `>= 4.5:1` en `npm run audit:wcag`.
  * **Zero-Dependency Micro-Telemetry:** arco de trayectoria SVG con marcador de vidrio, barra de espectro continuo con *glass thumb* translúcido, barra fina de alto contraste y métricas bicolores (`valor` en tinta primaria + `unidad` atenuada con `tabular-nums`).
  * **Floating Capsule Docks & Icon Semantics:** Arquetipo A (cápsula + FAB circular separado) y Arquetipo B (barra con FAB central elevado), con ícono activo en relleno sólido e inactivo en trazo `1.5px`, targets `>= 44×44px` y navegación única en el DOM.
  * **Media & Map Harmonization:** mini-mapas y previews en paleta neutra con radios concéntricos estrictos ($R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{pad})$).
* **Studio Floor 3D + Glass HUD Callouts (`references/motion-3d.md` §7 y `scripts/landing-3d.js`):** escenario Three.js transparente (`alpha: true`) apoyado sobre el piso luminoso del estudio con `THREE.ShadowMaterial` (sombra de contacto real adaptada a claro/oscuro) y 2 callouts flotantes de vidrio sincronizados con los materiales, conservando `dispose()`, `IntersectionObserver` y `prefers-reduced-motion`.
* **6.º Arquetipo Estético Oficial (`references/design-brainstorming.md`):** *Spatial Studio Glass* para dashboards, telemetría, IoT, movilidad y configuradores 3D.
* **Laboratorio 6 en Vivo ([`showcase.html#lab-telemetry`](https://solopez-pedro.github.io/WebAtelier/showcase.html#lab-telemetry)):** prueba interactiva de *Atmospheric Contrast Scrim*, trayectoria SVG, *glass thumb* espectral, barra fina, mini-mapa neutro concéntrico y docks flotantes Arquetipo A/B.

---

## Novedades de v2.8.0: Antigravity Native & Automated Craft

### 1. Compatibilidad Nativa Total con Google Antigravity
* **Plugin Multiproveedor sin colisiones (`.antigravity-plugin/plugin.json`):** preparado para `agy plugin install` y `agy plugin validate --strict`, conviviendo con `SKILL.md` en la raíz (100% retrocompatible con Claude Code, Cursor, Codex y Pi).
* **Autodescubrimiento automático (`.agents/skills.json` y `.agents/agents.json`):** funciona al instante al abrir o adjuntar el repositorio en Antigravity App, CLI y **Remote Agents**.
* **3 Skills Modulares optimizadas para el presupuesto de 20,000 tokens** (todas `< 24 KB` y con *negative triggers* explícitos):
  * `/web-atelier` — flujo completo de 10 fases con Hard Gate (`SKILL.md` / `skills/web-atelier/SKILL.md`).
  * `/web-atelier-audit` — auditoría quirúrgica (Anti-AI, Optical Craft, WCAG, Dead UI e Input UX) sin brainstorming.
  * `/web-atelier-memory` — inicialización y mantenimiento de `AGENTS.md`, `HANDOFF.md`, ADRs y reporte en lenguaje simple.
* **Hooks de Ciclo de Vida (`hooks.json`):**
  * `SessionStart` (`scripts/hooks/session-start.js`): verifica memoria del repo e inyecta el protocolo de lectura.
  * `PostToolUse` (`scripts/hooks/post-tool-use.js`): audita `.html`/`.css` al instante tras cada edición y alerta si detecta `CRITICAL_REJECT` o `HIGH`.
  * `Stop` (`scripts/hooks/stop-gate.js`): recuerda auditar y actualizar `HANDOFF.md` tras cambios de UI, con guardia `continuationActive` anti-bucle.
* **Subagente Auditor de Solo Lectura (`agents/webatelier-auditor.md`):** evalúa proyectos de forma independiente sin editar archivos ni contaminar el contexto principal.
* **Flujo Dual de Inspección Visual (Fases 8–10):** usa el **Browser subagent nativo de Antigravity** para revisar 4 viewports y estilos computados en vivo sin exigir Playwright local, manteniendo `scripts/audit-screen.js` para CI y otros agentes.
* **Temas Adaptativos Oficiales (`/theme`):** `themes/webatelier-optical-light.json` (`#F4F6FA` / `#141518` / `#2563EB`) y `themes/webatelier-optical-dark.json` (`#0B0D12` / `#F4F6FA` / `#60A5FA`), verificados matemáticamente WCAG 2.2 AA.

### 2. Auditores CLI Cero-Dependencias, CSS Modern Baseline y Memoria Real
* **`npm run audit:files` (`scripts/audit-files.js`):** audita archivos `.html` y `.css` reales (incluyendo `index.html`, `showcase.html`, `news.html` y `styles/*.css` en CI): gradientes/emojis en `H1–H6`, halos neón imposibles, Dead UI `href="#"`, `input[type="number"]` monetario, `value` destructivo, `100vh` sin `100dvh`, `:hover` sin `@media (hover: hover)`, animaciones sin `prefers-reduced-motion` y **deriva visual entre páginas**.
* **`npm run audit:wcag` (`scripts/audit-wcag.js` + `scripts/lib/wcag-contrast.js`):** motor compartido de contraste WCAG 2.2 AA/AAA con composición alpha sobre superficies translúcidas (claro, oscuro y temas Antigravity).
* **`npm run validate:antigravity` (`scripts/validate-antigravity.js`):** valida manifiestos, límites de tamaño `< 24 KB`, subagente solo lectura, temas y pruebas en vivo de los 3 hooks.
* **Instalador Multi-Agente (`scripts/install.js`):** instala global o por proyecto en Antigravity, Claude Code, Cursor, Codex y Pi, e inicializa memoria con `--init-memory`.
* **CSS Modern Baseline (2025/2026) (`references/optical-craft-and-lighting.md` §6):** Popover API + `<dialog>` + `@starting-style`, CSS Anchor Positioning, Scroll-Driven Animations (`animation-timeline: view()`) con `prefers-reduced-motion`, y `oklch()` con respaldo sRGB.
* **Dogfooding de Memoria Persistente:** `AGENTS.md`, `HANDOFF.md` y `docs/memory/` activos y versionados en este mismo repositorio.

---

## Filosofía Optical Craft & Luminous Glass

Toda la arquitectura visual sigue [DESIGN-SPEC.md](DESIGN-SPEC.md) y [references/optical-craft-and-lighting.md](references/optical-craft-and-lighting.md):

1. **Regla Cromática 60-30-10:** 60% lienzo alabastro (`#F4F6FA`) / obsidiana nocturna (`#0B0D12`) con velos ambientales tenues; 30% **Liquid Glass físico de 4 capas** (`backdrop-filter: blur(22px) saturate(165%)`, borde especular + hairline 1px, refracción interna y elevación multi-stop); 10% **Ancla Obsidiana** (`#141518` / `#FFFFFF`, contraste `> 16:1`) y acento cobalto (`#2563EB` / `#60A5FA`).
2. **Fuente de Luz Única (Arriba-Izquierda):** superficies convexas con `--specular-rim` + sombra multi-stop abajo-derecha; cavidades cóncavas con `--shadow-concave`; prohibición determinista de glow neón imposible.
3. **Correcciones Ópticas y Cero Deriva:** radios concéntricos exactos ($R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$), centrado óptico de íconos asimétricos, carriles Gestalt y única hoja de tokens ([styles/anti-ai-reset-and-tokens.css](styles/anti-ai-reset-and-tokens.css)).

| Rol | Token CSS | Modo Claro | Modo Oscuro | Contraste medido (`npm run audit:wcag`) |
| :--- | :--- | :--- | :--- | :---: |
| **Lienzo (60%)** | `--bg-main` | `#f4f6fa` | `#0b0d12` | Base |
| **Vidrio elevado (30%)** | `--bg-surface-elevated` | `rgba(255, 255, 255, 0.86)` | `rgba(34, 38, 48, 0.84)` | Superficie |
| **Tinta primaria** | `--text-primary` | `#141518` | `#f4f6fa` | `18.06:1` / `14.70:1` (AAA) |
| **Tinta secundaria** | `--text-secondary` | `#4e5768` | `#a7b0c0` | `7.19:1` / `7.28:1` (AAA) |
| **Tinta terciaria** | `--text-tertiary` | `#626c7f` | `#8792a5` | `5.23:1` / `5.06:1` (AA) |
| **Ancla Obsidiana (10%)** | `--control-active-bg` / `-text` | `#141518` / `#ffffff` | `#f4f6fa` / `#141518` | `18.26:1` / `16.87:1` (AAA) |
| **Acento semántico** | `--accent` / `--accent-text` | `#2563eb` / `#ffffff` | `#60a5fa` / `#0b0d12` | `5.17:1` / `7.64:1` (AA/AAA) |

---

## Instalación y Uso

### 1. Google Antigravity (Plugin Nativo + Skills + Hooks + Subagente + Temas)

```bash
# Opción A: Clonar e instalar directamente con el CLI de Antigravity
git clone https://github.com/solopez-pedro/WebAtelier.git
agy plugin validate --strict ./WebAtelier
agy plugin install ./WebAtelier

# Opción B: Instalador multi-agente cero-dependencias (incluye temas CLI en ~/.gemini/antigravity-cli/themes/)
node WebAtelier/scripts/install.js --target antigravity --scope global

# Opcional: instalar en un proyecto específico e inicializar memoria persistente
node WebAtelier/scripts/install.js --target antigravity --scope project --dest ./mi-proyecto --init-memory
```

Una vez activo en Antigravity, usa `/web-atelier`, `/web-atelier-audit`, `/web-atelier-memory`, el subagente `webatelier-auditor` o aplica los temas con `/theme`.

### 2. Claude Code, Cursor, Codex, Pi y Ecosistemas Abiertos

```bash
# Claude Code (global)
git clone https://github.com/solopez-pedro/WebAtelier.git ~/.claude/skills/web-atelier

# Claude Code (local por proyecto)
git clone https://github.com/solopez-pedro/WebAtelier.git .claude/skills/web-atelier

# Pi, Codex, Cursor & Open Agent Skills (~/.agents/skills)
git clone https://github.com/solopez-pedro/WebAtelier.git ~/.agents/skills/web-atelier

# O instalar en todos los entornos compatibles de una sola vez
node WebAtelier/scripts/install.js --target all --scope global
```

### 3. Desarrollo Local y Puertas de Calidad

```bash
npm test                     # Suite unitaria Anti-AI, Input UX, CSS/HTML estático, deriva y WCAG
npm run audit:files          # Auditoría real de index.html, showcase.html, news.html y styles/*.css
npm run audit:wcag           # Contraste matemático WCAG 2.2 AA (claro, oscuro y temas Antigravity)
npm run validate:antigravity # Valida plugin.json, .agents/*.json, skills, rules, subagente, temas y hooks
npm run audit:syntax         # Sintaxis JS de todos los scripts y hooks
npm run validate:theme-json  # Validez de configs/theme.json (WordPress FSE v3)
npm run audit:screen         # Auditoría multi-viewport (Playwright si está instalado, o fallback estático)
```

---

## Estructura del Repositorio

```text
WebAtelier/
├── .antigravity-plugin/
│   └── plugin.json                        # [v2.8.0] Manifiesto nativo multiproveedor Antigravity
├── .agents/
│   ├── skills.json                        # [v2.8.0] Autodescubrimiento de skills en workspace y Remote Agents
│   └── agents.json                        # [v2.8.0] Autodescubrimiento del subagente auditor
├── agents/
│   └── webatelier-auditor.md              # [v2.8.0] Subagente independiente solo lectura (Anti-AI + QA)
├── docs/memory/                           # [v2.8.0] Dogfooding: ADRs, componentes, glosario, preguntas, defectos
├── rules/
│   └── AGENTS.md                          # [v2.8.0] Guardarraíles portables activos del plugin
├── skills/
│   ├── web-atelier/SKILL.md               # [v2.8.0] Flujo completo de 10 fases (/web-atelier)
│   ├── web-atelier-audit/SKILL.md         # [v2.8.0] Auditoría quirúrgica sin brainstorming (/web-atelier-audit)
│   └── web-atelier-memory/SKILL.md        # [v2.8.0] Memoria persistente y reporte simple (/web-atelier-memory)
├── themes/
│   ├── webatelier-optical-light.json      # [v2.8.0] Tema Antigravity Optical Craft Claro (WCAG AA)
│   └── webatelier-optical-dark.json       # [v2.8.0] Tema Antigravity Optical Craft Oscuro (WCAG AA)
├── scripts/
│   ├── lib/wcag-contrast.js               # [v2.8.0] Motor WCAG 2.2 AA compartido (CLI + navegador)
│   ├── hooks/{session-start,post-tool-use,stop-gate}.js  # [v2.8.0] Hooks nativos Antigravity
│   ├── audit-files.js                     # [v2.8.0] Auditor CLI real HTML/CSS y deriva entre páginas
│   ├── audit-wcag.js                      # [v2.8.0] Auditor CLI de contraste WCAG 2.2 AA
│   ├── validate-antigravity.js            # [v2.8.0] Validador integral de compatibilidad Antigravity
│   ├── install.js                         # [v2.8.0] Instalador multi-agente y scaffolder de memoria
│   ├── anti-ai-dom-auditor.js             # Motor compartido DOM + Input UX + CSS/HTML + deriva
│   ├── test-auditor.js                    # Suite unitaria (npm test)
│   ├── audit-screen.js                    # Auditor visual multi-viewport (Playwright / estático)
│   └── update-skill.js                    # Actualizador local con puertas de calidad
├── references/                            # 17 módulos de referencia bajo divulgación progresiva (incl. CSS Modern Baseline)
├── styles/                                # Única fuente de tokens + estilos del showcase
├── hooks.json                             # [v2.8.0] Configuración de hooks en raíz del plugin
├── AGENTS.md                              # [v2.8.0] Contrato operativo y comandos del repositorio
├── HANDOFF.md                             # [v2.8.0] Bitácora append-only con 6 campos fijos
├── DESIGN-SPEC.md                         # Especificación arquitectónica v2.7.0 + v2.8.0
├── SKILL.md                               # Punto de entrada raíz (retrocompatible Claude/Cursor/Codex/Pi)
├── index.html · showcase.html · news.html # Web showcase y laboratorio interactivo en GitHub Pages
└── package.json                           # Manifiesto v2.8.0 y scripts de calidad
```

---

## Mantenimiento y Licencia

* **Mantenido por:** [@solopez-pedro](https://github.com/solopez-pedro)
* **Repositorio:** [solopez-pedro/WebAtelier](https://github.com/solopez-pedro/WebAtelier)
* **Licencia:** [MIT License](LICENSE)
