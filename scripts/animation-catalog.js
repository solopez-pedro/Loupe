/**
 * Loupe v1.1.0 — Curated Offline Animation Handbook Catalog (208 Techniques, Zero Dependencies)
 *
 * Isomorphic ESM module (Browser + Node CLI) indexing all 208 web animation techniques from
 * Matin Monshizadeh's Animation Handbook (MIT License: https://github.com/matinmonshizadeh/animation-handbook),
 * curated and classified against Loupe's Industrial Ice-Glass, Optical Craft, Anti-Slop,
 * blur-budget (<= 10), no-layout-morph-transition, CLS = 0, and WCAG 2.2 AA/2.3.1 guardrails.
 *
 * CLI Usage:
 *   node scripts/animation-catalog.js --stats
 *   node scripts/animation-catalog.js --tier approved --category 04-micro-interactions
 *   node scripts/animation-catalog.js --search flip --json
 *   node scripts/animation-catalog.js --slug button-press-scale --prompt
 */

export const HANDBOOK_ATTRIBUTION = Object.freeze({
  name: "Animation Handbook",
  author: "Matin Monshizadeh",
  license: "MIT",
  repository: "https://github.com/matinmonshizadeh/animation-handbook",
  demoBaseUrl: "https://matinmonshizadeh.github.io/animation-handbook/animations",
  repoBaseUrl: "https://github.com/matinmonshizadeh/animation-handbook/blob/main/animations",
  totalTechniques: 208
});

export const HANDBOOK_CATEGORIES = Object.freeze([
  Object.freeze({ id: "01-scroll-based", en: "Scroll-Based", es: "Basadas en scroll", count: 34 }),
  Object.freeze({ id: "02-entrance-and-exit", en: "Entrance & Exit", es: "Entrada y salida", count: 15 }),
  Object.freeze({ id: "03-page-transitions", en: "Page Transitions", es: "Transiciones de página", count: 18 }),
  Object.freeze({ id: "04-micro-interactions", en: "Micro-Interactions", es: "Microinteracciones", count: 59 }),
  Object.freeze({ id: "05-text-typography", en: "Text & Typography", es: "Texto y tipografía", count: 20 }),
  Object.freeze({ id: "06-3d-advanced", en: "3D & Advanced", es: "3D y avanzado", count: 33 }),
  Object.freeze({ id: "07-ambient-background", en: "Ambient & Background", es: "Ambiente y fondo", count: 29 })
]);

export const HANDBOOK_TIERS = Object.freeze({
  approved: Object.freeze({
    id: "approved",
    en: "Loupe Approved",
    es: "Aprobada por Loupe",
    summaryEn: "Compositor-only, zero-slop, ready to adopt with Loupe tokens and prefers-reduced-motion.",
    summaryEs: "Solo compositor, cero slop, lista para usar con tokens Loupe y prefers-reduced-motion."
  }),
  calibrate: Object.freeze({
    id: "calibrate",
    en: "Calibrate First",
    es: "Calibrar antes",
    summaryEn: "Permitted only after applying Loupe calibration constraints (tokens, blur/VRAM budget, reduced motion).",
    summaryEs: "Permitida solo tras aplicar calibración Loupe (tokens, presupuesto blur/VRAM, movimiento reducido)."
  }),
  blocked: Object.freeze({
    id: "blocked",
    en: "Anti-Slop Blocked",
    es: "Bloqueada (Anti-Slop)",
    summaryEn: "Rejected by Loupe Anti-Slop, Optical Craft, or WCAG 2.2/2.3.1 rules. Use the suggested alternative.",
    summaryEs: "Rechazada por reglas Anti-Slop, Optical Craft o WCAG 2.2/2.3.1 de Loupe. Usa la alternativa recomendada."
  })
});

