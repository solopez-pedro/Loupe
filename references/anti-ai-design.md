# Módulo Crítico Anti-AI Design: Huellas Digitales, Prohibiciones y Auditoría

## 1. Regla Central de WebAtelier
La inteligencia artificial puede ser utilizada como herramienta de apoyo, pero **el diseño, código y redacción resultantes jamás deben exhibir las huellas digitales que delatan una creación automatizada**.

El aspecto "hecho con IA" no se debe a un único elemento, sino a la acumulación de decisiones predecibles provocadas por la agregación estadística de los modelos: composiciones centradas monótonas, sobredecoración con gradientes y halos, vocabulario inflado y carencia de contexto real.

---

## 2. Catálogo Exhaustivo de Huellas Digitales de IA

### A. Paleta de Colores y Elementos Visuales
1. **Degradados de Morado a Azul:** La combinación clónica por defecto más extendida en héroes y fondos de proyectos de IA. Queda terminantemente prohibida.
2. **Titulares con Texto en Degradado (`background-clip: text`):** Encabezados cuyo texto usa gradientes cromáticos con `color: transparent`. El texto de titulares debe ser siempre sólido (`var(--ink-primary)`).
3. **Efectos de Brillo (*Glow* Neón / Glow Imposible):** Resplandores y halos luminosos artificiales saturados (`box-shadow: 0 0 25px rgba(...)`) sin desplazamiento direccional ni fuente física que contradicen la óptica del material. Queda estrictamente prohibido emitir luz cromática desde contenedores opacos; en su lugar, se aprueba únicamente el **relieve físico con fuente de luz única direccional (arriba-izquierda)**: borde especular `inset` + sombra neutra multi-stop proyectada hacia abajo-derecha para superficies convexas, y sombra interior + catch-light inferior para cavidades cóncavas (ver `references/optical-craft-and-lighting.md`).

### B. Patrones Tipográficos Engañosos
4. **Una Sola Palabra en Cursiva o Serif dentro de un H1:** Truco recurrente de generadores para fingir artesanía (*"Diseño <span class="italic-serif">revolucionario</span> para empresas"*). En su lugar, el contraste se construye mediante escala, peso, kerning y ritmo editorial genuino.
5. **Emojis en Encabezados:** Inserción de emojis (🚀, ✨, 🔒, 💡, 📊) en titulares o tarjetas principales. En interfaces premium se utiliza iconografía vectorial SVG diseñada a medida con trazo uniforme (1.5px / 2px).
6. **Uso Excesivo de Guiones Largos (*Em Dashes* `—`):** Saturación del texto con rayas y guiones largos en cada párrafo, vicio característico de los modelos generativos de lenguaje.
7. **Tipografía Única y Plana:** Páginas enteras configuradas en una sola fuente (como Inter por defecto) con variaciones de peso casi imperceptibles, destruyendo la jerarquía visual de lectura.

### C. Componentes y Maquetación Clónica (*SaaS-Card Kit*)
8. **Filas Mecánicas de Tres Tarjetas Idénticas (*Three Icon Boxes*):** Filas de exactamente tres cajas cuadradas idénticas con un icono, un titular y dos líneas de texto. La información real rara vez tiene la misma jerarquía; se deben usar Bento Grids asimétricos con proporciones 8/4 o 6/6.
9. **Insignias o Píldoras Artificiales sobre el H1 (*Eyebrows/Badges*):** Pequeñas píldoras con textos como *"AI-Powered"*, *"New Feature"* o etiquetas en mayúsculas forzadas directamente encima del titular principal.
10. **Tarjetas Anidadas y Redundancia Estructural:** Cajas dentro de cajas (*cards inside cards*) que duplican información o añaden capas de envoltorios visuales sin propósito. Cada elemento debe cumplir una función clara para el usuario; erradicar la anidación superflua de tarjetas.
11. **Cristal Esmerilado Indiscriminado (*Frosted Glass* Plano):** Contenedores implementados simplemente bajando `opacity` o aplicando `backdrop-filter` genérico con bordes hiper-redondeados y sombras grises planas a todas las secciones sin criterio espacial. Queda prohibido el vidrio basado únicamente en transparencia plana; en su lugar, se aprueba únicamente el **Liquid Glass físico estructurado de 4 capas** (superficie translúcida con `blur(20px–24px) saturate(165%)`, borde especular superior-izquierdo + hairline externo, refracción/profundidad óptica sutil y elevación multi-stop externa), reservado con disciplina a superficies flotantes, tarjetas Bento clave, controles segmentados y docks (ver `references/optical-craft-and-lighting.md`).
12. **Muestras de Dashboards Falsos:** Paneles de control simulados con barras y bloques de colores primarios simples sin datos reales ni utilidad demostrable.

