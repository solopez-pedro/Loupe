/**
 * Loupe v1.1.0 — Spanish (ES) Translation Dictionaries
 * Paired with English primary HTML markup via scripts/loupe-i18n.js.
 */

export const SHARED_ES = {
  'chrome.skipLink': 'Saltar al contenido principal',
  'chrome.brandAria': 'Loupe Inicio',
  'chrome.navAria': 'Navegación principal',
  'chrome.nav.arch': 'Arquitectura',
  'chrome.nav.playground': 'Pruebas',
  'chrome.nav.auditor': 'Auditor',
  'chrome.nav.quality': 'Calidad',
  'chrome.nav.lab': 'Laboratorio',
  'chrome.nav.news': 'Novedades',
  'chrome.langSection': 'Idioma',
  'chrome.langAria': 'Idioma de la interfaz',
  'chrome.themeSection': 'Esquema de Color',
  'chrome.themeAria': 'Esquema de color',
  'chrome.theme.auto': 'Auto',
  'chrome.theme.autoTitle': 'Modo automático',
  'chrome.theme.light': 'Claro',
  'chrome.theme.lightTitle': 'Modo claro',
  'chrome.theme.dark': 'Oscuro',
  'chrome.theme.darkTitle': 'Modo oscuro',
  'chrome.fontSection': 'Tamaño de Lectura',
  'chrome.fontAria': 'Tamaño de lectura',
  'chrome.font.smallTitle': 'Texto compacto',
  'chrome.font.standardTitle': 'Texto estándar',
  'chrome.font.largeTitle': 'Texto amplio',
  'footer.credits.index': '<strong>Loupe v1.1.0</strong> · Mantenido por <strong>@solopez-pedro</strong>.',
  'footer.meta.index': 'Licencia MIT · Estándares WCAG 2.2 AA · Three.js WebGL · Disciplina Anti-Slop.',
  'footer.credits.sub':
    '<strong>Loupe v1.1.0</strong> · Mantenido por <strong>@solopez-pedro</strong> (<a href="https://github.com/solopez-pedro/Loupe" class="footer-repo-link" target="_blank" rel="noopener noreferrer">solopez-pedro/Loupe</a>).',
  'footer.meta.sub':
    'Distribuido bajo Licencia MIT · Estándares WCAG 2.2 AA · Three.js WebGL · Industrial Ice-Glass v1.1.',
  'footer.shieldTitle': 'AgentShield: Grado A+ verificado',
  'footer.shieldAlt': 'Seguridad AgentShield: A+',
  'footer.link.repo': 'Repositorio GitHub',
  'footer.link.license': 'Licencia MIT',
  'footer.link.home': 'Inicio',
  'footer.link.lab': 'Laboratorio',
  'footer.link.news': 'Novedades',
  'footer.link.top': 'Volver Arriba ↑'
};