export const RULE_NOTES = Object.freeze({
  "loupe-native:built-in-primitive": Object.freeze({
    en: "Implemented directly as a zero-dependency Loupe ESM primitive (compositor-only, AA & reduced-motion verified).",
    es: "Implementada directamente como primitiva ESM nativa de Loupe sin dependencias (solo compositor, AA y reduced-motion)."
  }),
  "loupe-native:compositor-only": Object.freeze({
    en: "Animate only transform, opacity, clip-path, or SVG stroke-dashoffset using --spring-snappy / --spring-fluid and prefers-reduced-motion.",
    es: "Anima solo transform, opacity, clip-path o stroke-dashoffset con --spring-snappy / --spring-fluid y prefers-reduced-motion."
  }),
  "loupe-native:compositor-clip-or-flip": Object.freeze({
    en: "Use FLIP transform + clip-path (never animate width or height) and restore focus strictly to the trigger on close.",
    es: "Usa FLIP transform + clip-path (nunca animes width o height) y devuelve el foco al disparador al cerrar."
  }),
  "loupe-native:single-skeleton-cls-zero": Object.freeze({
    en: "Render one exact-geometry skeleton reserving final dimensions (CLS = 0) and stop shimmer under prefers-reduced-motion.",
    es: "Renderiza un único esqueleto de geometría exacta (CLS = 0) y detén el brillo bajo prefers-reduced-motion."
  }),
  "loupe-native:vram-dispose-and-reduced-motion": Object.freeze({
    en: "Pause off-screen with IntersectionObserver, render a static frame on reduced motion, and dispose() GPU buffers on pagehide.",
    es: "Pausa fuera de pantalla con IntersectionObserver, congela en movimiento reducido y libera VRAM con dispose() en pagehide."
  }),
  "calibrate:blur-budget-and-reduced-transparency": Object.freeze({
    en: "Keep active backdrop-filter: blur() surfaces <= 10 per view, provide prefers-reduced-transparency solid fallback, and verify AA contrast.",
    es: "Mantén <= 10 superficies backdrop-filter: blur() activas por vista, respaldo sólido reduced-transparency y contraste AA."
  }),
  "calibrate:no-layout-morph-transition": Object.freeze({
    en: "Rewrite any width/height animation to FLIP transform, clip-path, or CSS grid-template-rows to satisfy no-layout-morph-transition.",
    es: "Reescribe cualquier animación de width/height a FLIP transform o clip-path para cumplir no-layout-morph-transition."
  }),
  "calibrate:hover-capability-and-touch-fallback": Object.freeze({
    en: "Wrap hover effects in @media (hover: hover), keep >= 44x44px touch targets, and provide full keyboard equivalence.",
    es: "Envuelve efectos hover en @media (hover: hover), garantiza objetivos táctiles >= 44x44px y equivalencia por teclado."
  }),
  "calibrate:cool-ice-tokens-and-wcag-scrim": Object.freeze({
    en: "Replace warm/neon hues with Industrial Ice-Glass tokens, keep an AA contrast scrim behind text (>= 4.5:1), and disable loops on reduced motion.",
    es: "Reemplaza tonos cálidos/neón por tokens Industrial Ice-Glass, añade velo AA detrás del texto (>= 4.5:1) y detén bucles en movimiento reducido."
  }),
  "calibrate:compositor-only-and-reduced-motion": Object.freeze({
    en: "Bind scroll motion strictly to transform/opacity/clip-path with CLS = 0 and instant static fallback under prefers-reduced-motion.",
    es: "Vincula el scroll solo a transform/opacity/clip-path con CLS = 0 y estado estático inmediato bajo prefers-reduced-motion."
  }),
  "calibrate:webgl-vram-dispose-and-offscreen-pause": Object.freeze({
    en: "Cap devicePixelRatio <= 2, pause off-screen with IntersectionObserver, dispose() GPU resources on pagehide, and freeze under reduced motion.",
    es: "Limita devicePixelRatio <= 2, pausa fuera de vista con IntersectionObserver, libera VRAM en pagehide y congela en movimiento reducido."
  }),
  "calibrate:sr-only-text-and-reduced-motion": Object.freeze({
    en: "Keep full readable text accessible to screen readers (aria-label / sr-only), avoid layout jitter, and disable motion under prefers-reduced-motion.",
    es: "Conserva texto legible completo para lectores de pantalla (aria-label / sr-only), evita saltos de layout y desactiva en reduced-motion."
  }),
  "calibrate:compositor-only-fast-settle": Object.freeze({
    en: "Keep transitions <= 320ms using --spring-fluid, never block navigation input, and skip travel under prefers-reduced-motion.",
    es: "Mantén transiciones <= 320ms con --spring-fluid, sin bloquear la navegación y con cambio inmediato bajo prefers-reduced-motion."
  }),
  "calibrate:offscreen-pause-and-low-contrast-veil": Object.freeze({
    en: "Keep ambient motion subtle and decorative (aria-hidden), pause off-screen, and freeze completely under prefers-reduced-motion.",
    es: "Mantén el movimiento ambiental sutil y decorativo (aria-hidden), pausa fuera de pantalla y congela en prefers-reduced-motion."
  }),
  "calibrate:loupe-tokens-and-reduced-motion": Object.freeze({
    en: "Map curves and colors to Loupe CSS tokens (--spring-snappy, --accent), reserve layout space (CLS = 0), and respect prefers-reduced-motion.",
    es: "Mapea curvas y colores a tokens CSS de Loupe (--spring-snappy, --accent), reserva el espacio (CLS = 0) y respeta prefers-reduced-motion."
  }),
  "anti-slop:cartoonish-bounce": Object.freeze({
    en: "Rejected: cartoonish overshoot bounce conflicts with calibrated physical easing (--spring-snappy).",
    es: "Rechazada: el rebote exagerado contradice el easing físico calibrado (--spring-snappy)."
  }),
  "anti-slop:destructive-gimmick": Object.freeze({
    en: "Rejected: gratuitous shattering/explosion adds visual noise and degrades comprehension.",
    es: "Rechazada: efectos destructivos gratuitos añaden ruido visual y degradan la comprensión."
  }),
  "wcag-2.3.1:photosensitive-flash": Object.freeze({
    en: "Rejected: sudden bright flash violates WCAG 2.3.1 photosensitive safety and optical calm.",
    es: "Rechazada: destellos bruscos comprometen WCAG 2.3.1 (seguridad fotosensible) y la calma óptica."
  }),
  "anti-slop:cartoonish-overshoot": Object.freeze({
    en: "Rejected: exaggerated elastic page overshoot causes disorientation and fails calibrated easing.",
    es: "Rechazada: el sobreimpulso elástico en páginas desorienta y viola el easing calibrado."
  }),
  "anti-slop:cursor-gimmick": Object.freeze({
    en: "Rejected: cursor-chasing trails and custom pointer followers are explicit Anti-Slop gimmicks.",
    es: "Rechazada: rastros y seguidores de cursor son artificios explícitamente prohibidos por Anti-Slop."
  }),
  "anti-slop:badge-exception-only": Object.freeze({
    en: "Rejected: continuously pulsing badges violate Anti-Slop #6 (badges are for exceptions, never persistent noise).",
    es: "Rechazada: insignias con pulso continuo violan Anti-Slop #6 (las insignias son solo para excepciones)."
  }),
  "critical-reject:impossible-neon-glow": Object.freeze({
    en: "CRITICAL_REJECT: violates the Single Top-Left Light Source Law (no impossible diffuse neon halos).",
    es: "CRITICAL_REJECT: viola la Ley de Fuente de Luz Única (prohibidos los halos neón imposibles)."
  }),
  "critical-reject:neon-cursor-glow": Object.freeze({
    en: "CRITICAL_REJECT: combines impossible neon border glow with pointer-chasing Anti-Slop gimmicks.",
    es: "CRITICAL_REJECT: combina halo neón imposible con seguimiento de puntero Anti-Slop."
  }),
  "anti-slop:blocking-preloader": Object.freeze({
    en: "Rejected: artificial 0-100% splash screens harm LCP and violate Anti-Slop #10 (use one exact skeleton).",
    es: "Rechazada: precargadores artificiales 0-100% dañan LCP y violan Anti-Slop #10 (usa un solo esqueleto)."
  }),
  "anti-slop:gratuitous-celebration": Object.freeze({
    en: "Rejected by default in calm product interfaces; use crisp checkmark confirmation unless explicitly requested.",
    es: "Rechazada por defecto en interfaces tranquilas; usa confirmación limpia con check salvo solicitud explícita."
  }),
  "critical-reject:heading-gradient-text": Object.freeze({
    en: "CRITICAL_REJECT: background-clip: text gradients on H1-H6 are strictly banned by Loupe.",
    es: "CRITICAL_REJECT: degradados background-clip: text en titulares H1-H6 están estrictamente prohibidos."
  }),
  "wcag-aa:legibility-distortion": Object.freeze({
    en: "Rejected: chromatic text tearing degrades reading speed and WCAG 2.2 AA contrast clarity.",
    es: "Rechazada: la distorsión cromática del texto degrada la lectura y la claridad WCAG 2.2 AA."
  }),
  "wcag-aa:rgb-fringe-legibility": Object.freeze({
    en: "Rejected: splitting text into RGB fringes breaks optical clarity and AA legibility.",
    es: "Rechazada: dividir texto en franjas RGB rompe la claridad óptica y la legibilidad AA."
  }),
  "anti-slop:cursor-chasing-blob": Object.freeze({
    en: "Rejected: floating neon blobs chasing the pointer are a classic AI-slop fingerprint.",
    es: "Rechazada: manchas flotantes que persiguen el puntero son una huella clásica de AI-slop."
  }),
  "wcag-aa:legibility-overlay": Object.freeze({
    en: "Rejected: persistent CRT scanline overlays lower effective contrast over UI copy.",
    es: "Rechazada: líneas CRT permanentes reducen el contraste efectivo sobre el texto de la UI."
  }),
  "anti-slop:retro-neon-cliche": Object.freeze({
    en: "Rejected: retro neon synthwave grids violate Industrial Ice-Glass and Anti-Slop restraint.",
    es: "Rechazada: grillas neón retro violan la sobriedad de Industrial Ice-Glass y Anti-Slop."
  }),
  "anti-slop:neon-text-cliche": Object.freeze({
    en: "Rejected: glowing matrix code rain is an overused cliché that conflicts with Optical Craft.",
    es: "Rechazada: lluvia de código neón es un cliché que contradice Optical Craft."
  }),
  "anti-slop:gratuitous-particles": Object.freeze({
    en: "Rejected: gratuitous celebratory particle bursts waste GPU cycles and add visual noise.",
    es: "Rechazada: explosiones gratuitas de partículas desperdician GPU y añaden ruido visual."
  }),
  "anti-slop:gratuitous-ambient-loop": Object.freeze({
    en: "Rejected: high-energy flickering flame loops distract from content and violate optical calm.",
    es: "Rechazada: bucles parpadeantes de fuego distraen del contenido y rompen la calma óptica."
  })
});

