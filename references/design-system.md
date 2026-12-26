# Sistema Profesional de Diseño: Tokens Semánticos, Regla 60-30-10 y Contraste WCAG

## 1. Contrato de Tokens Semánticos y Parejas Inseparables

Para evitar que los agentes improvisen colores hexadecimales o generen combinaciones ilegibles (como texto gris sobre fondo negro), el sistema establece **pares de tokens semánticos** donde el color del texto está matemáticamente ligado al fondo de su contenedor:

```css
:root,
[data-theme="light"] {
  /* ==========================================================================
     1.1 Lienzo Ambiental (60%) y Superficies de Vidrio Físico (30%)
     ========================================================================== */
  --bg-main: #f4f6fa;                          /* 60% Dominante: Base alabastro fría */
  --bg-ambient-cool: rgba(186, 204, 245, 0.36); /* Velo ambiental frío ultra-tenue */
  --bg-ambient-warm: rgba(250, 211, 185, 0.34); /* Velo ambiental cálido ultra-tenue */

  --bg-surface: rgba(255, 255, 255, 0.68);      /* 30% Vidrio físico estándar */
  --bg-surface-elevated: rgba(255, 255, 255, 0.86); /* Vidrio en primer plano */
  --bg-surface-recessed: rgba(20, 21, 24, 0.045);   /* Cavidades cóncavas / tracks */
  --bg-surface-warm: linear-gradient(145deg, rgba(254, 224, 203, 0.72), rgba(255, 248, 243, 0.84));
  --bg-overlay: rgba(244, 246, 250, 0.82);

  /* ==========================================================================
     1.2 Parejas Semánticas de Texto (Vinculadas a sus fondos — WCAG AA/AAA)
     ========================================================================== */
  --text-primary: #141518;      /* Contraste > 14:1 sobre --bg-main */
  --text-secondary: #4e5768;    /* Contraste > 6.5:1 (WCAG AA superado) */
  --text-tertiary: #626c7f;     /* Contraste > 4.6:1 para metadatos */

  /* ==========================================================================
     1.3 Ancla Interactiva Obsidiana (10%) y Acento Cobalto Semántico
     ========================================================================== */
  --control-active-bg: #141518; /* Obsidian Pill Active: botones primarios y pestañas activas */
  --control-active-text: #ffffff;
  --accent: #2563eb;            /* Enlaces inline, métricas de tendencia y foco accesible */
  --accent-hover: #1d4ed8;
  --accent-text: #ffffff;       /* Texto obligatorio sobre --accent */
  --accent-surface: rgba(37, 99, 235, 0.10);

  /* Datos & Visualización en Cápsulas */
  --viz-bar-cool: #b9c7ee;
  --viz-bar-warm-start: #f7c3a1;
  --viz-bar-warm-end: #fcebe0;
  --success-solid: #15803d;
  --success-surface: rgba(21, 128, 61, 0.12);
  --danger-solid: #dc2626;
  --danger-surface: rgba(220, 38, 38, 0.10);

  /* ==========================================================================
     1.4 Física de Luz Única (Arriba-Izquierda) y Bordes Hairline
     ========================================================================== */
  --glass-blur: blur(22px) saturate(165%);
  --border-hairline: rgba(20, 21, 24, 0.075);
  --border-hairline-strong: rgba(20, 21, 24, 0.14);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 1px 0 0 rgba(255, 255, 255, 0.65);
  --shadow-convex: 0 2px 6px rgba(20, 21, 24, 0.04), 0 14px 32px rgba(20, 21, 24, 0.065);
  --shadow-floating: 0 4px 12px rgba(20, 21, 24, 0.06), 0 18px 40px rgba(20, 21, 24, 0.10);
  --shadow-concave: inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85);

  /* ==========================================================================
     1.5 Ritmo Modular de Espaciado (Base 4px / 8px)
     ========================================================================== */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  /* ==========================================================================
     1.6 Escala Tipográfica Fluida Matemática con clamp()
     ========================================================================== */
  --font-display: clamp(2.5rem, 5vw + 1rem, 4.25rem);      /* H1 */
  --font-h2:      clamp(1.875rem, 3vw + 0.75rem, 2.75rem); /* H2 */
  --font-h3:      clamp(1.375rem, 1.5vw + 0.75rem, 1.75rem); /* H3 */
  --font-lead:    clamp(1.1875rem, 0.8vw + 0.9rem, 1.375rem);
  --font-body:    clamp(1rem, 0.4vw + 0.9rem, 1.0625rem);
  --font-caption: 0.8125rem;

  /* ==========================================================================
     1.7 Geometría de Radios Concéntricos (R_inner = max(4px, R_outer - pad))
     ========================================================================== */
  --radius-outer: 28px;
  --radius-card-pad: 10px;
  --radius-inner: calc(var(--radius-outer) - var(--radius-card-pad)); /* 18px */
  --radius-pill: 9999px;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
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
    --text-tertiary: #8792a5;

    --control-active-bg: #f4f6fa;
    --control-active-text: #141518;
    --accent: #60a5fa;
    --accent-hover: #93c5fd;
    --accent-text: #0b0d12;
    --accent-surface: rgba(96, 165, 250, 0.14);

    --border-hairline: rgba(244, 246, 250, 0.10);
    --border-hairline-strong: rgba(244, 246, 250, 0.18);
    --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.08);
    --shadow-convex: 0 4px 12px rgba(0, 0, 0, 0.32), 0 18px 36px rgba(0, 0, 0, 0.42);
    --shadow-floating: 0 6px 16px rgba(0, 0, 0, 0.42), 0 22px 48px rgba(0, 0, 0, 0.56);
    --shadow-concave: inset 1px 2px 5px rgba(0, 0, 0, 0.48), inset 0 -1px 0 rgba(255, 255, 255, 0.08);
  }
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
  --text-tertiary: #8792a5;

  --control-active-bg: #f4f6fa;
  --control-active-text: #141518;
  --accent: #60a5fa;
  --accent-hover: #93c5fd;
  --accent-text: #0b0d12;
  --accent-surface: rgba(96, 165, 250, 0.14);

  --border-hairline: rgba(244, 246, 250, 0.10);
  --border-hairline-strong: rgba(244, 246, 250, 0.18);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.08);
  --shadow-convex: 0 4px 12px rgba(0, 0, 0, 0.32), 0 18px 36px rgba(0, 0, 0, 0.42);
  --shadow-floating: 0 6px 16px rgba(0, 0, 0, 0.42), 0 22px 48px rgba(0, 0, 0, 0.56);
  --shadow-concave: inset 1px 2px 5px rgba(0, 0, 0, 0.48), inset 0 -1px 0 rgba(255, 255, 255, 0.08);
}
```