### D. Copywriting, Sobrecarga Textual y Vicios de Contenido (*AI Slop*)
13. **Etiquetas Secundarias y Descripciones Innecesarias:** Tendencia sistemática de la IA a sobre-explicar la interfaz colocando subtítulos, pies de foto y textos descriptivos obvios bajo cada titular o tarjeta (*"Dashboard: administra tus métricas aquí"*). **Evita las etiquetas secundarias y las descripciones innecesarias. Deja que el diseño y la distribución de los elementos hablen por sí solos.** La jerarquía visual, el espaciado y la distribución espacial deben comunicar el contexto sin requerir muletas textuales.
14. **Eslóganes Vacíos, Adornos e Información Repetida:** Textos publicitarios sin sustancia (*"Tu solución definitiva"*, *"Innovación sin límites"*), elementos puramente decorativos que distraen de la tarea, e información reiterada en múltiples tarjetas adyacentes. Todo texto y elemento debe tener un propósito directo para el usuario.
15. **Ausencia de Divulgación Progresiva (*Progressive Disclosure*):** Desplegar bloques de texto explicativo para operaciones normales u obvias. Muestra explicaciones solo para situaciones anormales, estados de advertencia o acciones obligatorias. Coloca los detalles secundarios detrás de mecanismos de divulgación progresiva (paneles colapsables, drawers o vistas secundarias bajo demanda).
16. **Vocabulario Relleno de IA:** Prohibición estricta de palabras y frases gastadas:
    * *Inglés:* *"seamless"*, *"robust"*, *"elevate"*, *"empower"*, *"cutting-edge"*, *"game-changer"*, *"delve"*, *"testament"*.
    * *Español:* *"solución integral"*, *"revoluciona tu flujo"*, *"lleva tu negocio al siguiente nivel"*, *"diseño de vanguardia"*.
17. **Textos Abstractos sin Contexto:** Mensajes que no explican con precisión técnica qué hace el producto, cómo funciona, ni aportan datos cuantitativos o contexto específico de la empresa.

### E. Interacciones y Animaciones Artificiales
18. **Efectos que Persiguen al Cursor:** Luces, destellos o partículas que siguen el puntero del ratón por la pantalla, distrayendo la atención del contenido y penalizando la CPU.
19. **Animaciones de Scroll y *Fade-ins* Injustificados:** Elementos que se desvanecen o botones que flotan constantemente sin aportar valor funcional ni narrativo.

### F. Estructura Técnica, Coherencia y Código
20. **Ruptura de Coherencia y Rediseños Invasivos:** Rediseñar la página completa o alterar el lenguaje visual preexistente cuando solo se requería modificar una parte. Mantén la coherencia con las pantallas existentes; prioriza eliminar o simplificar elementos antes que agregar otros nuevos.
21. **Espaciados Inconsistentes y Desiguales:** Márgenes arbitrarios (ej. 24px, 28px, 32px en la misma página). Toda separación debe derivar de un ritmo modular fijo (base 4px/8px: `--space-1` a `--space-16`).
22. **Sopa de Divs (*Div Soup*):** Ausencia de etiquetas semánticas HTML5 reales, anidando docenas de `<div>` sin `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` ni `<footer>`.
23. **Metaetiquetas de Constructores Automáticos:** Huellas en el `<head>` que delatan plataformas automáticas (`<meta name="generator" content="Framer / Wix / 10Web / Durable">`).
24. **Cabeceras Móviles Saturadas y Desbordamiento:** Forzar barras de navegación de escritorio, múltiples botones de texto o selectores horizontales en pantallas móviles (< 880px) provocando que se corten los botones hacia la derecha. Toda cabecera móvil debe usar obligatoriamente un menú de hamburguesa limpio con panel drawer accesible.
25. **Funcionalidades Falsas (*Dead UI*):** Botones, formularios y enlaces que aparentan funcionalidad y no ejecutan nada. Es la huella más destructiva de todas, porque no se ve en una captura de pantalla: se descubre cuando el usuario hace clic.
    * **Manifestaciones prohibidas:** `<a href="#">` como acción; `javascript:void(0)` en cualquier elemento; `<button>` sin manejador asociado; formularios sin `action` ni `submit` interceptado; campos que no persisten al recargar; toggles que no cambian estado; pestañas que no cambian de panel; enlaces a rutas inexistentes; botones de descarga que no descargan; buscadores que no buscan.
    * **Regla:** toda superficie interactiva cumple lo que promete o no existe. Un elemento con apariencia de control y sin efecto es un defecto crítico, no un placeholder aceptable.
    * **Si el backend aún no existe:** se declara explícitamente como no disponible con `disabled` y un motivo visible (*"Disponible próximamente"*), o se elimina el elemento. Nunca se simula la acción ni se muestra una confirmación falsa.
    * **Verificación obligatoria:** cada elemento interactivo se activa una vez y se comprueba que produce un efecto observable (navegación, cambio de estado, petición de red, mensaje). Si no produce ninguno, es *Dead UI*.