const RAW_ENTRIES = [
  {"id":1,"cat":"01-scroll-based","slug":"parallax-depth-of-field","name":"Parallax Depth-of-Field","summary":"Layers move at their own speed as the focus shifts.","bestFor":"cinematic intros","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":2,"cat":"01-scroll-based","slug":"parallax-scrolling","name":"Parallax Scrolling","summary":"Far layers move slower than near ones as you scroll.","bestFor":"hero scenes","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":3,"cat":"01-scroll-based","slug":"reverse-scrolling-columns","name":"Reverse-Scrolling Columns","summary":"Side columns run the opposite way to the middle one.","bestFor":"portfolios","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":4,"cat":"01-scroll-based","slug":"cover-card-to-fixed-header","name":"Cover Card to Fixed Header","summary":"A tall cover shrinks into a slim header as you scroll.","bestFor":"articles","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":5,"cat":"01-scroll-based","slug":"fly-in-fly-out-contact-list","name":"Fly-in Fly-out Contact List","summary":"Rows fade and slide as they near the top or bottom edge.","bestFor":"long lists","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":6,"cat":"01-scroll-based","slug":"stacking-cards","name":"Stacking Cards","summary":"Cards stick at the top and pile into a deck.","bestFor":"step-by-step stories","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":7,"cat":"01-scroll-based","slug":"scroll-trigger","name":"Scroll-Triggered Animation","summary":"Animations start, follow and pin at set scroll points.","bestFor":"landing pages","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":8,"cat":"01-scroll-based","slug":"scrub-animation","name":"Scrub Animation","summary":"Scroll plays it forward and back, like dragging a video.","bestFor":"product tours","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":9,"cat":"01-scroll-based","slug":"pin-animation","name":"Pin Animation","summary":"One part stays put while its text changes on scroll.","bestFor":"feature lists","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":10,"cat":"01-scroll-based","slug":"snap-scrolling","name":"Snap Scrolling","summary":"The box settles on one whole section at a time.","bestFor":"slides and galleries","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":11,"cat":"01-scroll-based","slug":"scrollytelling","name":"Scrollytelling","summary":"A picture beside the story changes as you read down.","bestFor":"data stories","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":12,"cat":"01-scroll-based","slug":"reveal-on-scroll","name":"Reveal on Scroll","summary":"Cards appear as they cross a line in the box.","bestFor":"long landing pages","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#observeScrollReveal"},
  {"id":13,"cat":"01-scroll-based","slug":"stagger-reveal","name":"Stagger Reveal","summary":"Items in a group appear one after another as it scrolls in.","bestFor":"card grids","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#observeScrollReveal"},
  {"id":14,"cat":"01-scroll-based","slug":"horizontal-scroll","name":"Horizontal Scroll","summary":"Scroll down and a row of panels slides sideways.","bestFor":"portfolios","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":15,"cat":"01-scroll-based","slug":"sticky-section","name":"Sticky Section","summary":"A section holds still while its content changes.","bestFor":"feature tours","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":16,"cat":"01-scroll-based","slug":"counter-animation","name":"Counter Animation","summary":"Numbers count up when they scroll into view.","bestFor":"stats","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#animateCounter"},
  {"id":17,"cat":"01-scroll-based","slug":"progress-bar","name":"Progress Bar","summary":"A bar fills as you read down the page.","bestFor":"long articles","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":18,"cat":"01-scroll-based","slug":"section-wipe","name":"Section Wipe","summary":"Each section slides up over the one before.","bestFor":"full-screen stories","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":19,"cat":"01-scroll-based","slug":"zoom-into-image","name":"Zoom Into Image","summary":"A small window opens up to fill the box as you scroll.","bestFor":"hero images","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":20,"cat":"01-scroll-based","slug":"scroll-image-sequence","name":"Scroll Image Sequence","summary":"Scrolling plays a series of pictures like a flip-book.","bestFor":"products","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":21,"cat":"01-scroll-based","slug":"smooth-scroll","name":"Smooth (Inertia) Scroll","summary":"Scrolling glides to a stop instead of jumping.","bestFor":"portfolio sites","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":22,"cat":"01-scroll-based","slug":"text-fill-on-scroll","name":"Text Fill on Scroll","summary":"Words light up one by one as you scroll.","bestFor":"key statements","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":23,"cat":"01-scroll-based","slug":"scroll-velocity-skew","name":"Scroll Velocity Skew","summary":"Rows lean when you scroll fast and straighten when you stop.","bestFor":"galleries","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":24,"cat":"01-scroll-based","slug":"svg-line-draw","name":"SVG Line Draw on Scroll","summary":"A line draws itself along a route as you scroll.","bestFor":"timelines","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":25,"cat":"01-scroll-based","slug":"scrollspy-nav","name":"Scrollspy Navigation","summary":"A menu highlights the section you are reading.","bestFor":"long docs","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":26,"cat":"01-scroll-based","slug":"scroll-background-color","name":"Scroll-Driven Background Color","summary":"The background color changes as you scroll through sections.","bestFor":"stories","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":27,"cat":"01-scroll-based","slug":"hide-on-scroll-header","name":"Hide-on-Scroll Header","summary":"Scrolling down hides the top bar; scrolling up shows it.","bestFor":"mobile pages","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":28,"cat":"01-scroll-based","slug":"stretchy-header","name":"Stretchy Header","summary":"Pull the page down and the top picture stretches like rubber.","bestFor":"profile pages","tier":"calibrate","rule":"calibrate:no-layout-morph-transition"},
  {"id":29,"cat":"01-scroll-based","slug":"solid-header","name":"Solid Header","summary":"A see-through menu bar turns solid as you scroll down.","bestFor":"hero pages","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":30,"cat":"01-scroll-based","slug":"scroll-tilt","name":"Scroll Tilt","summary":"A flat picture stands up to face you as you scroll to it.","bestFor":"app pages","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":31,"cat":"01-scroll-based","slug":"zoom-through-letter","name":"Zoom Through a Letter","summary":"You fly through the hole in a letter into the next picture.","bestFor":"page intros","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":32,"cat":"01-scroll-based","slug":"swirl-to-clear","name":"Swirl to Clear","summary":"A swirled picture turns clear as you scroll.","bestFor":"photo stories","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":33,"cat":"01-scroll-based","slug":"motion-path","name":"Motion Path","summary":"A small plane flies along a curved line as you scroll.","bestFor":"travel pages","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":34,"cat":"01-scroll-based","slug":"infinite-scroll","name":"Infinite Scroll","summary":"New cards keep coming as you near the end of the list.","bestFor":"feeds","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":35,"cat":"02-entrance-and-exit","slug":"fade-in-out","name":"Fade In / Fade Out","summary":"Fades in to appear and fades out to leave.","bestFor":"pop-ups and tooltips","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":36,"cat":"02-entrance-and-exit","slug":"slide-in","name":"Slide In","summary":"Travels into place from one edge.","bestFor":"side panels and notifications","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":37,"cat":"02-entrance-and-exit","slug":"slide-up-reveal","name":"Slide Up Reveal","summary":"Text rises into view from behind an invisible edge.","bestFor":"headlines","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#observeScrollReveal"},
  {"id":38,"cat":"02-entrance-and-exit","slug":"scale-in","name":"Scale In / Zoom In","summary":"Grows from smaller to full size.","bestFor":"pop-ups and menus","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":39,"cat":"02-entrance-and-exit","slug":"clip-path-reveal","name":"Clip-Path Reveal","summary":"A growing shape uncovers it while it stays still.","bestFor":"images and banners","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":40,"cat":"02-entrance-and-exit","slug":"curtain-reveal","name":"Curtain Reveal","summary":"A colored panel covers it, then slides away.","bestFor":"intros and logos","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":41,"cat":"02-entrance-and-exit","slug":"split-text-reveal","name":"Split Text Reveal","summary":"Text breaks into pieces that appear one after another.","bestFor":"headlines","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":42,"cat":"02-entrance-and-exit","slug":"letter-by-letter-stagger","name":"Letter-by-Letter Stagger","summary":"A phrase appears letter by letter or typewriter-style.","bestFor":"short headlines","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":43,"cat":"02-entrance-and-exit","slug":"word-by-word-reveal","name":"Word-by-Word Reveal","summary":"Words appear one after another at a reading pace.","bestFor":"quotes and intros","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":44,"cat":"02-entrance-and-exit","slug":"blur-in","name":"Blur In","summary":"Comes into focus from a blur, like a camera.","bestFor":"featured cards and photos","tier":"calibrate","rule":"calibrate:blur-budget-and-reduced-transparency"},
  {"id":45,"cat":"02-entrance-and-exit","slug":"flip-in","name":"Flip In","summary":"Swings into view in 3D, like a card turning over.","bestFor":"cards and tiles","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":46,"cat":"02-entrance-and-exit","slug":"bounce-in","name":"Bounce In","summary":"Lands with a springy bounce.","bestFor":"badges and success messages","tier":"blocked","rule":"anti-slop:cartoonish-bounce","alt":"scale-in"},
  {"id":47,"cat":"02-entrance-and-exit","slug":"rotate-in","name":"Rotate In","summary":"Spins into place while it grows.","bestFor":"icons, stars and badges","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":48,"cat":"02-entrance-and-exit","slug":"shatter-effect","name":"Shatter Effect","summary":"Breaks into pieces that fly apart and fade.","bestFor":"galleries and bold exits","tier":"blocked","rule":"anti-slop:destructive-gimmick","alt":"clip-path-reveal"},
  {"id":49,"cat":"02-entrance-and-exit","slug":"ink-spread-reveal","name":"Ink Spread Reveal","summary":"Ink drops spread and merge until the picture shows.","bestFor":"art and intros","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":50,"cat":"03-page-transitions","slug":"view-transitions-api","name":"View Transitions API","summary":"The browser animates the change between two pages for you.","bestFor":"web apps","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":51,"cat":"03-page-transitions","slug":"shared-element-transition","name":"Shared Element Transition","summary":"A picture grows from the list into the next page's header.","bestFor":"galleries","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":52,"cat":"03-page-transitions","slug":"morph-transition","name":"Morph Transition","summary":"The logo changes shape to match each page you visit.","bestFor":"brand marks","tier":"calibrate","rule":"calibrate:compositor-only-fast-settle"},
  {"id":53,"cat":"03-page-transitions","slug":"crossfade","name":"Crossfade Transition","summary":"The old page fades out as the new one fades in.","bestFor":"calm page changes","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":54,"cat":"03-page-transitions","slug":"slide-transition","name":"Slide Transition","summary":"Pages slide across, and going back slides the other way.","bestFor":"step flows","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":55,"cat":"03-page-transitions","slug":"zoom-transition","name":"Zoom Transition","summary":"The pages zoom as they swap, as if moving in depth.","bestFor":"opening details","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":56,"cat":"03-page-transitions","slug":"flash-transition","name":"Flash / Light Leak Transition","summary":"A burst of light hides the moment the page changes.","bestFor":"bold, lively sites","tier":"blocked","rule":"wcag-2.3.1:photosensitive-flash","alt":"crossfade"},
  {"id":57,"cat":"03-page-transitions","slug":"blur-transition","name":"Blur Transition","summary":"The old page blurs away and the new one comes into focus.","bestFor":"photo sites","tier":"calibrate","rule":"calibrate:blur-budget-and-reduced-transparency"},
  {"id":58,"cat":"03-page-transitions","slug":"elastic-transition","name":"Elastic Transition","summary":"The new page slides in, goes too far and springs back.","bestFor":"playful apps","tier":"blocked","rule":"anti-slop:cartoonish-overshoot","alt":"slide-transition"},
  {"id":59,"cat":"03-page-transitions","slug":"portal-zoom","name":"Portal / Tunnel Zoom","summary":"The next page opens out of a circle you click.","bestFor":"big reveals","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":60,"cat":"03-page-transitions","slug":"dissolve","name":"Dissolve Transition","summary":"The page breaks into tiles that give way to the next.","bestFor":"photo galleries","tier":"calibrate","rule":"calibrate:compositor-only-fast-settle"},
  {"id":61,"cat":"03-page-transitions","slug":"flip-technique","name":"FLIP Technique","summary":"Cards glide to their new places when the layout changes.","bestFor":"sorting lists","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#runFlipTransition"},
  {"id":62,"cat":"03-page-transitions","slug":"circle-reveal","name":"Circle Reveal","summary":"Pages grow from any spot you click and shrink back into it.","bestFor":"app navigation","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":63,"cat":"03-page-transitions","slug":"overlay-wipe","name":"Overlay Wipe","summary":"A colored panel sweeps over the page as it changes.","bestFor":"portfolio sites","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":64,"cat":"03-page-transitions","slug":"page-curl","name":"Page Curl","summary":"The page peels back from its corner like paper.","bestFor":"digital magazines","tier":"calibrate","rule":"calibrate:compositor-only-fast-settle"},
  {"id":65,"cat":"03-page-transitions","slug":"cube-transition","name":"Cube Transition","summary":"The pages sit on a cube that turns to show the next.","bestFor":"photo stories","tier":"calibrate","rule":"calibrate:compositor-only-fast-settle"},
  {"id":66,"cat":"03-page-transitions","slug":"pixelate-transition","name":"Pixelate Transition","summary":"The page breaks into big pixels, then sharpens into the next.","bestFor":"galleries","tier":"calibrate","rule":"calibrate:compositor-only-fast-settle"},
  {"id":67,"cat":"03-page-transitions","slug":"split-transition","name":"Split Transition","summary":"The page opens in the middle like a door onto the next one.","bestFor":"bold sites","tier":"calibrate","rule":"calibrate:compositor-only-fast-settle"},
  {"id":68,"cat":"04-micro-interactions","slug":"hover-state","name":"Hover State Animation","summary":"Six ways a card can react when you point at it.","bestFor":"buttons and cards","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":69,"cat":"04-micro-interactions","slug":"click-ripple","name":"Click / Tap Ripple","summary":"A ripple spreads out from the spot you press.","bestFor":"buttons and list items","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":70,"cat":"04-micro-interactions","slug":"focus-ring","name":"Focus Ring Animation","summary":"A ring closes in around the item the Tab key reaches.","bestFor":"forms and menus","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":71,"cat":"04-micro-interactions","slug":"button-press-scale","name":"Button Press Scale","summary":"Shrinks as you press it and springs back as you let go.","bestFor":"main buttons","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#attachTactilePress"},
  {"id":72,"cat":"04-micro-interactions","slug":"magnetic-button","name":"Magnetic Button","summary":"Leans toward the pointer, then springs home.","bestFor":"one main button","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":73,"cat":"04-micro-interactions","slug":"toggle-switch","name":"Toggle / Switch Slide","summary":"The knob slides across as the switch turns on or off.","bestFor":"settings","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":74,"cat":"04-micro-interactions","slug":"heart-burst","name":"Heart / Like Burst","summary":"The heart pops and fills as small hearts burst out.","bestFor":"like buttons","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":75,"cat":"04-micro-interactions","slug":"success-confetti","name":"Success Confetti","summary":"Confetti bursts from the button when a task is done.","bestFor":"big moments","tier":"blocked","rule":"anti-slop:gratuitous-celebration","alt":"checkmark-draw"},
  {"id":76,"cat":"04-micro-interactions","slug":"skeleton-loader","name":"Skeleton Loader","summary":"Gray shapes hold the place of content while it loads.","bestFor":"feeds and cards","tier":"approved","rule":"loupe-native:single-skeleton-cls-zero"},
  {"id":77,"cat":"04-micro-interactions","slug":"shimmer-effect","name":"Shimmer Effect","summary":"A band of light sweeps over gray placeholders.","bestFor":"loading screens","tier":"approved","rule":"loupe-native:single-skeleton-cls-zero"},
  {"id":78,"cat":"04-micro-interactions","slug":"loading-spinner","name":"Loading Spinner","summary":"Six small shapes loop to show that something is loading.","bestFor":"short waits","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":79,"cat":"04-micro-interactions","slug":"progress-animation","name":"Progress Animation","summary":"A bar, a ring and steps fill up to show progress.","bestFor":"uploads","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":80,"cat":"04-micro-interactions","slug":"checkmark-draw","name":"Checkmark Draw","summary":"A tick draws itself in a circle once a task succeeds.","bestFor":"forms","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#attachCopyMorph"},
  {"id":81,"cat":"04-micro-interactions","slug":"form-field-morph","name":"Form Field Morph","summary":"The label moves up out of the way as you type.","bestFor":"sign-up forms","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":82,"cat":"04-micro-interactions","slug":"badge-pulse","name":"Notification Badge Pulse","summary":"A badge on an icon pulses to catch the eye.","bestFor":"unread messages","tier":"blocked","rule":"anti-slop:badge-exception-only","alt":"toast-notification"},
  {"id":83,"cat":"04-micro-interactions","slug":"tooltip-reveal","name":"Tooltip Reveal","summary":"A small label fades in after a short pause.","bestFor":"icon buttons","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":84,"cat":"04-micro-interactions","slug":"drawer-slide","name":"Drawer / Panel Slide","summary":"A side panel slides in over a dimmed page.","bestFor":"mobile menus","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/liquid-lens.js#createMorphingMenu"},
  {"id":85,"cat":"04-micro-interactions","slug":"modal-expand","name":"Modal Expand","summary":"A window grows out of the button you pressed.","bestFor":"detail views","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/liquid-lens.js#createMorphingMenu"},
  {"id":86,"cat":"04-micro-interactions","slug":"accordion","name":"Accordion Open/Close","summary":"Each question opens smoothly to show its answer.","bestFor":"FAQ pages","tier":"approved","rule":"loupe-native:compositor-clip-or-flip"},
  {"id":87,"cat":"04-micro-interactions","slug":"cursor-follower","name":"Cursor Follower","summary":"A dot trails your pointer and flips the colors under it.","bestFor":"portfolios","tier":"blocked","rule":"anti-slop:cursor-gimmick","alt":"hover-state"},
  {"id":88,"cat":"04-micro-interactions","slug":"error-shake","name":"Error Shake","summary":"A field shakes side to side when the input is wrong.","bestFor":"sign-in forms","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#triggerErrorShake"},
  {"id":89,"cat":"04-micro-interactions","slug":"swipe-to-dismiss","name":"Swipe to Dismiss","summary":"A card dragged sideways flies off and the list closes up.","bestFor":"inboxes","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#attachSwipeDismiss"},
  {"id":90,"cat":"04-micro-interactions","slug":"hamburger-menu-toggle","name":"Hamburger Menu Toggle","summary":"Three lines turn into an X as the menu opens.","bestFor":"mobile menus","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":91,"cat":"04-micro-interactions","slug":"theme-toggle-morph","name":"Theme Toggle Morph","summary":"A sun turns into a moon as the colors switch to dark.","bestFor":"theme buttons","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":92,"cat":"04-micro-interactions","slug":"copy-to-clipboard","name":"Copy to Clipboard","summary":"Copy turns into a tick and Copied, then changes back.","bestFor":"codes and links","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#attachCopyMorph"},
  {"id":93,"cat":"04-micro-interactions","slug":"star-rating","name":"Star Rating","summary":"Stars fill up to your pointer and pop when you choose.","bestFor":"reviews","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":94,"cat":"04-micro-interactions","slug":"toast-notification","name":"Toast Notification","summary":"Short messages slide into a corner, then leave on their own.","bestFor":"updates","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/liquid-lens.js#createDynamicPill"},
  {"id":95,"cat":"04-micro-interactions","slug":"segmented-control","name":"Segmented Control","summary":"A highlight slides to the option you pick.","bestFor":"switching views","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/liquid-lens.js#createSlidingLens"},
  {"id":96,"cat":"04-micro-interactions","slug":"pull-to-refresh","name":"Pull to Refresh","summary":"Pulling a list down shows a spinner, then new items.","bestFor":"feeds","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":97,"cat":"04-micro-interactions","slug":"gradient-border","name":"Animated Gradient Border","summary":"A band of colors runs around the edge of a card or button.","bestFor":"featured offers","tier":"blocked","rule":"critical-reject:impossible-neon-glow","alt":"focus-ring"},
  {"id":98,"cat":"04-micro-interactions","slug":"spotlight-hover","name":"Spotlight Hover Glow","summary":"A soft glow follows the pointer and lights card edges.","bestFor":"feature grids","tier":"blocked","rule":"critical-reject:neon-cursor-glow","alt":"hover-state"},
  {"id":99,"cat":"04-micro-interactions","slug":"add-to-cart-fly","name":"Add-to-Cart Fly","summary":"The product flies into the cart, which bumps and counts up.","bestFor":"shops","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":100,"cat":"04-micro-interactions","slug":"drag-to-reorder","name":"Drag to Reorder","summary":"Drag an item and the others slide aside to make room.","bestFor":"to-do lists","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#runFlipTransition"},
  {"id":101,"cat":"04-micro-interactions","slug":"rolling-numbers","name":"Rolling Numbers","summary":"Each digit rolls to its new value, like a mileage counter.","bestFor":"prices","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/loupe-motion.js#animateCounter"},
  {"id":102,"cat":"04-micro-interactions","slug":"typing-indicator","name":"Typing Indicator","summary":"Three dots in a chat bubble move in turn while someone types.","bestFor":"chat apps","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":103,"cat":"04-micro-interactions","slug":"hold-to-confirm","name":"Hold to Confirm","summary":"A button fills up while you hold it and acts only once it is full.","bestFor":"delete buttons","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":104,"cat":"04-micro-interactions","slug":"expanding-search","name":"Expanding Search","summary":"A search icon opens into a field, then closes when done.","bestFor":"toolbars","tier":"calibrate","rule":"calibrate:no-layout-morph-transition"},
  {"id":105,"cat":"04-micro-interactions","slug":"button-loading-states","name":"Button Loading States","summary":"The button becomes a spinner, then a tick or a cross.","bestFor":"Save buttons","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":106,"cat":"04-micro-interactions","slug":"image-trail","name":"Image Trail","summary":"Pictures pop up in a trail behind your pointer, then fade.","bestFor":"portfolios","tier":"blocked","rule":"anti-slop:cursor-gimmick","alt":"hover-image-preview"},
  {"id":107,"cat":"04-micro-interactions","slug":"gooey-menu","name":"Gooey Menu","summary":"Small buttons ooze out of a round button like liquid.","bestFor":"quick actions","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":108,"cat":"04-micro-interactions","slug":"dynamic-island","name":"Dynamic Island","summary":"A black pill grows into a notification, then shrinks back.","bestFor":"live updates","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/liquid-lens.js#createDynamicPill"},
  {"id":109,"cat":"04-micro-interactions","slug":"before-after-slider","name":"Before/After Slider","summary":"Drag a line across two pictures to compare them.","bestFor":"photo edits","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":110,"cat":"04-micro-interactions","slug":"magnifier-lens","name":"Magnifier Lens","summary":"A lens follows your pointer and shows the picture up close.","bestFor":"product photos","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":111,"cat":"04-micro-interactions","slug":"card-deck-swipe","name":"Card Deck Swipe","summary":"Swipe the top card left or right; the next one rises.","bestFor":"quick choices","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":112,"cat":"04-micro-interactions","slug":"hover-image-preview","name":"Hover Image Preview","summary":"Point at a name and its picture pops up by your pointer.","bestFor":"project lists","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":113,"cat":"04-micro-interactions","slug":"x-ray-lens","name":"X-Ray Lens","summary":"A round window follows your pointer and shows what is inside.","bestFor":"products","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":114,"cat":"04-micro-interactions","slug":"spotlight-tour","name":"Spotlight Tour","summary":"The page goes dark and a light shows each button in turn.","bestFor":"new users","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":115,"cat":"04-micro-interactions","slug":"screenshot-scroll","name":"Screenshot Scroll","summary":"Point at a card and the long page inside it scrolls by.","bestFor":"website galleries","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":116,"cat":"04-micro-interactions","slug":"swipe-actions","name":"Swipe Actions","summary":"Swipe a row to the side and its buttons appear.","bestFor":"lists on phones","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":117,"cat":"04-micro-interactions","slug":"direction-aware-hover","name":"Direction-Aware Hover","summary":"The color slides in from the side your pointer came from.","bestFor":"picture grids","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":118,"cat":"04-micro-interactions","slug":"dim-the-others","name":"Dim the Others","summary":"Point at one picture and all the others go darker.","bestFor":"galleries","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":119,"cat":"04-micro-interactions","slug":"counting-loader","name":"Counting Loader","summary":"A big number counts to 100, and then the page opens.","bestFor":"portfolio sites","tier":"blocked","rule":"anti-slop:blocking-preloader","alt":"skeleton-loader"},
  {"id":120,"cat":"04-micro-interactions","slug":"dock-zoom","name":"Dock Zoom","summary":"Icons in a row swell like a wave as your pointer passes.","bestFor":"toolbars","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":121,"cat":"04-micro-interactions","slug":"mega-menu","name":"Mega Menu","summary":"A big panel opens under the menu when you point at a word.","bestFor":"shops","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/liquid-lens.js#createMorphingMenu"},
  {"id":122,"cat":"04-micro-interactions","slug":"read-more-fade","name":"Read-More Fade","summary":"Long text fades out, and a button opens the rest.","bestFor":"articles","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":123,"cat":"04-micro-interactions","slug":"gray-to-color","name":"Gray to Color","summary":"A gray picture gets its colors when you point at it.","bestFor":"team pages","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":124,"cat":"04-micro-interactions","slug":"border-draw","name":"Border Draw","summary":"A line runs around the box when you point at it.","bestFor":"cards and buttons","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":125,"cat":"04-micro-interactions","slug":"elastic-line","name":"Elastic Line","summary":"A line bends like a guitar string when your pointer crosses it.","bestFor":"dividers","tier":"calibrate","rule":"calibrate:loupe-tokens-and-reduced-motion"},
  {"id":126,"cat":"04-micro-interactions","slug":"push-menu","name":"Push Menu","summary":"A side menu opens and pushes the whole page aside.","bestFor":"apps","tier":"approved","rule":"loupe-native:compositor-clip-or-flip"},
  {"id":127,"cat":"05-text-typography","slug":"kinetic-typography","name":"Kinetic Typography","summary":"Words arrive and leave one by one, each moving its own way.","bestFor":"intros","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":128,"cat":"05-text-typography","slug":"typewriter-effect","name":"Typewriter Effect","summary":"Text types itself out behind a blinking cursor.","bestFor":"short taglines","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":129,"cat":"05-text-typography","slug":"scramble-text","name":"Scramble / Glitch Text","summary":"Random symbols lock into the real text, left to right.","bestFor":"tech headlines","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":130,"cat":"05-text-typography","slug":"variable-font-morph","name":"Variable Font Morph","summary":"A word smoothly turns bold, then light, and leans over.","bestFor":"headlines","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":131,"cat":"05-text-typography","slug":"text-clip-path-reveal","name":"Text Clip-Path Reveal","summary":"Each line of a headline is uncovered in turn.","bestFor":"big headlines","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":132,"cat":"05-text-typography","slug":"marquee-ticker","name":"Marquee / Ticker","summary":"Text scrolls sideways in an endless loop, with no seam.","bestFor":"news tickers","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":133,"cat":"05-text-typography","slug":"text-morphing","name":"Text Morphing","summary":"One word changes into the next, letter by letter.","bestFor":"short labels","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":134,"cat":"05-text-typography","slug":"text-gradient-animation","name":"Text Gradient Animation","summary":"Colors flow through the letters while the text stays still.","bestFor":"headlines","tier":"blocked","rule":"critical-reject:heading-gradient-text","alt":"text-clip-path-reveal"},
  {"id":135,"cat":"05-text-typography","slug":"outline-to-fill","name":"Outline to Fill","summary":"Hollow letters fill with color, as a wipe or a fade.","bestFor":"big headlines","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":136,"cat":"05-text-typography","slug":"enter-exit-typography","name":"Enter/Exit Typography","summary":"Each phrase comes in, stays long enough to read, then leaves.","bestFor":"slogans","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":137,"cat":"05-text-typography","slug":"rotate-word-carousel","name":"Rotate Word Carousel","summary":"One word in a sentence keeps swapping for the next.","bestFor":"hero headlines","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":138,"cat":"05-text-typography","slug":"glitch-text","name":"Glitch Text","summary":"Text tears into red and cyan strips like a broken signal.","bestFor":"bold titles","tier":"blocked","rule":"wcag-aa:legibility-distortion","alt":"text-clip-path-reveal"},
  {"id":139,"cat":"05-text-typography","slug":"text-on-path","name":"Text on a Path","summary":"Text travels along a wave, an arc or a circle.","bestFor":"badges and seals","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":140,"cat":"05-text-typography","slug":"wavy-text","name":"Wavy Text","summary":"A wave rolls through the word, letter by letter.","bestFor":"playful titles","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":141,"cat":"05-text-typography","slug":"highlighter-sweep","name":"Highlighter Sweep","summary":"A marker sweeps in behind the key words, one after another.","bestFor":"key points","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":142,"cat":"05-text-typography","slug":"split-flap-board","name":"Split-Flap Board","summary":"Tiles flip through the letters to spell a word, like an airport board.","bestFor":"hero titles","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":143,"cat":"05-text-typography","slug":"neon-flicker","name":"Neon Flicker","summary":"Glowing letters sputter now and then, like a worn neon sign.","bestFor":"night themes","tier":"blocked","rule":"critical-reject:impossible-neon-glow","alt":"variable-font-morph"},
  {"id":144,"cat":"05-text-typography","slug":"handwriting-draw","name":"Handwriting Draw","summary":"A word writes itself stroke by stroke, as if by a pen.","bestFor":"greetings and signatures","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":145,"cat":"05-text-typography","slug":"text-particles","name":"Text Particles","summary":"A word of dots scatters from your pointer and springs back.","bestFor":"intros","tier":"calibrate","rule":"calibrate:sr-only-text-and-reduced-motion"},
  {"id":146,"cat":"05-text-typography","slug":"read-along-text","name":"Read-Along Text","summary":"Words light up one by one while a voice reads them.","bestFor":"stories","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":147,"cat":"06-3d-advanced","slug":"3d-model-orbit","name":"3D Model Orbit","summary":"A lit 3D shape spins, or turns to face your pointer.","bestFor":"product views","tier":"approved","rule":"loupe-native:vram-dispose-and-reduced-motion"},
  {"id":148,"cat":"06-3d-advanced","slug":"scroll-driven-3d-rotation","name":"Scroll-Driven 3D Rotation","summary":"Scrolling turns a 3D cube from pose to pose.","bestFor":"product tours","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":149,"cat":"06-3d-advanced","slug":"parallax-3d-tilt","name":"Parallax 3D Tilt","summary":"A card tilts toward your pointer, and a light slides over it.","bestFor":"cards","tier":"approved","rule":"loupe-native:vram-dispose-and-reduced-motion"},
  {"id":150,"cat":"06-3d-advanced","slug":"canvas-particle-effect","name":"Canvas Particle Effect","summary":"Dots drift, link up when close, and dodge your pointer.","bestFor":"tech sites","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":151,"cat":"06-3d-advanced","slug":"fluid-simulation","name":"Fluid Simulation","summary":"Blobs drift and melt into each other like liquid.","bestFor":"hero backgrounds","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":152,"cat":"06-3d-advanced","slug":"glassmorphism-animated","name":"Glassmorphism Animated","summary":"Frosted glass cards blur the colors behind them.","bestFor":"cards and panels","tier":"calibrate","rule":"calibrate:blur-budget-and-reduced-transparency"},
  {"id":153,"cat":"06-3d-advanced","slug":"webgl-shader-animation","name":"WebGL Shader Animation","summary":"Moving color patterns computed for every pixel.","bestFor":"bold backgrounds","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":154,"cat":"06-3d-advanced","slug":"noise-based-motion","name":"Noise-Based Motion","summary":"Smooth noise makes dots sway and a blob ripple.","bestFor":"calm backgrounds","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":155,"cat":"06-3d-advanced","slug":"svg-path-animation","name":"SVG Path Animation","summary":"A line drawing draws itself, stroke by stroke.","bestFor":"icons and logos","tier":"approved","rule":"loupe-native:vram-dispose-and-reduced-motion"},
  {"id":156,"cat":"06-3d-advanced","slug":"chromatic-aberration","name":"Chromatic Aberration","summary":"A word splits into red, green and blue fringes.","bestFor":"bold titles","tier":"blocked","rule":"wcag-aa:rgb-fringe-legibility","alt":"liquid-glass"},
  {"id":157,"cat":"06-3d-advanced","slug":"2-5d-pseudo-3d","name":"2.5D / Pseudo-3D","summary":"Flat layers slide by different amounts, faking depth.","bestFor":"hero scenes","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":158,"cat":"06-3d-advanced","slug":"ray-marching-sdf","name":"Ray Marching / SDF","summary":"A 3D scene drawn only from formulas, circled by a camera.","bestFor":"art pages","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":159,"cat":"06-3d-advanced","slug":"gpgpu-particle-system","name":"GPGPU Particle System","summary":"Tens of thousands of particles flow on the graphics chip.","bestFor":"hero effects","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":160,"cat":"06-3d-advanced","slug":"image-distortion-hover","name":"Image Distortion on Hover","summary":"The picture ripples and bends around your pointer.","bestFor":"portfolio images","tier":"calibrate","rule":"calibrate:hover-capability-and-touch-fallback"},
  {"id":161,"cat":"06-3d-advanced","slug":"cloth-simulation","name":"Cloth Simulation","summary":"A cloth sways in the wind, and you can drag it around.","bestFor":"playful pages","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":162,"cat":"06-3d-advanced","slug":"volumetric-smoke","name":"Volumetric Smoke","summary":"Soft smoke curls upward, drawn as a real 3D cloud.","bestFor":"moody backgrounds","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":163,"cat":"06-3d-advanced","slug":"morphing-blob","name":"Morphing Blob","summary":"Blobs melt together, and one drop chases your pointer.","bestFor":"hero sections","tier":"blocked","rule":"anti-slop:cursor-chasing-blob","alt":"liquid-glass"},
  {"id":164,"cat":"06-3d-advanced","slug":"flip-card-3d","name":"3D Flip Card","summary":"A card turns over in 3D to show its back.","bestFor":"profile and product cards","tier":"approved","rule":"loupe-native:vram-dispose-and-reduced-motion"},
  {"id":165,"cat":"06-3d-advanced","slug":"carousel-3d","name":"3D Carousel","summary":"Cards stand in a ring that spins in 3D as you drag it.","bestFor":"image galleries","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":166,"cat":"06-3d-advanced","slug":"depth-map-photo","name":"Depth-Map Photo","summary":"A flat photo turns 3D as you point: near parts shift more.","bestFor":"hero images","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":167,"cat":"06-3d-advanced","slug":"flocking","name":"Flocking","summary":"Birds swirl and turn together as one flock.","bestFor":"calm backgrounds","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":168,"cat":"06-3d-advanced","slug":"ascii-halftone","name":"ASCII / Halftone","summary":"A moving picture is redrawn with letters or dots.","bestFor":"retro and tech looks","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":169,"cat":"06-3d-advanced","slug":"physics-2d","name":"2D Physics","summary":"Balls drop where you click, bounce and pile up.","bestFor":"playful intros","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":170,"cat":"06-3d-advanced","slug":"liquid-glass","name":"Liquid Glass","summary":"Drag a glass panel and the picture behind it bends at the edges.","bestFor":"cards","tier":"approved","rule":"loupe-native:built-in-primitive","primitive":"scripts/liquid-lens.js#createSlidingLens"},
  {"id":171,"cat":"06-3d-advanced","slug":"holographic-card","name":"Holographic Card","summary":"A card tilts as you point, and its rainbow foil shimmers.","bestFor":"collectibles","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":172,"cat":"06-3d-advanced","slug":"infinite-zoom","name":"Infinite Zoom","summary":"The view keeps zooming into pictures inside pictures.","bestFor":"page intros","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":173,"cat":"06-3d-advanced","slug":"water-ripple","name":"Water Ripple","summary":"Ripples spread from your finger and bend the picture below.","bestFor":"hero images","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":174,"cat":"06-3d-advanced","slug":"audio-visualizer","name":"Audio Visualizer","summary":"Bars dance to the music, from bass to treble.","bestFor":"music players","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":175,"cat":"06-3d-advanced","slug":"spiral-gallery","name":"Spiral Gallery","summary":"Pictures climb a spiral, like a winding staircase, as you scroll.","bestFor":"portfolios","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":176,"cat":"06-3d-advanced","slug":"fly-through","name":"Fly-Through","summary":"You fly forward past floating pictures as you scroll.","bestFor":"stories","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":177,"cat":"06-3d-advanced","slug":"floating-pictures","name":"Floating Pictures","summary":"Pictures hang in space and turn as you move your pointer.","bestFor":"hero sections","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":178,"cat":"06-3d-advanced","slug":"bubble-push","name":"Bubble Push","summary":"One bubble grows and pushes the others away.","bestFor":"picking topics","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":179,"cat":"06-3d-advanced","slug":"dot-globe","name":"Dot Globe","summary":"A globe made of dots turns, and you can spin it.","bestFor":"company pages","tier":"calibrate","rule":"calibrate:webgl-vram-dispose-and-offscreen-pause"},
  {"id":180,"cat":"07-ambient-background","slug":"animated-gradient-background","name":"Animated Gradient Background","summary":"Colors slowly drift across a soft gradient background.","bestFor":"hero sections","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":181,"cat":"07-ambient-background","slug":"mesh-gradient","name":"Mesh Gradient Animation","summary":"Blurred blobs of color drift and melt together.","bestFor":"landing pages","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":182,"cat":"07-ambient-background","slug":"aurora","name":"Aurora / Northern Lights","summary":"Blurred bands of light sway like the northern lights.","bestFor":"dark backgrounds","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":183,"cat":"07-ambient-background","slug":"grain-overlay","name":"Grain / Film Noise Overlay","summary":"Fine grain flickers over the page, like old film.","bestFor":"editorial sites","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":184,"cat":"07-ambient-background","slug":"scanline","name":"Scanline Effect","summary":"Dark lines and a sweeping beam imitate an old TV screen.","bestFor":"retro sites","tier":"blocked","rule":"wcag-aa:legibility-overlay","alt":"grain-overlay"},
  {"id":185,"cat":"07-ambient-background","slug":"light-leak","name":"Light Leak","summary":"Warm light washes in from a corner at random times.","bestFor":"photo sites","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":186,"cat":"07-ambient-background","slug":"starfield","name":"Starfield / Space Particles","summary":"Stars stream toward you out of the dark.","bestFor":"space themes","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":187,"cat":"07-ambient-background","slug":"breathing-glow","name":"Breathing / Pulsing Glow","summary":"A soft glow slowly grows and shrinks, like calm breathing.","bestFor":"idle states","tier":"blocked","rule":"critical-reject:impossible-neon-glow","alt":"topographic-lines"},
  {"id":188,"cat":"07-ambient-background","slug":"ambient-ripple","name":"Ambient Ripple Effect","summary":"Rings spread from a few spots, like drops on a still pond.","bestFor":"hero areas","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":189,"cat":"07-ambient-background","slug":"floating-elements","name":"Floating Elements","summary":"Small shapes drift slowly, each on its own path.","bestFor":"hero backgrounds","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":190,"cat":"07-ambient-background","slug":"grid-dot-pattern-parallax","name":"Grid / Dot Pattern Parallax","summary":"A dot grid shifts gently against your pointer for depth.","bestFor":"tech sites","tier":"calibrate","rule":"calibrate:compositor-only-and-reduced-motion"},
  {"id":191,"cat":"07-ambient-background","slug":"abstract-geometric-motion","name":"Abstract Geometric Motion","summary":"Shapes turn, spread and flow in a calm, endless pattern.","bestFor":"music players","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":192,"cat":"07-ambient-background","slug":"particle-constellation","name":"Particle Constellation","summary":"Drifting dots link up with lines whenever they come close.","bestFor":"tech sites","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":193,"cat":"07-ambient-background","slug":"flow-field","name":"Flow Field","summary":"Particles ride invisible currents, leaving fading trails.","bestFor":"art pages","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":194,"cat":"07-ambient-background","slug":"synthwave-grid","name":"Synthwave Grid","summary":"A glowing grid rolls toward you under a striped sun.","bestFor":"music and games","tier":"blocked","rule":"anti-slop:retro-neon-cliche","alt":"grid-dot-pattern-parallax"},
  {"id":195,"cat":"07-ambient-background","slug":"matrix-rain","name":"Matrix Rain","summary":"Columns of glowing characters rain down a dark screen.","bestFor":"tech themes","tier":"blocked","rule":"anti-slop:neon-text-cliche","alt":"topographic-lines"},
  {"id":196,"cat":"07-ambient-background","slug":"plasma","name":"Plasma Field","summary":"Smooth waves of color flow endlessly, made from math.","bestFor":"creative sites","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":197,"cat":"07-ambient-background","slug":"wave-layers","name":"Wave Layers","summary":"Layers of waves drift sideways, each at its own speed.","bestFor":"hero sections","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":198,"cat":"07-ambient-background","slug":"snow-rain","name":"Snow / Rain","summary":"Snow drifts down, or rain falls in streaks, over a dark town.","bestFor":"seasonal pages","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":199,"cat":"07-ambient-background","slug":"fireworks","name":"Fireworks","summary":"Rockets rise and burst into glowing sparks that fall and fade.","bestFor":"celebrations","tier":"blocked","rule":"anti-slop:gratuitous-particles","alt":"checkmark-draw"},
  {"id":200,"cat":"07-ambient-background","slug":"topographic-lines","name":"Topographic Lines","summary":"Lines like those on a hiking map slowly bend and drift.","bestFor":"outdoor brands","tier":"approved","rule":"loupe-native:compositor-only"},
  {"id":201,"cat":"07-ambient-background","slug":"light-rays","name":"Light Rays","summary":"Soft beams of light fall from above and slowly sweep across.","bestFor":"hero intros","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":202,"cat":"07-ambient-background","slug":"game-of-life","name":"Game of Life","summary":"Cells live and die by their neighbors, and patterns grow.","bestFor":"tech sites","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":203,"cat":"07-ambient-background","slug":"ken-burns","name":"Ken Burns Effect","summary":"Photos slowly zoom and pan, then fade into the next.","bestFor":"hero slideshows","tier":"calibrate","rule":"calibrate:offscreen-pause-and-low-contrast-veil"},
  {"id":204,"cat":"07-ambient-background","slug":"fire-effect","name":"Fire Effect","summary":"Flames flicker and rise as heat climbs and cools.","bestFor":"game and event pages","tier":"blocked","rule":"anti-slop:gratuitous-ambient-loop","alt":"cinemagraph"},
  {"id":205,"cat":"07-ambient-background","slug":"lightning","name":"Lightning","summary":"Jagged bolts strike from the clouds and light up the sky.","bestFor":"dramatic intros","tier":"blocked","rule":"wcag-2.3.1:photosensitive-flash","alt":"light-rays"},
  {"id":206,"cat":"07-ambient-background","slug":"dot-grid-glow","name":"Dot Grid Glow","summary":"Dots in a grid light up and swell around your pointer.","bestFor":"tech backgrounds","tier":"blocked","rule":"critical-reject:neon-cursor-glow","alt":"grid-dot-pattern-parallax"},
  {"id":207,"cat":"07-ambient-background","slug":"dot-wave","name":"Dot Wave","summary":"A field of dots moves like the sea.","bestFor":"tech backgrounds","tier":"calibrate","rule":"calibrate:cool-ice-tokens-and-wcag-scrim"},
  {"id":208,"cat":"07-ambient-background","slug":"cinemagraph","name":"Cinemagraph","summary":"A still picture in which one small thing keeps moving.","bestFor":"hero pictures","tier":"approved","rule":"loupe-native:compositor-only"}
];

