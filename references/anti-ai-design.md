# Catálogo Anti-Slop v3.0: Reglas de Disciplina Sustractiva, Huellas de IA y Auditoría

## 1. Regla Central de WebAtelier v3.0 ("Unslop Edition")
La inteligencia artificial puede asistir en el desarrollo, pero **el producto final nunca debe exhibir huellas automatizadas ni "UI slop"**: bordes decorativos arbitrarios, texto que sobre-explica lo obvio, modales apilados, copy publicitario en controles, badges en cada fila, saltos de layout o enlaces minúsculos.

La artesanía de producto nace tanto de **lo que se construye con rigor óptico** como de **todo el ruido que se elimina en el Pase Sustractivo**.

---

## 2. Catálogo Anti-Slop v3.0 (5 Categorías)

### Categoría 1 · Visual y Materialidad
1. **No colored left borders (`no-colored-left-border` — Nuevo v3.0):** Queda prohibido usar bordes laterales gruesos de colores (`border-left >= 3px` cromáticos o de acento) como decoración en ítems de lista o tarjetas. Usa espaciado modular, jerarquía tipográfica o divisores hairline neutros (`1px solid var(--border-hairline)`). *Excepciones permitidas:* citas editoriales `<blockquote>` y rieles de línea de tiempo neutros de `1px` (ej. `styles/news.css`).
2. **Degradados morado-azul y `background-clip: text` en titulares (`CRITICAL_REJECT`):** Prohibidos los degradados clónicos morado-azul y los encabezados `H1–H6` con texto en degradado (`background-clip: text` / `-webkit-text-fill-color: transparent`). Todo titular usa tinta sólida de alto contraste (`var(--text-primary)`).
3. **Iluminación contradictoria y Glow Imposible (`CRITICAL_REJECT`):** Prohibido emitir halos neón saturados hacia afuera (`box-shadow: 0 0 28px rgba(...)`) desde superficies opacas o mezclar direcciones de luz opuestas. Aplica únicamente la **fuente de luz única arriba-izquierda** (convexo vs. cóncavo, ver `references/optical-craft-and-lighting.md`).
4. **Cristal esmerilado plano solo-`opacity`:** Prohibido simular vidrio bajando únicamente `opacity` o aplicando blur plano a todas las secciones. Usa **Liquid Glass físico de 4 capas** reservado a superficies con jerarquía espacial.
5. **Emojis en encabezados (`CRITICAL_REJECT`) y trucos tipográficos engañosos:** Prohibidos los emojis (`🚀`, `✨`, `📊`) como iconografía en `H1–H6` (usa SVGs de trazo uniforme `1.5px–2px`), una sola palabra en cursiva/serif dentro de un `H1` para fingir sofisticación y la tipografía plana sin escala ni contraste de peso.
6. **Ruptura de concentricidad, asimetría de espaciado y targets `< 44px`:** Todo radio anidado cumple $R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$; los carriles Gestalt mantienen `gap_interno < gap_externo`; los íconos asimétricos (*Play*, flechas, chevrons) llevan centrado óptico (`1px–2px`); ningún control táctil mide menos de `44×44px`.

### Categoría 2 · Copy, Densidad y Disciplina Sustractiva
7. **Delete extra text (Nuevo v3.0):** Elimina párrafos explicativos obvios en modales o secciones, textos de ayuda redundantes debajo de inputs autoexplicativos y disclaimers obvios debajo de botones primarios. Deja que la jerarquía visual, el espaciado y la distribución hablen por sí solos; usa divulgación progresiva solo para situaciones anormales o detalles bajo demanda.
8. **Write plain copy (`plain-ui-copy` — Nuevo v3.0):** Además de erradicar vocabulario relleno de IA (*seamless*, *robust*, *elevate*, *empower*, *cutting-edge*, *game-changer*, *solución integral*, *revoluciona tu flujo*, *diseño de vanguardia*), prohíbe el copy "simpático", poético o publicitario en controles, cabeceras y menús de aplicación (*"Let's go!"*, *"Welcome back, X"*, *"Here is what is happening"*, *"Room to breathe"*, *"Goodbye, clutter!"*, *"Your files, finally free"*). Usa etiquetas literales, sobrias y funcionales.
9. **Critique it, then delete more — Pase Sustractivo en 2 Rondas (Nuevo v3.0):** Antes de la auditoría QA final (Fase 9), aplica obligatoriamente dos pasadas de recorte:
   * **Ronda 1 (Ruido obvio):** elimina saludos de relleno (*"Welcome back"*), KPIs de vanidad sin medición real, kickers que repiten el `<h2>` inmediato y metadatos repetitivos (*"Booked 3 days ago on the website"*).
   * **Ronda 2 (Crítica profunda):** vuelve a inspeccionar cada pestaña, tarjeta, badge, subtítulo y bloque y elimina todo lo que no justifique su espacio en pantalla.
10. **Badges are for exceptions (`badge-exception-only` — Nuevo v3.0):** En listas, tablas y tarjetas de registros, prohíbe colocar píldoras de estado en todas las filas (*On time*, *Delivered*, *Active*, *OK*, *Normal*, *Activo*, *Entregado*, *A tiempo*). Los badges se reservan estrictamente para **excepciones o alertas** (*Delayed*, *Error*, *Overdue*, *Retrasado*, *Pendiente de revisión*).
11. **Exceso de guiones largos (`—`) y textos abstractos sin contexto:** Evita encadenar *em dashes* en cada párrafo y reemplaza afirmaciones vagas por datos verificables y contexto real del producto.