---

## 2. Regla Cromática Global 60-30-10

Para garantizar que el sitio mantenga una personalidad consistente de principio a fin, el agente debe aplicar la regla 60-30-10 en cada página:

1. **60% Dominante (Lienzo Ambiental):** Fondo alabastro/obsidiana (`--bg-main`) enriquecido opcionalmente por dos velos de luz atmosférica ultra-tenues (`--bg-ambient-cool` y `--bg-ambient-warm`, siempre `pointer-events: none` y baja saturación).
2. **30% Secundario (Vidrio Físico & Relieve):** Tarjetas Bento, cabeceras flotantes y contenedores usando `--bg-surface`, `--bg-surface-elevated` y `--bg-surface-recessed` con `--glass-blur`, `--specular-rim` y `--shadow-convex`/`--shadow-concave`. Se admite **máximo 1 superficie protagonista cálida (`--bg-surface-warm`) por grilla Bento**.
3. **10% Ancla Interactiva y Acento:** Botones primarios y estados seleccionados en **Obsidian Pill Active** (`--control-active-bg` / `--control-active-text`); el azul cobalto (`--accent`) se reserva exclusivamente para enlaces inline, métricas de tendencia y foco de accesibilidad. Prohibido usar `--accent` como fondo de secciones enteras.

---