const CATEGORY_MAP = new Map(HANDBOOK_CATEGORIES.map((c) => [c.id, c]));

export const ANIMATION_CATALOG = Object.freeze(
  RAW_ENTRIES.map((item) => {
    const catMeta = CATEGORY_MAP.get(item.cat);
    return Object.freeze({
      ...item,
      categoryLabel: catMeta ? catMeta.en : item.cat,
      categoryLabelEs: catMeta ? catMeta.es : item.cat,
      demoUrl: `${HANDBOOK_ATTRIBUTION.demoBaseUrl}/${item.cat}/${item.slug}/`,
      readmeUrl: `${HANDBOOK_ATTRIBUTION.repoBaseUrl}/${item.cat}/${item.slug}/README.md`
    });
  })
);

const SLUG_INDEX = new Map(ANIMATION_CATALOG.map((item) => [item.slug, item]));

export function getAnimationBySlug(slug) {
  if (!slug || typeof slug !== "string") return null;
  return SLUG_INDEX.get(slug.trim().toLowerCase()) || null;
}

export function queryAnimations({ search = "", category = "all", tier = "all", hasPrimitive = false } = {}) {
  const q = String(search || "").trim().toLowerCase();
  const cat = String(category || "all").trim();
  const t = String(tier || "all").trim();

  return ANIMATION_CATALOG.filter((item) => {
    if (cat !== "all" && item.cat !== cat) return false;
    if (t !== "all" && item.tier !== t) return false;
    if (hasPrimitive && !item.primitive) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.bestFor.toLowerCase().includes(q) ||
      item.categoryLabel.toLowerCase().includes(q) ||
      item.categoryLabelEs.toLowerCase().includes(q) ||
      (item.primitive && item.primitive.toLowerCase().includes(q))
    );
  });
}