export const INDEX_ES = {
  'meta.title': 'Loupe v1.1.0 · Vidrio Glacial Industrial, Lente Líquida y Precisión Óptica',
  'meta.description':
    'Loupe v1.1.0 (Industrial Ice-Glass & Liquid Lens Motion): kit abierto para agentes de código con Apple HIG, vidrio glacial, física Liquid Lens a 60 fps, banco de materiales 3D en Three.js WebGL, WordPress FSE y auditores deterministas Anti-Slop.',

  'hero.chipsAria': 'Especificaciones técnicas de Loupe v1.1.0',
  'hero.title': 'Loupe: Vidrio Glacial, Lente Líquida y Disciplina Anti-Slop',
  'hero.lead':
    'Kit abierto para agentes de código que reúne <strong>Industrial Ice-Glass</strong>, física <strong>Liquid Lens a 60 fps</strong> en hilo compositor, <strong>banco de materiales 3D en Three.js WebGL</strong> con descarte de VRAM, <strong>WordPress FSE</strong> y auditores deterministas que bloquean el ruido visual antes de publicar.',
  'hero.ctaLab': 'Abrir Laboratorio Liquid Lens',
  'hero.ctaDemos': 'Explorar pruebas',
  'hero.stageAria':
    'Banco de materiales 3D interactivo de Loupe: lente óptica biconvexa con aro mecanizado sobre piso de estudio frío',
  'hero.matGroupAria': 'Selector de materiales de interfaz',
  'hero.mat.optical': 'Cristal Óptico',
  'hero.mat.glacial': 'Vidrio Glacial',
  'hero.mat.gel': 'Gel Fluido',
  'hero.mat.aluminum': 'Aluminio Frío',
  'hero.controlsAria': 'Controles ópticos del banco de materiales',
  'hero.control.diffusion': 'Difusión',
  'hero.control.light': 'Luz',
  'hero.light.zenith': 'Cenital Fría',
  'hero.light.backlight': 'Contraluz',
  'hero.light.darkroom': 'Cámara Oscura',
  'hero.captionPrefix': 'Banco Óptico 360° · Material: ',

  'arch.title': 'Arquitectura de Loupe v1.1.0',
  'arch.lead':
    'Cuatro pilares coordinados que gobiernan superficies glaciales, física Liquid Lens, accesibilidad, rendimiento 3D y código verificable.',
  'arch.c1.title': 'Industrial Ice-Glass, Liquid Lens y WordPress FSE',
  'arch.c1.desc':
    'Superficies de aluminio mecanizado mate y <strong>vidrio glacial frío</strong> iluminadas desde una única fuente arriba-izquierda, acompañadas por tres arquetipos <strong>Liquid Lens</strong> en hilo compositor (<code>transform</code>, <code>clip-path</code> y <code>opacity</code>). Sincronizado en tres vías con <code>theme.json</code> v3 e <em>Interactivity API</em>.',
  'arch.c1.chip1': 'LUZ ÚNICA',
  'arch.c1.chip2': '60 FPS COMPOSITOR',
  'arch.c1.chip3': 'THEME.JSON V3',
  'arch.c2.title': 'Diseño Universal: Móvil, Escritorio y TV',
  'arch.c2.desc':
    'Objetivos táctiles <code>&gt;= 44×44px</code>, altura dinámica <code>100dvh</code>, <code>safe-area-inset-*</code>, un único <code>&lt;nav&gt;</code> en el DOM bajo <code>880px</code> y foco visible a diez pies en pantallas <code>&gt;= 1920px</code>.',
  'arch.c2.meta': 'Móvil · Escritorio · Smart TV',
  'arch.c3.title': 'Banco 3D Three.js WebGL y GEO/LLMO',
  'arch.c3.desc':
    'Lente óptica biconvexa sobre piso de estudio frío con descarte estricto de VRAM (<code>dispose()</code>) y pausa real de <code>requestAnimationFrame</code> fuera de pantalla o con movimiento reducido. Contenido citable con JSON-LD, <code>sitemap.xml</code> y <code>llms.txt</code>.',
  'arch.c3.meta': 'Descarte VRAM · JSON-LD · GEO',
  'arch.c3.link': 'Ver llms.txt →',
  'arch.c4.title': 'Blindaje Anti-Slop, Concéntricos y Presupuesto GPU',
  'arch.c4.desc':
    'Auditor determinista que bloquea bordes laterales cromáticos, modales anidados, radios no concéntricos (<code>audit-concentric</code>), exceso de capas <code>backdrop-filter: blur()</code> (<code>blur-budget &le; 10</code>), transiciones de <code>width</code>/<code>height</code> en menús o píldoras (<code>no-layout-morph-transition</code>) y saltos de diseño (<code>CLS = 0</code>).',
  'arch.c4.chip1': 'AUDIT-CONCENTRIC',
  'arch.c4.chip2': 'BLUR-BUDGET ≤ 10',
  'arch.c4.chip3': 'CERO REFLOW MORPH',

  'play.title': 'Pruebas Interactivas',
  'play.lead':
    'Alterna en vivo entre patrones con ruido visual y el estándar curado de Loupe v1.1.0 mediante el riel deslizante Liquid Lens.',
  'play.tablistAria': 'Demostraciones de pruebas interactivas',
  'play.tab1': 'Estándar Loupe v1.1',
  'play.tab2': 'Comparador Anti-IA',
  'play.toggleListAria': 'Alternar vista de lista',
  'play.unslop.btnBad': 'Ver con UI Slop',
  'play.unslop.btnGood': 'Ver Estándar Loupe',
  'play.unslop.badGreeting': 'Welcome back, equipo! Aquí tienes un resumen de lo que está pasando con tus envíos.',
  'play.unslop.badRow1Name': 'Pedido #4821 · Valparaíso',
  'play.unslop.badRow1Meta': 'Registrado hace 3 días en la plataforma web',
  'play.unslop.badRow1Pill': 'A tiempo',
  'play.unslop.badRow2Name': 'Pedido #4817 · Concepción',
  'play.unslop.badRow2Meta': 'Registrado hace 4 días en la plataforma web',
  'play.unslop.badRow2Pill': 'Entregado',
  'play.unslop.badRow3Name': 'Pedido #4809 · Antofagasta',
  'play.unslop.badRow3Meta': 'Registrado hace 5 días en la plataforma web',
  'play.unslop.badRow3Pill': 'Retrasado',
  'play.unslop.badMiniBtn': 'Ver',
  'play.unslop.goodTitle': 'Envíos',
  'play.unslop.goodCount': '3 registros · 1 excepción',
  'play.unslop.goodRow1Name': 'Pedido #4821 · Valparaíso',
  'play.unslop.goodRow1Meta': 'Salida 08:40 · Entrega estimada hoy 14:20',
  'play.unslop.goodRow1Summary': 'Pedido #4821 (Valparaíso): en tránsito normal. Entrega estimada hoy a las 14:20.',
  'play.unslop.goodRow2Name': 'Pedido #4817 · Concepción',
  'play.unslop.goodRow2Meta': 'Entregado hoy 10:12 · Firma confirmada',
  'play.unslop.goodRow2Summary': 'Pedido #4817 (Concepción): entregado hoy a las 10:12 con recepción confirmada.',
  'play.unslop.goodRow3Name': 'Pedido #4809 · Antofagasta',
  'play.unslop.goodRow3Meta': 'Control de ruta · Nueva ventana mañana 09:00',
  'play.unslop.goodRow3Pill': 'Retrasado',
  'play.unslop.goodRow3Summary':
    'Pedido #4809 (Antofagasta): retenido en control de ruta. Nueva ventana programada mañana a las 09:00.',
  'play.toggleCardAria': 'Alternar vista de tarjeta',
  'play.antiAi.btnBad': 'Simular con Clichés de IA',
  'play.antiAi.btnGood': 'Ver Curado por Loupe',
  'play.antiAi.cardHeading': 'Precisión Visual sin Concesiones',
  'play.antiAi.cardText':
    'La tipografía sólida de alto contraste, el vidrio glacial frío y el espaciado modular transmiten claridad sin decoraciones artificiales.',
  'play.antiAi.cardBtn': 'Explorar Colección →',
  'play.labCta':
    '¿Buscas el laboratorio interactivo de Liquid Lens, menús morphing, Modo Lupa, radios concéntricos y contraste WCAG 2.2 AA?',
  'play.labCtaLink': 'Abrir Laboratorio v1.1 →',

  'auditor.title': 'Auditor DOM en Vivo',
  'auditor.lead':
    'Ejecuta el motor determinista de Loupe v1.1.0 sobre una plantilla con errores comunes o directamente sobre el DOM vivo de este documento.',
  'auditor.regionAria': 'Consola interactiva del auditor',
  'auditor.consoleTitle': 'Terminal de Auditoría · scripts/loupe-auditor.js · v1.1.0',
  'auditor.btnBad': 'Simular Código con Slop',
  'auditor.btnGood': 'Auditar Loupe (En Vivo)',
  'auditor.placeholder':
    'Selecciona una de las dos pruebas superiores para ejecutar el algoritmo de auditoría en tiempo real.',

  'quality.title': 'Comparativa Técnica y Calidad Verificable',
  'quality.lead':
    'Poder leer cada regla antes de que toque un proyecto es la base de la confianza. Toda la especificación vive en Markdown plano y se verifica con scripts deterministas sin dependencias.',
  'quality.th.dim': 'Dimensión',
  'quality.th.slop': 'Diseño con UI Slop',
  'quality.th.loupe': 'Estándar Loupe v1.1',
  'quality.r1.dim': 'Titulares (H1–H6)',
  'quality.r1.slop': 'Degradados morado-azul con <code>background-clip: text</code> y emojis.',
  'quality.r1.loupe': 'Tinta sólida de alto contraste con <code>clamp()</code> y SVGs de trazo uniforme.',
  'quality.r2.dim': 'Listas, Insignias y Filas',
  'quality.r2.slop': 'Bordes izquierdos de colores (4px), etiquetas en cada fila y enlace reducido <code>"Ver"</code>.',
  'quality.r2.loupe': 'Divisores neutros de 1px, fila interactiva completa e insignia reservada a excepciones.',
  'quality.r3.dim': 'Vidrio y Movimiento',
  'quality.r3.slop': 'Desenfoque ilimitado en cada tarjeta y transiciones de <code>width</code>/<code>height</code> con reflows.',
  'quality.r3.loupe': '<code>blur-budget &le; 10</code> y física Liquid Lens solo con <code>transform</code>, <code>clip-path</code> y <code>opacity</code>.',
  'quality.r4.dim': 'Modales y Radios',
  'quality.r4.slop': 'Diálogo de confirmación apilado sobre otro modal y radios internos sin relación concéntrica.',
  'quality.r4.loupe': 'Cero modales anidados y radios concéntricos verificados por <code>audit-concentric</code>.',
  'quality.r5.dim': 'Redacción y Densidad',
  'quality.r5.slop': 'Saludos de relleno (<em>"Welcome back"</em>), lemas vacíos (<em>"solución integral"</em>) y subtítulos obvios.',
  'quality.r5.loupe': 'Redacción sobria y directa tras un pase sustractivo obligatorio en dos rondas.',
  'quality.r6.dim': 'Estabilidad y Coherencia',
  'quality.r6.slop': 'Menú duplicado en DOM, colores literales inline, <code>href="#"</code> y saltos de diseño.',
  'quality.r6.loupe': 'Un único <code>&lt;nav&gt;</code>, <code>CLS = 0</code>, cero estilos inline y tokens sincronizados en tres vías.',
  'quality.kpi1':
    'Contraste AAA medido en tinta primaria sobre superficie glacial (<code>15.64:1</code> en cámara oscura) vía <code>npm run audit:wcag</code>.',
  'quality.kpi2':
    'Incidencias Anti-Slop, <code>audit-concentric</code>, <code>blur-budget</code>, <code>no-layout-morph-transition</code> o deriva en el repositorio.',
  'quality.kpi3':
    'Módulos auditables en Markdown plano y dimensiones de evaluación cubiertas de forma determinista por <code>npm test</code>.',
  'quality.dimSummary': 'Ver las 18 dimensiones de evaluación determinista',
  'quality.d01': 'Calidad Estética y Espacio Negativo',
  'quality.d02': 'Identidad Industrial Ice-Glass',
  'quality.d03': 'Cumplimiento Anti-Slop y Concéntricos',
  'quality.d04': 'Tipografía y Jerarquía Sólida',
  'quality.d05': 'Usabilidad (UX) y Ergonomía',
  'quality.d06': 'Diseño Adaptable en 3 Dimensiones',
  'quality.d07': 'Física Liquid Lens (Compositor-Only)',
  'quality.d08': 'Integración 3D WebGL con Descarte VRAM',
  'quality.d09': 'Core Web Vitals (LCP, INP, CLS = 0)',
  'quality.d10': 'Accesibilidad Universal WCAG 2.2 AA',
  'quality.d11': 'SEO Semántico (H1–H6 Secuencial)',
  'quality.d12': 'AEO (Respuestas Verificadas)',
  'quality.d13': 'GEO (Entidades y llms.txt)',
  'quality.d14': 'CRO (Conversión sin Fricción)',
  'quality.d15': 'Seguridad de Endpoints en WordPress',
  'quality.d16': 'Mantenibilidad y Limpieza de Código',
  'quality.d17': 'Sincronización theme.json v3 FSE',
  'quality.d18': 'Coherencia con Fuentes y Requisitos',
  'quality.shieldAlt': 'Auditoría de seguridad AgentShield: Calificación A+',
  'quality.shieldCaption':
    'Auditoría de seguridad verificada: Cloudflare AI Security Spec y OWASP LLM Top 10 · Calificación A+',

  'prompts.title': 'Recetario de Prompts para Agentes',
  'prompts.lead':
    'Copia cualquiera de estas instrucciones en Google Antigravity, Pi, Cursor, Claude Code o Codex usando <code>/loupe</code>, <code>/loupe-audit</code> y <code>/loupe-mem</code>.',
  'prompts.copyBtn': 'Copiar Prompt',
  'prompts.p1.title': '1. Diseño Industrial Ice-Glass con /loupe',
  'prompts.p1.copy':
    'Usa /loupe para diseñar una página principal con estética Industrial Ice-Glass para [mi proyecto]. Inicia con la especificación de diseño, aplica luz única arriba-izquierda, física Liquid Lens compositor-only, presupuesto blur-budget <= 10 y radios concéntricos estrictos antes de escribir código.',
  'prompts.p1.box':
    '«Usa /loupe para diseñar una página principal con estética Industrial Ice-Glass para [mi proyecto]. Inicia con la especificación de diseño, aplica luz única arriba-izquierda, física Liquid Lens compositor-only, presupuesto blur-budget &le; 10 y radios concéntricos estrictos antes de escribir código.»',
  'prompts.p2.title': '2. Auditoría Determinista con /loupe-audit',
  'prompts.p2.copy':
    'Ejecuta /loupe-audit sobre [archivo HTML o URL]. Verifica un único nav en DOM, radios concéntricos (audit-concentric), presupuesto blur-budget <= 10, cero transiciones width/height (no-layout-morph-transition), cero estilos inline, paridad de tokens, contraste WCAG 2.2 AA y CLS = 0.',
  'prompts.p2.box':
    '«Ejecuta /loupe-audit sobre [archivo HTML o URL]. Verifica un único nav en DOM, radios concéntricos (audit-concentric), presupuesto blur-budget &le; 10, cero transiciones width/height (no-layout-morph-transition), cero estilos inline, paridad de tokens, contraste WCAG 2.2 AA y CLS = 0.»',
  'prompts.p3.title': '3. Bloques WordPress FSE y Banco 3D WebGL',
  'prompts.p3.copy':
    'Con /loupe, crea un patrón de bloques Gutenberg con grilla Bento asimétrica (8/4 columnas), tokens Industrial Ice-Glass sincronizados con theme.json v3, radios concéntricos y filtrado reactivo con Interactivity API sin recargar la página.',
  'prompts.p3.box':
    '«Con /loupe, crea un patrón de bloques Gutenberg con grilla Bento asimétrica (8/4 columnas), tokens Industrial Ice-Glass sincronizados con theme.json v3, radios concéntricos y filtrado reactivo con Interactivity API sin recargar la página.»',
  'prompts.p4.title': '4. Memoria Persistente con /loupe-mem y GEO',
  'prompts.p4.copy':
    'Usa /loupe-mem para documentar las decisiones visuales en docs/memory/ y cerrar el registro en HANDOFF.md. Además, aplica GEO generando llms.txt, actualizando sitemap.xml y robots.txt e incorporando JSON-LD válido.',
  'prompts.p4.box':
    '«Usa /loupe-mem para documentar las decisiones visuales en docs/memory/ y cerrar el registro en HANDOFF.md. Además, aplica GEO generando llms.txt, actualizando sitemap.xml y robots.txt e incorporando JSON-LD válido.»',

  'install.title': 'Instalación Rápida',
  'install.lead':
    'Plugin nativo de Google Antigravity (paquete npm <code>loupe-design</code>) para App, CLI <code>agy</code>, IDE y Remote Agents, compatible con Claude Code, Pi, Codex y Cursor.',
  'install.copyBtn': 'Copiar',
  'install.s1': '1. Google Antigravity (plugin nativo con /loupe, /loupe-audit, /loupe-mem, hooks y temas)',
  'install.s2': '2. Instalador multi-agente sin dependencias (Antigravity, Claude Code, Cursor, Codex y Pi)',
  'install.s3': '3. Instalación directa en ecosistemas abiertos (~/.agents/skills/loupe)',
  'install.s4': '4. Puertas de calidad CLI de loupe-design (pruebas, archivos, tokens, WCAG 2.2 AA y Antigravity)',
  'pill.ready': 'Loupe v1.1.0 listo'
};