### Categoría 3 · Interacción, Convenciones y Flujos
12. **Never nest modals (`no-nested-modals` — Nuevo v3.0, `CRITICAL_REJECT`):** Prohibido abrir un modal encima de otro modal (incluidos diálogos de confirmación sobre un modal abierto). Resuelve sub-flujos mediante controles inline (ej. token/tag input, expansión en sitio o confirmación inline dentro del mismo diálogo).
13. **Make the full row clickable (`full-row-clickable` — Nuevo v3.0):** En listas o tarjetas que navegan a un detalle, toda la fila debe ser el área clickeable (con chevron `>` discreto y estados `:hover` dentro de `@media (hover: hover)` + `:focus-visible`). Prohibido relegar la navegación a un enlace diminuto tipo `"View"` / `"Ver"` / `"Detalles"` en el extremo derecho.
14. **Study real apps — Convenciones y Modelos Mentales (Nuevo v3.0):** Antes de diseñar flujos estándar (checkout, formularios, tablas, bandejas de entrada, paneles de ajustes), estudia aplicaciones reales probadas y respeta la memoria muscular del usuario (ej. ubicar el total directamente sobre el botón de confirmación de compra, no al inicio de la pantalla; mantener acciones destructivas separadas y claras).
15. **Funcionalidades Falsas — *Dead UI* (`HIGH` / `CRITICAL_REJECT`):** Prohibidos `<a href="#">` sin destino/manejador real, `javascript:void(0)`, botones muertos, pestañas sin efecto o confirmaciones falsas. Si falta backend, declara `disabled` con motivo visible o elimina el control.
16. **Efectos que persiguen al cursor y animaciones injustificadas:** Prohibidos *cursor followers*, partículas sobre el puntero y *fade-ins* constantes que penalizan CPU y distraen de la tarea.

### Categoría 4 · Estabilidad Visual y Carga
17. **No layout shift — `CLS = 0` (`no-layout-shift-media` — Nuevo v3.0):** Todo `<img>`, `<video>`, `<iframe>`, mapa embebido o contenedor asíncrono debe reservar explícitamente su geometría desde el primer render (`width` + `height` o `aspect-ratio` + dimensiones estables). Prohibido que la página salte al cargar imágenes o scripts.
18. **Use one skeleton (Nuevo v3.0):** Prohibido flashear estados vacíos (*"No messages yet"*) antes de resolver una carga asíncrona y prohibir encadenar skeletons genéricos cuya silueta no coincide con el contenido final. Usa un **único skeleton con la geometría exacta** del componente definitivo, respetando `prefers-reduced-motion` (sin pulso animado cuando está activo).

### Categoría 5 · Arquitectura, Coherencia y Código
19. **Filas mecánicas de 3 cajas idénticas, badges `"AI-Powered"` sobre `H1` y dashboards falsos:** Usa Bento Grids asimétricos (`8/4` o `6/6`) cuando la jerarquía no sea uniforme; prohíbe píldoras `"AI-Powered"` / `"New Feature"` sobre el `H1` (`CRITICAL_REJECT`) y paneles simulados sin utilidad real.
20. **Tarjetas anidadas y redundancia estructural:** Prohibidas cajas dentro de cajas sin función clara.
21. **Deriva visual entre páginas (*Visual Drift*) y rediseños invasivos:** Una única hoja de tokens semánticos (`styles/anti-ai-reset-and-tokens.css`) gobierna todas las vistas; prohibido duplicar colores hex literales fuera de `:root` o rediseñar páginas completas cuando se solicitó un cambio acotado.
22. **Sopa de divs, espaciados arbitrarios y cabeceras móviles cortadas:** Usa HTML5 semántico (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), escala modular 4px/8px (`--space-*`), menú Drawer accesible bajo `880px` sin menús duplicados en DOM, y cero residuos de constructores (`<meta name="generator" content="Framer / Wix / 10Web / Durable">`) o cadenas sin localizar.

---

## 3. Guardarraíles de Código en CSS (`styles/anti-ai-reset-and-tokens.css`)

```css
/* 1. Prohibición estricta de degradados en titulares */
h1, h2, h3, h4, h5, h6,
.wp-block-heading,
.editorial-heading {
  color: var(--text-primary) !important;
  background-image: none !important;
  -webkit-background-clip: initial !important;
  background-clip: initial !important;
  -webkit-text-fill-color: currentColor !important;
  text-shadow: none !important;
  text-wrap: balance;
  letter-spacing: -0.025em;
}

/* 2. Prohibición de efectos decorativos que sigan al cursor */
.cursor-follower,
.pointer-glow,
.cursor-trail {
  display: none !important;
}

/* 3. Un único skeleton respetuoso con prefers-reduced-motion */
.atelier-skeleton {
  background: var(--bg-surface-recessed);
  border-radius: var(--radius-inner);
}

@media (prefers-reduced-motion: reduce) {
  .atelier-skeleton {
    animation: none !important;
  }
}
```

---

## 4. Protocolo de Auditoría Anti-Slop (Fase 9 del Flujo Operativo)

Antes de entregar cualquier proyecto:
1. **Ejecutar el Pase Sustractivo en 2 rondas** (*Critique it, then delete more*) sobre el DOM y el copy real.
2. **Puertas deterministas CLI:** ejecutar `npm run audit:files`, `npm run audit:wcag` y `npm test` verificando cero `CRITICAL_REJECT` y cero incidencias bloqueantes (`no-colored-left-border`, `no-layout-shift-media`, `no-nested-modals`, `badge-exception-only`, `full-row-clickable`, `plain-ui-copy`, Dead UI, Input UX y deriva entre páginas).
3. **Revisión semántica independiente:** validar con `webatelier-auditor` (o `/web-atelier-audit`) las reglas no reducibles a regex: Pase Sustractivo (#5), *Study real apps* (#9) y *Use one skeleton* (#10).