export function getCatalogStats() {
  const byTier = { approved: 0, calibrate: 0, blocked: 0 };
  const byCategory = {};
  let withPrimitive = 0;

  for (const item of ANIMATION_CATALOG) {
    byTier[item.tier] = (byTier[item.tier] || 0) + 1;
    byCategory[item.cat] = (byCategory[item.cat] || 0) + 1;
    if (item.primitive) withPrimitive += 1;
  }

  return {
    total: ANIMATION_CATALOG.length,
    byTier,
    byCategory,
    withPrimitive
  };
}

export function getRuleNote(ruleKey, lang = "en") {
  const entry = RULE_NOTES[ruleKey];
  if (!entry) return "";
  return lang === "es" ? entry.es : entry.en;
}

export function buildLoupeAnimationPrompt(entry, lang = "en") {
  const item = typeof entry === "string" ? getAnimationBySlug(entry) : entry;
  if (!item) return "";
  const isEs = lang === "es";
  const note = getRuleNote(item.rule, lang);

  if (item.tier === "blocked") {
    const alt = item.alt ? getAnimationBySlug(item.alt) : null;
    if (isEs) {
      return [
        `No implementes "${item.name}" (${item.slug}) en este proyecto Loupe: está bloqueada por ${item.rule}.`,
        `Motivo: ${note}`,
        alt
          ? `En su lugar, implementa "${alt.name}" (${alt.slug}) siguiendo Loupe v1.1.0: solo propiedades de compositor (transform, opacity, clip-path), tokens --spring-snappy / --spring-fluid, CLS = 0, blur-budget <= 10 y soporte completo de prefers-reduced-motion.`
          : `Sustitúyela por una transición limpia de compositor con tokens de Loupe v1.1.0 y prefers-reduced-motion.`
      ].join(" ");
    }
    return [
      `Do not implement "${item.name}" (${item.slug}) in this Loupe project: it is blocked by ${item.rule}.`,
      `Reason: ${note}`,
      alt
        ? `Instead, implement "${alt.name}" (${alt.slug}) following Loupe v1.1.0: compositor-only properties (transform, opacity, clip-path), --spring-snappy / --spring-fluid tokens, CLS = 0, blur-budget <= 10, and full prefers-reduced-motion support.`
        : `Replace it with a calm compositor-only transition using Loupe v1.1.0 tokens and prefers-reduced-motion.`
    ].join(" ");
  }

  const primLine = item.primitive
    ? (isEs
      ? `Reutiliza la primitiva nativa sin dependencias ${item.primitive}.`
      : `Reuse Loupe's built-in zero-dependency primitive ${item.primitive}.`)
    : "";

  if (isEs) {
    return [
      `Implementa la técnica "${item.name}" (${item.cat}/${item.slug}, referencia MIT Animation Handbook) calibrada al estándar Loupe v1.1.0.`,
      `Comportamiento: ${item.summary}`,
      primLine,
      `Restricciones obligatorias: ${note} Usa tokens de styles/loupe-tokens.css (--spring-snappy, --spring-fluid, --duration-lens), anima solo transform/opacity/clip-path (no-layout-morph-transition), preserva CLS = 0, objetivos táctiles >= 44x44px, contraste WCAG 2.2 AA en claro/oscuro y degradación instantánea bajo prefers-reduced-motion: reduce.`
    ].filter(Boolean).join(" ");
  }

  return [
    `Implement the "${item.name}" technique (${item.cat}/${item.slug}, MIT Animation Handbook reference) calibrated to the Loupe v1.1.0 standard.`,
    `Behavior: ${item.summary}`,
    primLine,
    `Mandatory constraints: ${note} Use styles/loupe-tokens.css tokens (--spring-snappy, --spring-fluid, --duration-lens), animate compositor-only properties (no-layout-morph-transition), preserve CLS = 0, >= 44x44px touch targets, WCAG 2.2 AA contrast in light/dark modes, and instant fallback under prefers-reduced-motion: reduce.`
  ].filter(Boolean).join(" ");
}