export const SHOWCASE_ES = {
  'meta.title': 'Laboratorio · Industrial Ice-Glass y Liquid Lens · Loupe v1.1.0',
  'meta.description':
    'Laboratorio interactivo de Loupe v1.1.0: prueba en vivo Liquid Lens y Morphing UI a 60 fps, Industrial Ice-Glass en 4 capas, fuente de luz única, radios concéntricos, centrado óptico, contraste WCAG 2.2 AA, micro-telemetría nativa y Modo Lupa.',

  'lab.heroTitle': 'Laboratorio de Precisión Óptica y Movimiento Liquid Lens',
  'lab.heroLead':
    'Comprueba en vivo la física óptica de Loupe v1.1.0: lente líquido deslizante a 60 fps en el hilo compositor, menú morphing con retorno exacto de foco, vidrio Industrial Ice-Glass en cuatro capas, luz única, radios concéntricos y contraste WCAG 2.2 AA. Pulsa L para activar el Modo Lupa.',
  'lab.jumpAria': 'Experimentos del laboratorio',
  'lab.jump1': '1. Liquid Lens',
  'lab.jump2': '2. Vidrio Físico',
  'lab.jump3': '3. Luz Única',
  'lab.jump4': '4. Concéntricos',
  'lab.jump5': '5. Centrado',
  'lab.jump6': '6. Contraste AA',
  'lab.jump7': '7. Telemetría',
  'lab.loupeBtn': 'Modo Lupa (L)',
  'lab.loupeBtnAria': 'Activar inspector Modo Lupa (atajo L)',
  'lab.loupeBtnTitle': 'Alternar Modo Lupa (L)',

  'lab1.title': '1. Liquid Lens & Morphing UI',
  'lab1.lead':
    'Arrastra la cápsula con puntero, cambia pestañas con teclado o despliega el menú contextual desde el botón circular. Todo corre en el hilo compositor (transform, clip-path y opacity) sin reflows y respetando el presupuesto de desenfoque.',
  'lab1.chipGpu': '60 FPS · COMPOSITOR GPU',
  'lab1.bgCap1': 'Rigidez calibrada',
  'lab1.bgCap2': 'Contraste verificado',
  'lab1.bgCap3': 'Superficies activas',
  'lab1.bgCap4': 'Reflow por cuadro',
  'lab1.dockAria': 'Destinos del dock Liquid Lens',
  'lab1.tab.summary': 'Resumen',
  'lab1.tab.layers': 'Capas',
  'lab1.tab.optics': 'Óptica',
  'lab1.tab.settings': 'Ajustes',
  'lab1.morphTriggerAria': 'Abrir menú contextual de acciones ópticas',
  'lab1.morphTriggerTitle': 'Abrir menú Morphing Glass',
  'lab1.morph.export': 'Exportar tokens CSS',
  'lab1.morph.loupe': 'Alternar Modo Lupa',
  'lab1.morph.theme': 'Cambiar esquema de color',
  'lab1.morph.themeHint': 'Tema',
  'lab1.morph.recipe': 'Copiar receta Liquid Lens',
  'lab1.calibratorTitle': 'Calibrador de Sensación Física',
  'lab1.calibratorAria': 'Perfil de física de resorte Liquid Lens',
  'lab1.preset.snappy': 'Preciso (Snappy)',
  'lab1.preset.fluid': 'Fluido (Liquid)',
  'lab1.preset.reduced': 'Sin Movimiento (Reduced)',
  'lab1.copyParams': 'Copiar parámetros',

  'lab2.title': '2. Vidrio Físico en Cuatro Capas',
  'lab2.lead':
    'Activa o desactiva cada capa física para comprobar por qué el vidrio Industrial Ice-Glass nunca se logra reduciendo solo la opacidad.',
  'lab2.variantLabel': 'Variante de superficie',
  'lab2.variantAria': 'Variante de superficie de vidrio',
  'lab2.v.neutral': 'Vidrio Neutro',
  'lab2.v.ice': 'Vidrio Glacial',
  'lab2.v.flat': 'Solo Opacidad',
  'lab2.layersLabel': 'Capas físicas obligatorias',
  'lab2.layersAria': 'Control individual de capas de vidrio',
  'lab2.l1': '1. Desenfoque + Saturación',
  'lab2.l2': '2. Borde Especular',
  'lab2.l3': '3. Refracción Interna',
  'lab2.l4': '4. Sombra Multicapa',
  'lab2.specimenMeta': 'Superficie de muestra',
  'lab2.specimenDesc':
    'El borde especular superior-izquierdo separa el cristal del lienzo glacial mientras el texto conserva contraste WCAG AAA.',

  'lab3.title': '3. Fuente de Luz Única y Prohibición de Halos Neón',
  'lab3.lead':
    'Alterna entre relieve convexo, cavidad cóncava y halo neón artificial. El auditor DOM real de Loupe evalúa cada sombra al instante.',
  'lab3.modelLabel': 'Modelo de iluminación',
  'lab3.modelAria': 'Selector de modelo de iluminación',
  'lab3.m.convex': 'Convexo',
  'lab3.m.concave': 'Cóncavo',
  'lab3.m.glow': 'Halo Neón',
  'lab3.auditTitle': 'Auditoría DOM en vivo',
  'lab3.lightDir': 'Dirección de luz fija: Arriba-Izquierda',

  'lab4.title': '4. Radios Concéntricos Estrictos',
  'lab4.lead':
    'Ajusta el radio exterior y el margen interno para comprobar cómo la fórmula mantiene curvas paralelas sin pellizcos visuales.',
  'lab4.modeAria': 'Comparativa de concentricidad',
  'lab4.m.exact': 'Concéntrico (Loupe)',
  'lab4.m.equal': 'Radios Iguales (Defecto)',
  'lab4.outerLabel': 'Radio exterior (R<sub>externo</sub>)',
  'lab4.padLabel': 'Relleno interior (padding)',
  'lab4.resetBtn': 'Restablecer estándar (28px / 10px)',
  'lab4.coreLabel': 'Núcleo interior',
  'lab4.coreDesc':
    'El perímetro interior comparte exactamente el mismo centro geométrico que el contenedor exterior.',

  'lab5.title': '5. Centrado Óptico y Carriles Gestalt',
  'lab5.lead':
    'Selecciona cualquier glifo, activa la retícula y alterna entre centro geométrico y compensación óptica junto a carriles verticales alineados.',
  'lab5.modeAria': 'Modo de centrado de íconos',
  'lab5.m.optical': 'Centro Óptico (Loupe)',
  'lab5.m.geometric': 'Centro Matemático (0px)',
  'lab5.iconsAria': 'Selector de glifos asimétricos para inspección óptica',
  'lab5.g.play': 'Reproducir',
  'lab5.g.playAria': 'Inspeccionar compensación óptica del ícono Reproducir',
  'lab5.g.arrow': 'Flecha NE',
  'lab5.g.arrowAria': 'Inspeccionar compensación óptica de la flecha diagonal',
  'lab5.g.chevL': 'Chevron Izq.',
  'lab5.g.chevLAria': 'Inspeccionar compensación óptica del chevron izquierdo',
  'lab5.g.chevR': 'Chevron Der.',
  'lab5.g.chevRAria': 'Inspeccionar compensación óptica del chevron derecho',
  'lab5.gestaltAria': 'Ejemplo de carriles verticales y ley de proximidad Gestalt',
  'lab5.groupA': 'Grupo A · Superficies y Óptica (separación interna: 8px)',
  'lab5.row1': 'Vidrio físico en 4 capas',
  'lab5.row2': 'Radios concéntricos estrictos',
  'lab5.groupB': 'Grupo B · Ergonomía y Acceso (separación entre grupos: 24px)',
  'lab5.row3': 'Zonas táctiles mínimas garantizadas',
  'lab5.row4': 'Cero deriva visual entre páginas',

  'lab6.title': '6. Ancla Obsidiana y Contraste WCAG 2.2 AA en Vivo',
  'lab6.lead':
    'Cambia el esquema de color para comprobar el contraste real recalculado sobre los tokens Industrial Ice-Glass activos de esta página.',
  'lab6.themeAria': 'Selector de tema para comprobar contraste WCAG',
  'lab6.btnAuto': 'Auto',
  'lab6.btnLight': 'Modo Claro',
  'lab6.btnDark': 'Modo Oscuro',
  'lab6.s1a': 'Ancla Obsidiana',
  'lab6.s1b': 'Activa',
  'lab6.s2a': 'Tinta Primaria',
  'lab6.s3a': 'Tinta Secundaria',
  'lab6.s3b': 'Cuerpo',
  'lab6.s4a': 'Tinta Terciaria',
  'lab6.s5a': 'Acento Semántico',
  'lab6.s5b': 'Foco',
  'lab6.s6a': 'Enlace en Línea',
  'lab6.s6b': 'Vidrio',
  'lab6.ctaHome': 'Volver a la Página Principal',
  'lab6.ctaNews': 'Ver Registro de Cambios v1.1.0',

  'lab7.title': '7. Vidrio Espacial y Micro-Telemetría Nativa',
  'lab7.lead':
    'Experimenta en vivo la disolución atmosférica con velo de contraste AA, micro-visualizaciones nativas CSS y SVG sin librerías, mini-mapa neutro concéntrico y barras cápsula flotantes con semántica de íconos sólido y trazo.',
  'lab7.scrimHeading': 'Contraste sobre horizonte atmosférico',
  'lab7.scrimBtnLabel': 'Velo de Contraste Atmosférico (AA)',
  'lab7.arcLabel': 'Trayectoria de ciclo y barra fina',
  'lab7.spectrumLabel': 'Índice espectral (indicador de vidrio)',
  'lab7.dockHeading': 'Arquetipo de Barra Flotante',
  'lab7.dockAria': 'Selector de arquetipo de barra flotante',
  'lab7.dockA': 'A. Cápsula + Botón Flotante',
  'lab7.dockB': 'B. Botón Central',
  'lab7.tileSpectrum': 'Índice Espectral',
  'lab7.tileLoad': 'Carga de Ciclo',
  'lab7.tileSector': 'Sector Óptico',
  'lab7.mapAria': 'Vista previa de mapa neutro armonizado con radios concéntricos',
  'lab7.dockDemoAria': 'Demostración de barra flotante y semántica de íconos',
  'lab7.slot0': 'Resumen',
  'lab7.slot1': 'Telemetría',
  'lab7.slot2': 'Mapa espacial',
  'lab7.slot3': 'Favoritos',
  'lab7.fabAria': 'Alternar perfil de telemetría',

  'lab.jump8': '8. Manual de Animación',
  'lab8.title': '8. Manual de Animación Curado y Primitivas Calibradas',
  'lab8.lead':
    'Prueba en vivo las primitivas cero-dependencias de Loupe (scripts/loupe-motion.js) y explora sin conexión las 208 técnicas MIT de Animation Handbook filtradas según Anti-Slop, WCAG 2.2 AA y movimiento solo en compositor.',
  'lab8.p1Title': 'Presión Táctil Asimétrica',
  'lab8.p1Btn': 'Mantén presionado o pulsa Enter',
  'lab8.p2Title': 'Reordenamiento FLIP (Solo Compositor)',
  'lab8.p2Btn': 'Mezclar orden',
  'lab8.p3Title': 'Aparición Escalonada Acotada',
  'lab8.p3Btn': 'Repetir secuencia',
  'lab8.p4Title': 'Contador Numérico Tabular',
  'lab8.p4Unit': 'técnicas indexadas',
  'lab8.p4Btn': 'Ejecutar contador',
  'lab8.p5Title': 'Deslizar para Descartar',
  'lab8.p5Card': 'Arrastra horizontalmente o pulsa Supr',
  'lab8.p5Hint': '1:1 Pointer Events',
  'lab8.p5Reset': 'Restaurar tarjeta',
  'lab8.p6Title': 'Sacudida de Error y Copia Táctil',
  'lab8.p6InputLabel': 'Validación de campo (sin movimiento en reduced-motion)',
  'lab8.p6ShakeBtn': 'Probar sacudida',
  'lab8.p6CopyBtn': 'Copiar comando CLI',
  'lab8.explorerTitle': 'Índice Offline de Animation Handbook (208 técnicas · MIT)',
  'lab8.explorerSub':
    'Cada técnica está clasificada contra las reglas Anti-Slop, blur-budget (<= 10) y no-layout-morph-transition de Loupe v1.1.0.',
  'lab8.searchLabel': 'Buscar por nombre, slug o caso de uso',
  'lab8.searchPlaceholder': 'Ej: flip, swipe, scroll, modal, skeleton...',
  'lab8.categoryLabel': 'Categoría (7 grupos)',
  'lab8.catAll': 'Todas las categorías (208)',
  'lab8.tierAria': 'Filtrar por clasificación Loupe',
  'lab8.sourceLink': 'Repositorio MIT Animation Handbook ↗'
};