## 3. Ley de Contraste y Prohibición de Colores Hardcodeados

1. **Prohibición de Valores Hardcodeados:**
   Queda terminantemente prohibido usar códigos hexadecimales directos (`color: #fff`, `background: #000`) dentro de las reglas de los componentes. Todo elemento debe consumir los tokens semánticos del sistema y soportar tanto `@media (prefers-color-scheme: dark)` como overrides explícitos `[data-theme="dark"]` y `[data-theme="light"]`.
2. **Cumplimiento WCAG 2.2 Nivel AA (Incluyendo Superficies Translúcidas):**
   * Texto normal: Relación de contraste mínima de **4.5:1** respecto a su superficie contenedora, verificada sobre el peor escenario de fondo detrás de `--bg-surface` y `--bg-surface-warm`.
   * Texto grande ($\ge 24\text{px}$ o $\ge 18.5\text{px}$ negrita): Contraste mínimo de **3:1**.
   * Controles interactivos y bordes de formulario: Contraste mínimo de **3:1** contra el fondo adyacente.

---

## 4. Física de Luz Única, Centrado Óptico y Alineación por Carriles Gestalt

Todos los componentes construidos con estos tokens deben respetar las reglas físicas y ópticas detalladas en `references/optical-craft-and-lighting.md`:

1. **Fuente de Luz Única (Arriba-Izquierda):** Las superficies elevadas (*convexas*) combinan `--specular-rim` con `--shadow-convex` o `--shadow-floating`; las cavidades y tracks (*cóncavos*) emplean `--bg-surface-recessed` con `--shadow-concave`. Jamás se mezclan direcciones de luz ni se emiten halos neón saturados.
2. **Radios Concéntricos Estrictos:** Cualquier elemento hijo dentro de un contenedor redondeado sigue $R_{\text{interno}} = \max(4\text{px}, \, R_{\text{externo}} - \text{padding})$, expresado mediante `--radius-outer`, `--radius-card-pad` y `--radius-inner`.
3. **Centrado Óptico de Íconos Asimétricos:** Íconos con mayor masa visual a un lado (triángulo *Play*, flechas direccionales, chevrons dentro de círculos o cápsulas) compensan su posición con un desplazamiento óptico (`translateX(1px)` a `2px` o `padding-left` compensado) para percibirse centrados al ojo humano.
4. **Alineación por Carriles y Proximidad Gestalt:** Listas, tablas y paneles de control mantienen carriles verticales constantes (ícono, etiqueta, valor, acción), `gap_interno < gap_externo` (`8px–12px` vs. `20px–28px`) y paddings rigurosamente simétricos entre controles hermanos.

---

## 5. Regla de Centrado Óptico y Equilibrio en Pantallas Panorámicas (Ultra-Wide / 1440px+)

Queda estrictamente prohibido alinear bloques de contenido estrechos (`max-width: 800px`) a la izquierda de la pantalla sin centrar (`margin: 0 auto`), provocando vacíos asimétricos o áreas vacías que desaprovechan el 50% de la pantalla en monitores panorámicos.

1. **Centrado Simétrico Obligatorio:**
   * Toda sección con contenido de ancho controlado (formularios, bloques de instalación, consolas de auditoría, tablas y FAQs) debe estar centrada ópticamente con `margin-left: auto; margin-right: auto;`.
   * Los encabezados de sección (`H2` + párrafo introductorio) deben estar centrados (`text-align: center; margin: 0 auto;`) cuando el contenido que encabezan es simétrico o de una sola columna.
2. **Equilibrio en el Pie de Página:**
   * El pie de página (`footer`) debe implementar un contenedor centralizado (`max-width: 1280px; margin: 0 auto; width: 100%;`) que distribuya armónicamente los créditos y los enlaces de navegación, evitando que el contenido quede arrinconado a un lado.