// Optional Node CLI entrypoint (safe no-op in browser environments)
const isNodeCli =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  typeof process.argv[1] === "string" &&
  process.argv[1].endsWith("animation-catalog.js");

if (isNodeCli) {
  const args = process.argv.slice(2);
  const readFlag = (name) => {
    const idx = args.indexOf(name);
    return idx >= 0 && args[idx + 1] && !args[idx + 1].startsWith("--") ? args[idx + 1] : "";
  };
  const jsonOut = args.includes("--json");
  const showStats = args.includes("--stats");
  const showPrompt = args.includes("--prompt");
  const lang = readFlag("--lang") === "es" ? "es" : "en";
  const slug = readFlag("--slug");

  if (showStats) {
    const stats = getCatalogStats();
    console.log(jsonOut ? JSON.stringify(stats, null, 2) : `Loupe Animation Catalog: ${stats.total} techniques (${stats.byTier.approved} approved · ${stats.byTier.calibrate} calibrate · ${stats.byTier.blocked} blocked · ${stats.withPrimitive} native primitives)`);
  } else if (slug) {
    const item = getAnimationBySlug(slug);
    if (!item) {
      console.error(`Technique not found: ${slug}`);
      process.exit(1);
    }
    if (showPrompt) {
      console.log(buildLoupeAnimationPrompt(item, lang));
    } else if (jsonOut) {
      console.log(JSON.stringify({ ...item, ruleNote: getRuleNote(item.rule, lang), prompt: buildLoupeAnimationPrompt(item, lang) }, null, 2));
    } else {
      console.log(`${item.name} [${item.tier.toUpperCase()}] (${item.cat}/${item.slug})`);
      console.log(`  Summary: ${item.summary}`);
      console.log(`  Rule:    ${item.rule} — ${getRuleNote(item.rule, lang)}`);
      if (item.primitive) console.log(`  Native:  ${item.primitive}`);
      if (item.alt) console.log(`  Alt:     ${item.alt}`);
      console.log(`  Demo:    ${item.demoUrl}`);
    }
  } else {
    const results = queryAnimations({
      search: readFlag("--search"),
      category: readFlag("--category") || "all",
      tier: readFlag("--tier") || "all",
      hasPrimitive: args.includes("--native")
    });
    if (jsonOut) {
      console.log(JSON.stringify({ count: results.length, items: results }, null, 2));
    } else {
      console.log(`Matches: ${results.length} / ${ANIMATION_CATALOG.length}`);
      for (const item of results.slice(0, 40)) {
        const prim = item.primitive ? ` [native: ${item.primitive}]` : "";
        console.log(`  - [${item.tier}] ${item.cat}/${item.slug} — ${item.name}${prim}`);
      }
      if (results.length > 40) {
        console.log(`  ... and ${results.length - 40} more (refine with --search, --category, or --tier)`);
      }
    }
  }
}