export const NEWS_ES = {
  'meta.title': 'Novedades · Historial de versiones · Loupe v1.1.0',
  'meta.description':
    'Historial de versiones de Loupe v1.1.0 (Industrial Ice-Glass & Liquid Lens Motion) y genealogía histórica de WebAtelier (v2.3.0 a v3.1.0).',

  'news.kicker': 'Registro de cambios',
  'news.title': 'Novedades',
  'news.lead': 'Lanzamiento de Loupe v1.1.0 y genealogía histórica de entregas previas, con la versión más reciente primero.',
  'news.genealogy': 'Genealogía · WebAtelier',

  'news.v110.date': '29 de diciembre de 2026',
  'news.v110.title': 'Loupe v1.1.0 — Industrial Ice-Glass & Liquid Lens Motion',
  'news.v110.b1':
    '<strong>Paleta Industrial Ice-Glass (Óptica Glacial y Cámara Oscura):</strong> renueva <code>styles/loupe-tokens.css</code>, <code>configs/theme.json</code> y <code>themes/loupe-optical-{light,dark}.json</code> hacia una estética fría de aluminio y cristal glacial sin tintes cálidos ni durazno, manteniendo paridad triple en <code>npm run audit:tokens</code> y contraste WCAG 2.2 AA/AAA verificado con composición alpha.',
  'news.v110.b2':
    '<strong>Especificación y motor Liquid Lens Motion (<code>references/liquid-lens-motion.md</code> y <code>scripts/liquid-lens.js</code>):</strong> incorpora un módulo ES cero-dependencias a 60 fps en el hilo compositor (solo <code>transform</code>, <code>clip-path</code> y <code>opacity</code>) con física de resorte real, compresión acotada (<em>squash &amp; stretch</em>), arrastre táctil/puntero, navegación por teclado, menú morphing con retorno exacto de foco, píldora dinámica anclada (<code>CLS = 0</code>) y degradación instantánea bajo <code>prefers-reduced-motion: reduce</code>.',
  'news.v110.b3':
    '<strong>Banco 3D <em>UI Material Bench</em> y Laboratorio Liquid Lens:</strong> evoluciona la escena WebGL hacia un banco físico de materiales industriales y suma el laboratorio insignia <code>showcase.html#lab-liquid-lens</code> con escenario de refracción real, dock cápsula arrastrable, menú contextual morphing, píldora de estado y calibrador físico de parámetros (<code>stiffness</code>, <code>damping</code>, <code>IOR</code>).',
  'news.v110.b4':
    '<strong>Nuevos auditores deterministas de rendimiento GPU:</strong> añade <code>blur-budget</code> (límite duro de <code>&lt;= 10</code> superficies <code>backdrop-filter: blur()</code> activas por vista) y <code>no-layout-morph-transition</code> (prohibición de animar <code>width</code> o <code>height</code> en menús, lentes, popovers y píldoras) en <code>scripts/loupe-auditor.js</code>, hooks y suite unitaria.',

  'news.v100.date': '29 de diciembre de 2026',
  'news.v100.title': 'Loupe v1.0.0 — Precision Optical Instrument',
  'news.v100.b1':
    '<strong>Evolución de identidad y genealogía transparente (<code>WebAtelier → Loupe</code>):</strong> lanzamiento oficial de <strong>Loupe v1.0.0</strong> (paquete npm <code>loupe-design</code>) con comandos nativos <code>/loupe</code>, <code>/loupe-audit</code> y <code>/loupe-mem</code>, subagente auditor de solo lectura <code>loupe-auditor</code> y temas adaptativos <code>themes/loupe-optical-{light,dark}.json</code>. Conserva trazabilidad y reconocimiento directo de su genealogía desde <code>WebAtelier v2.6.0–v3.1.0</code> (origen <code>@BenjaminMurga</code>).',
  'news.v100.b2':
    '<strong>Identidad óptica y Modo Lupa en vivo:</strong> incorpora el nuevo <code>favicon.svg</code> geométrico adaptativo claro/oscuro, isotipo SVG vectorial compartido en cabecera y el inspector interactivo <strong>Modo Lupa</strong> (<code>scripts/loupe-overlay.js</code>, activable con botón o tecla <code>L</code>, cierre con <code>Esc</code>, <code>CLS = 0</code>) para verificar radios concéntricos, objetivos táctiles <code>&lt; 44×44px</code> y carriles Gestalt directamente en pantalla.',
  'news.v100.b3':
    '<strong>Verificación matemática ampliada y auditoría incremental:</strong> añade la regla determinista <code>audit-concentric</code> (tolerancia estricta <code>±2px</code>), compuerta de paridad triple <code>npm run audit:tokens</code> entre <code>styles/loupe-tokens.css</code>, <code>configs/theme.json</code> y <code>themes/loupe-optical-*.json</code>, modo incremental por diff de git <code>npm run audit:files -- --changed</code> y paridad completa de marcadores <code>loupe-ignore</code>.',
  'news.v100.b4':
    '<strong>Precisión óptica, transiciones nativas y migración limpia:</strong> habilita <code>@view-transition</code> progresivo entre páginas, <em>Optical Padding Compensation</em>, <em>Calibrated Physical Easing</em> (<code>--ease-loupe-out</code>, <code>--ease-loupe-spring</code>, <code>--ease-loupe-press</code>), arquitectura desacoplada en <code>styles/loupe-chrome.css</code> e instalador con limpieza opcional <code>--clean-legacy</code>.',

  'news.v310.date': '28 de diciembre de 2026',
  'news.v310.title': 'WebAtelier v3.1.0 — Craft Revamp: Single-DOM Chrome, Zero-Slop y Auditores Endurecidos',
  'news.v310.b1':
    '<strong>Cabecera unificada de un único <code>&lt;nav&gt;</code>:</strong> eliminó el menú móvil duplicado en las tres páginas, bajó el punto de ruptura a <code>880px</code>, añadió <code>inert</code> junto a trampa de foco accesible y persistió tema y tamaño de lectura en <code>localStorage</code>.',
  'news.v310.b2':
    '<strong>Pase sustractivo y presupuesto de vidrio:</strong> redujo <code>index.html</code> de 13 a 7 secciones con 2 pestañas WAI-ARIA, acotó <code>backdrop-filter</code> a <code>&lt;= 10</code> superficies flotantes por vista, eliminó estilos inline y reforzó radios concéntricos.',
  'news.v310.b3':
    '<strong>Cero controles inertes y Three.js eficiente:</strong> los 4 botones de centrado óptico en <code>showcase.html</code> expusieron su compensación en vivo; el escenario 3D pausó <code>requestAnimationFrame</code> fuera de pantalla o con <code>prefers-reduced-motion</code> y liberó VRAM en <code>pagehide</code>.',
  'news.v310.b4':
    '<strong>Auditores, WCAG y SEO endurecidos:</strong> incorporó <code>single-dom-nav</code>, <code>no-inline-literal-color</code> y <code>valid-label-for</code>, contraste AA verificado en estados copiados y velos medios, herramienta nativa <code>view_file</code> en el subagente y <code>sitemap.xml</code>.',

  'news.v300.date': '28 de diciembre de 2026',
  'news.v300.title': 'WebAtelier v3.0.0 — Unslop Edition: Artesanía de Producto y Disciplina Sustractiva',
  'news.v300.b1':
    '<strong>Catálogo Anti-Slop (<code>references/anti-ai-design.md</code>):</strong> consolidó 10 reglas de artesanía de producto (sin bordes laterales de color, texto llano, cero modales anidados, etiquetas solo en excepciones, <code>CLS = 0</code>, fila pulsable completa y un único esqueleto exacto).',
  'news.v300.b2':
    '<strong>6 reglas deterministas en CLI, hooks y CI:</strong> <code>no-colored-left-border</code>, <code>no-layout-shift-media</code>, <code>no-nested-modals</code>, <code>badge-exception-only</code>, <code>full-row-clickable</code> y <code>plain-ui-copy</code> con pruebas unitarias en <code>npm test</code>.',
  'news.v300.b3':
    '<strong>Aplicación directa en el showcase:</strong> dimensiones explícitas en imágenes, eliminación de etiquetas decorativas y demostración interactiva comparativa.',
  'news.v300.b4':
    '<strong>Skills y subagente sincronizados:</strong> cobertura coordinada de reglas automáticas y revisiones semánticas.',

  'news.v290.date': '28 de diciembre de 2026',
  'news.v290.title': 'WebAtelier v2.9.0 — Spatial Studio Glass y Micro-Telemetría',
  'news.v290.b1':
    '<strong>Módulo <code>references/spatial-studio-glass.md</code>:</strong> disolución atmosférica con velo de contraste AA, micro-telemetría CSS/SVG nativa (arco, barra espectral y progreso fino), barras cápsula flotantes y mini-mapas neutros concéntricos.',
  'news.v290.b2':
    '<strong>Studio Floor 3D y HUD de vidrio (<code>references/motion-3d.md</code>):</strong> piso escénico transparente (<code>alpha: true</code>), sombra física con <code>THREE.ShadowMaterial</code> y dos indicadores de vidrio sincronizados con cada material.',
  'news.v290.b3':
    '<strong>Sexto arquetipo estético:</strong> incorporó <em>Spatial Studio Glass</em> en <code>references/design-brainstorming.md</code> para paneles de control, IoT y configuradores 3D.',
  'news.v290.b4':
    '<strong>Laboratorio 6 en <code>showcase.html#lab-telemetry</code>:</strong> controles reales de velo AA, trayectoria SVG, índice espectral y arquetipos de barra flotante.',

  'news.v280.date': '26 de diciembre de 2026',
  'news.v280.title': 'WebAtelier v2.8.0 — Antigravity Native y Automatización de Calidad',
  'news.v280.b1':
    '<strong>Plugin nativo de Google Antigravity:</strong> manifiesto <code>.antigravity-plugin/plugin.json</code>, autodescubrimiento <code>.agents/</code>, reglas <code>rules/AGENTS.md</code> y 3 skills modulares (<code>&lt; 24 KB</code>) con paridad para Claude Code, Cursor, Codex y Pi.',
  'news.v280.b2':
    '<strong>Hooks y subagente auditor:</strong> <code>hooks.json</code> (<code>SessionStart</code>, <code>PostToolUse</code> y <code>Stop</code> anti-bucle) junto al subagente auditor independiente de solo lectura.',
  'news.v280.b3':
    '<strong>Temas Optical Craft y auditores CLI:</strong> temas claro/oscuro WCAG 2.2 AA en <code>themes/</code>, <code>npm run audit:files</code>, <code>npm run audit:wcag</code>, <code>npm run validate:antigravity</code> e instalador cero-dependencias.',
  'news.v280.b4':
    '<strong>CSS Modern Baseline y memoria viva:</strong> Popover API, <code>&lt;dialog&gt;</code>, Anchor Positioning, <code>oklch()</code> y trazabilidad real en <code>AGENTS.md</code>, <code>HANDOFF.md</code> y <code>docs/memory/</code>.',

  'news.v270.date': '26 de diciembre de 2026',
  'news.v270.title': 'WebAtelier v2.7.0 — Optical Craft y Vidrio Luminoso',
  'news.v270.b1':
    'Nuevo módulo <code>references/optical-craft-and-lighting.md</code>: luz única arriba-izquierda (convexo vs. cóncavo), vidrio físico de 4 capas, carriles Gestalt, radios concéntricos estrictos y centrado óptico.',
  'news.v270.b2': 'Quinto arquetipo estético oficial en <code>references/design-brainstorming.md</code>: <em>Luminous Atmospheric Glass</em>.',
  'news.v270.b3': 'Auditor DOM ampliado con detección determinista de halos neón imposibles y enlaces muertos <code>href="#"</code>.',
  'news.v270.b4': 'Rediseño del showcase con lienzo alabastro, ancla interactiva obsidiana y objetivos táctiles <code>&gt;= 44px</code>.',

  'news.v260.date': '7 de noviembre de 2026',
  'news.v260.title': 'WebAtelier v2.6.0 — Captura de datos, memoria del proyecto y reporte final',
  'news.v260.b1':
    'Nuevo módulo de captura de datos: formato numérico en vivo (<code>2000</code> → <code>2.000</code>), restricción a solo números en cuatro capas y textos de ejemplo no destructivos.',
  'news.v260.b2':
    'Memoria persistente del proyecto (<code>AGENTS.md</code>, <code>HANDOFF.md</code>, <code>DESIGN-SPEC.md</code> y <code>docs/memory/</code>) y reporte final en lenguaje simple.',
  'news.v260.b3':
    'Detección de controles inertes y deriva visual entre páginas, sello AgentShield A+ y capturas automatizadas con Playwright.',

  'news.v250.date': '23 de octubre de 2026',
  'news.v250.title': 'WebAtelier v2.5.0 — Mentalidad de ingeniería y pureza de interfaz',
  'news.v250.b1':
    'Mentalidad de ingeniería: principios fundamentales, corrección de raíz, trazabilidad en <code>HANDOFF.md</code> y presupuesto de rendimiento.',
  'news.v250.b2': 'Estándares de pureza UI/UX: divulgación progresiva, contención y cero etiquetas secundarias.',

  'news.v240.date': '23 de octubre de 2026',
  'news.v240.title': 'WebAtelier v2.4.0 — Confianza auditable, instalación y pruebas',
  'news.v240.b1': 'Sección de confianza y auditabilidad: cero cajas negras.',
  'news.v240.b2': 'Guía de instalación para Claude Code y comando <code>npm run update</code>.',
  'news.v240.b3': 'Área interactiva de pruebas de capacidades y recetario de instrucciones.',

  'news.v230.date': '21 de octubre de 2026',
  'news.v230.title': 'WebAtelier v2.3.0 — Diseño móvil nativo y pulido de interfaz',
  'news.v230.b1': 'Diseño móvil nativo: <code>100dvh</code>, áreas seguras y eliminación del destello táctil.',
  'news.v230.b2': 'Pulido de interfaz: sombras ambientales por capas y botón cápsula con icono anidado.',
  'news.v230.b3': 'View Transitions API y diseño adaptable universal.',

  'news.legacy.title': 'Genealogía fundacional',
  'news.legacy.lead': 'Entregas previas a la v2.3.0 del ciclo histórico WebAtelier (origen @BenjaminMurga).',
  'news.legacy.b1': 'Módulo de concepción creativa con desafío anti-cliché y aprobación obligatoria antes de programar.',
  'news.legacy.b2': 'Configurador 3D de materiales en tiempo real y comparativa visual.',
  'news.legacy.b3': 'Centrado óptico en pantallas ultra anchas.'
};