26. **Deriva Visual entre Páginas (*Visual Drift*):** Cada página con estilos, márgenes, botones o tipografías distintas. Es la huella que aparece cuando cada pantalla se genera en una sesión separada sin un sistema que la contenga.
    * **Manifestaciones prohibidas:** tres variantes distintas de botón primario; dos escalas de espaciado conviviendo; dos familias tipográficas para el mismo rol; radios de esquina arbitrarios por página; colores de acento ligeramente diferentes; el mismo componente re-implementado con otro nombre; estilos locales que duplican un token existente.
    * **Regla:** todo valor visual proviene de los tokens del sistema (`design-system.md`). Un componente se reutiliza o se extiende con variantes declaradas; no se re-implementa. Prohibido declarar un valor literal que ya existe como token.
    * **Verificación obligatoria:** se comparan dos páginas cualesquiera del mismo sitio y deben compartir tipografías, escala de espaciado, radios, botones y paleta. Cualquier diferencia no declarada en `DESIGN-SPEC.md` es deriva.
27. **Iluminación Contradictoria y Glow Imposible:** Mezclar direcciones de luz opuestas en la misma interfaz o emitir halos difusos saturados desde contenedores opacos sin fuente física. Toda superficie debe obedecer una única fuente de luz direccional (por defecto arriba-izquierda), diferenciando con rigor el relieve convexo del cóncavo (ver `references/optical-craft-and-lighting.md`).
28. **Ruptura de Concentricidad, Asimetría de Espaciado y Targets < 44px:** Radios internos/externos incoherentes (incumpliendo $R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$), paddings desiguales entre hermanos o carriles Gestalt rotos, íconos asimétricos (*Play*, flechas, chevrons) sin centrado óptico o controles táctiles menores a 44×44px (ver `references/optical-craft-and-lighting.md`).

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

/* 2. Supresión de efectos glow artificiales */
.btn, .card, .bento-item, input, button {
  box-shadow: none; /* Toda sombra debe provenir de un token intencional sutil */
}

/* 3. Prohibición de efectos decorativos que sigan al cursor */
.cursor-follower,
.pointer-glow,
.cursor-trail {
  display: none !important;
}
```

---

## 4. Protocolo de Auditoría Anti-AI (Fase 9 del Flujo Operativo)

Antes de entregar cualquier proyecto, la Skill debe ejecutar la siguiente comprobación:
1. **Inspección de Metadatos:** Confirmar la ausencia de generadores automáticos en `<meta name="generator">`.
2. **Validación Semántica del DOM:** Comprobar que no exista "sopa de divs"; la estructura debe contener `<header>`, `<nav>`, `<main>`, `<section>` y `<footer>`.
3. **Escaneo de Vocabulario y Copy:** Filtrar el texto para erradicar palabras cliché (*AI Slop*).
4. **Verificación de Iconos:** Comprobar que ningún titular contenga emojis como sustitutos de iconos vectoriales.
5. **Auditoría Automatizada:** Ejecutar `node scripts/test-auditor.js` y `scripts/anti-ai-dom-auditor.js` para asegurar cero incidencias bloqueantes (`CRITICAL_REJECT`).
