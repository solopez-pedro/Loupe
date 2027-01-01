/**
 * Test Suite de Validación para el Auditor Loupe v1.1.0 (28 bloques)
 * Valida:
 *  - Huellas de IA en DOM (degradados en titulares, emojis, badges AI-Powered, halos neón, Dead UI href="#")
 *  - Input UX (input[type="number"] en montos/cantidades y value usado como placeholder destructivo)
 *  - Auditor estático CSS (100vh sin 100dvh, :hover sin @media (hover: hover), animaciones sin prefers-reduced-motion, glow neón)
 *  - Auditor estático HTML y detector de deriva visual entre páginas (loupe-tokens.css + loupe-chrome.css/js)
 *  - Motor matemático WCAG 2.2 AA con composición alpha
 *  - 6 reglas Anti-Slop + single-dom-nav, no-inline-literal-color, valid-label-for, listas anidadas,
 *    exclusión DOM [data-loupe-ignore="true"], consistencia passed/totalIssues y hook PostToolUse
 *  - Loupe v1.0.0: audit-concentric, audit-tokens (3-way hex sync), paridad 100% loupe-ignore (HTML/CSS/DOM/PostToolUse)
 *    y modo incremental CLI audit-files.js --changed
 *  - Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion"): blur-budget (CSS + DOM <= 10 superficies blur)
 *    y no-layout-morph-transition (prohibido animar width/height en morph/menu/popover/pill/lens/drawer/toast/dropdown)
 *  - Integración Animation Handbook (MIT, 208 técnicas): integridad del catálogo offline + primitivas scripts/loupe-motion.js
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  auditConcentricRadii,
  auditCrossPageVisualDrift,
  auditCssSource,
  auditHtmlSource,
  checkConcentricPair,
  runAntiAIDomAudit,
  runLoupeDomAudit
} from './loupe-auditor.js';
import { auditTokenSync } from './audit-tokens.js';
import { evaluateContrastPair } from './lib/wcag-contrast.js';
import {
  ANIMATION_CATALOG,
  HANDBOOK_CATEGORIES,
  buildLoupeAnimationPrompt,
  getAnimationBySlug,
  getCatalogStats,
  getRuleNote,
  queryAnimations
} from './animation-catalog.js';
import {
  animateCounter,
  attachCopyMorph,
  attachSwipeDismiss,
  attachTactilePress,
  runFlipTransition,
  triggerErrorShake
} from './loupe-motion.js';

global.window = {
  getComputedStyle: (el) => ({
    backgroundImage: el.dataset && el.dataset.gradient ? 'linear-gradient(to right, #6366f1, #a855f7)' : 'none',
    webkitBackgroundClip: (el.dataset && el.dataset.clip) || 'initial',
    backgroundClip: (el.dataset && el.dataset.clip) || 'initial',
    webkitTextFillColor: el.dataset && el.dataset.transparent ? 'transparent' : 'currentColor',
    boxShadow: (el.style && el.style.boxShadow) || (el.dataset && el.dataset.boxShadow) || 'none',
    backdropFilter: (el.style && el.style.backdropFilter) || (el.dataset && el.dataset.backdropFilter) || 'none',
    webkitBackdropFilter: (el.style && el.style.webkitBackdropFilter) || (el.dataset && el.dataset.webkitBackdropFilter) || 'none',
    borderTopLeftRadius: (el.style && (el.style.borderTopLeftRadius || el.style.borderRadius)) || '',
    borderRadius: (el.style && el.style.borderRadius) || '',
    padding: (el.style && el.style.padding) || '',
    paddingTop: (el.style && el.style.paddingTop) || '',
    paddingRight: (el.style && el.style.paddingRight) || '',
    paddingBottom: (el.style && el.style.paddingBottom) || '',
    paddingLeft: (el.style && el.style.paddingLeft) || '',
    display: (el.style && el.style.display) || 'block',
    visibility: (el.style && el.style.visibility) || 'visible'
  })
};

function makeLink(href, outerHTML, attrs = {}) {
  return {
    tagName: 'A',
    outerHTML,
    dataset: attrs.dataset || {},
    getAttribute: (name) => {
      if (name === 'href') return href;
      return attrs[name] || null;
    }
  };
}

function makeInput(tagName, attrs = {}, dataset = {}) {
  return {
    tagName,
    value: attrs.value || '',
    textContent: tagName === 'TEXTAREA' ? (attrs.value || '') : '',
    dataset,
    getAttribute: (name) => (attrs[name] !== undefined ? attrs[name] : null)
  };
}

// Caso 1: Código con múltiples huellas digitales de IA y deuda técnica
const badDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('h1')) {
      return [
        { tagName: 'H1', textContent: 'Revoluciona tu negocio con IA 🚀', dataset: { gradient: true, clip: 'text', transparent: true } },
        { tagName: 'H4', textContent: 'Subtítulo saltando jerarquía', dataset: {} }
      ];
    }
    if (selector.includes('.badge')) {
      return [{ tagName: 'SPAN', textContent: '✨ AI-Powered Platform' }];
    }
    if (selector === 'a') {
      return [
        makeLink('javascript:void(0);', '<a href="javascript:void(0);"></a>'),
        makeLink('#', '<a href="#">Saber más</a>')
      ];
    }
    if (selector.includes('generator')) {
      return [{ getAttribute: (attr) => (attr === 'content' ? 'Framer AI v12' : null) }];
    }
    if (selector.includes('[data-glow]')) {
      return [
        {
          tagName: 'DIV',
          textContent: 'Tarjeta con halo neón imposible',
          style: { boxShadow: '0 0 30px rgba(99, 102, 241, 0.55)' },
          dataset: {}
        }
      ];
    }
    return [];
  },
  body: { innerText: 'Welcome, Login to your account type here... Buscar' }
};

// Caso 2: Código limpio con principios Loupe Optical Craft & Luminous Glass
const goodDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('h1')) {
      return [
        { tagName: 'H1', textContent: 'Arquitectura y Precisión Digital', dataset: {} },
        { tagName: 'H2', textContent: 'Diseño estructurado y sin artificios', dataset: {} }
      ];
    }
    if (selector.includes('.badge')) {
      return [{ tagName: 'SPAN', textContent: 'Versión 1.0.0' }];
    }
    if (selector === 'a') {
      return [
        makeLink('https://ejemplo.com/servicios', '<a href="https://ejemplo.com/servicios">Servicios</a>'),
        makeLink('#main-content', '<a href="#main-content">Saltar al contenido</a>'),
        makeLink('#roles', '<a href="#roles">Roles</a>')
      ];
    }
    if (selector.includes('input')) {
      return [
        makeInput('INPUT', { type: 'text', name: 'monto', inputmode: 'numeric', placeholder: 'Ej.: 20.000', value: '' }),
        makeInput('INPUT', { type: 'range', name: 'radius', value: '28' })
      ];
    }
    if (selector.includes('[data-glow]')) {
      return [
        {
          tagName: 'ARTICLE',
          textContent: 'Tarjeta Liquid Glass Convexa (Claro)',
          style: {
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 2px 6px rgba(20, 21, 24, 0.04), 0 14px 32px rgba(20, 21, 24, 0.065)'
          },
          dataset: {}
        },
        {
          tagName: 'DIV',
          textContent: 'Cavidad Cóncava (Claro)',
          style: {
            boxShadow: 'inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85)'
          },
          dataset: {}
        },
        {
          tagName: 'BUTTON',
          textContent: 'Botón con sombra direccional sutil',
          style: { boxShadow: '0 4px 14px rgba(0, 102, 204, 0.25)' },
          dataset: {}
        },
        {
          tagName: 'ARTICLE',
          textContent: 'Tarjeta Convexa (Oscuro, formato computado)',
          style: {
            boxShadow: 'rgba(255, 255, 255, 0.14) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.32) 0px 4px 12px 0px, rgba(0, 0, 0, 0.42) 0px 18px 36px 0px'
          },
          dataset: {}
        }
      ];
    }
    return [];
  },
  body: { innerText: 'Contenido editorial en perfecto español y sin residuos.' }
};

// Caso 3: Pruebas dedicadas de Halos Neón
const neonOnlyDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('[data-glow]')) {
      return [
        { tagName: 'DIV', textContent: 'Indigo glow inline', style: { boxShadow: '0 0 30px rgba(99, 102, 241, 0.55)' }, dataset: {} },
        { tagName: 'BUTTON', textContent: 'Purple glow computed order', style: { boxShadow: 'rgba(168, 85, 247, 0.5) 0px 0px 20px 0px' }, dataset: {} },
        { tagName: 'ARTICLE', textContent: 'Cyan hex glow', style: { boxShadow: '0 0 24px #00ffff' }, dataset: {} },
        { tagName: 'DIV', textContent: 'Dataset neonGlow flag', dataset: { neonGlow: 'true' } },
        { tagName: 'DIV', textContent: 'CSS Color 4 space/slash rgb glow', style: { boxShadow: '0 0 28px rgb(99 102 241 / 0.55)' }, dataset: {} },
        { tagName: 'DIV', textContent: 'CSS Color 4 space/slash hsl glow', style: { boxShadow: '0 0 26px hsl(240 80% 60% / 0.55)' }, dataset: {} }
      ];
    }
    return [];
  },
  body: { innerText: 'Texto limpio sin residuos.' }
};

// Caso 4: Prueba dedicada de Enlace Muerto href="#" vs enlaces válidos
const deadLinkDom = {
  querySelectorAll: (selector) => {
    if (selector === 'a') {
      return [
        makeLink('#', '<a href="#">Botón falso sin destino</a>'),
        makeLink('#main-content', '<a href="#main-content">Ancla válida</a>'),
        makeLink('#', '<a href="#" role="button">Con rol explícito</a>', { role: 'button' })
      ];
    }
    return [];
  },
  body: { innerText: 'Texto limpio sin residuos.' }
};

// Caso 5: Input UX — type="number" en monto y value destructivo
const badInputDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('input')) {
      return [
        makeInput('INPUT', { type: 'number', name: 'monto_mensual', placeholder: 'Ej.: 20.000' }),
        makeInput('INPUT', { type: 'text', name: 'nombre', value: 'Ej.: Juan Pérez' }),
        makeInput('TEXTAREA', { name: 'notas', value: 'Escribe aquí tu mensaje...' })
      ];
    }
    return [];
  },
  body: { innerText: 'Formulario de captura.' }
};

// Caso 6: Auditor estático CSS (100vh sin 100dvh, :hover sin @media, animaciones sin reduced-motion)
const badCssAudit = auditCssSource(
  `
  .hero { min-height: 100vh; transition: transform 240ms ease; }
  .btn:hover { background: #2563eb; }
  h1 { background-clip: text; }
  .card { box-shadow: 0 0 28px rgba(99, 102, 241, 0.5); }
  `,
  'bad.css'
);

const goodCssAudit = auditCssSource(
  `
  .hero { min-height: 100vh; min-height: 100dvh; transition: transform 240ms ease; }
  @media (hover: hover) and (pointer: fine) {
    .btn:hover { background: var(--accent-hover); }
  }
  @media (prefers-reduced-motion: reduce) {
    .hero { transition: none; }
  }
  `,
  'good.css'
);

// Caso 7: Auditor estático HTML + Deriva Visual entre páginas (loupe-tokens.css)
const badHtmlAudit = auditHtmlSource(
  `<!doctype html><html><head><link rel="stylesheet" href="styles/custom.css"></head><body>
    <h1>Título con emoji 🚀</h1>
    <input type="number" id="precio_total" name="precio" />
    <input type="text" name="ciudad" value="Ej.: Santiago" />
    <a href="#">Dead link</a>
  </body></html>`,
  'bad-page.html'
);

const driftAudit = auditCrossPageVisualDrift({
  pages: [
    {
      file: 'index.html',
      linkedStylesheets: ['styles/loupe-tokens.css', 'styles/loupe-chrome.css', 'styles/landing.css'],
      linkedScripts: ['scripts/loupe-chrome.js']
    },
    {
      file: 'orphan.html',
      linkedStylesheets: ['styles/other.css'],
      linkedScripts: []
    }
  ],
  cssFiles: [
    { file: 'styles/loupe-tokens.css', content: ':root { --accent: #2563eb; }' },
    { file: 'styles/other.css', content: '.cta { color: #2563eb; }' }
  ]
});

// Caso 8: Contraste WCAG 2.2 AA con composición alpha
const wcagPass = evaluateContrastPair({
  label: 'Primary Ink on Elevated Light Glass',
  fg: '#141518',
  bg: 'rgba(255, 255, 255, 0.86)',
  baseBg: '#f4f6fa',
  threshold: 4.5
});
const wcagFail = evaluateContrastPair({
  label: 'Low contrast gray on light',
  fg: '#9ca3af',
  bg: '#f4f6fa',
  threshold: 4.5
});

const badResult = runLoupeDomAudit(badDom);
const goodResult = runAntiAIDomAudit(goodDom);
const neonResult = runLoupeDomAudit(neonOnlyDom);
const deadLinkResult = runLoupeDomAudit(deadLinkDom);
const badInputResult = runLoupeDomAudit(badInputDom);

console.log('Test 1 (Caso IA DOM) - Incidencias detectadas:', badResult.totalIssues);
badResult.issues.forEach((i) => console.log(`  [${i.severity}] ${i.dimension}: ${i.reason}`));

if (badResult.passed !== false || badResult.criticalCount < 5) {
  console.error('FAIL: El caso con patrones de IA (incluyendo halo neón) debió ser rechazado con al menos 5 severidades críticas.');
  process.exit(1);
}

if (goodResult.passed !== true || goodResult.totalIssues !== 0) {
  console.error('FAIL: El caso limpio con sombras convexas/cóncavas, enlaces válidos e inputs limpios debió aprobar sin incidencias.');
  goodResult.issues.forEach((i) => console.error(`  [${i.severity}] ${i.dimension}: ${i.reason} (${i.snippet})`));
  process.exit(1);
}

if (
  neonResult.passed !== false ||
  neonResult.criticalCount !== 6 ||
  !neonResult.issues.every((i) => i.severity === 'CRITICAL_REJECT' && i.dimension === 'Anti-AI Design / Iluminación Física')
) {
  console.error('FAIL: Todos los halos neón imposibles debieron ser rechazados con CRITICAL_REJECT.');
  process.exit(1);
}

if (
  deadLinkResult.totalIssues !== 1 ||
  deadLinkResult.issues[0].severity !== 'HIGH' ||
  deadLinkResult.issues[0].dimension !== 'Anti-AI Design / Dead UI'
) {
  console.error('FAIL: Exactamente 1 enlace muerto href="#" debió reportarse con severidad HIGH.');
  process.exit(1);
}

if (badInputResult.totalIssues !== 3 || !badInputResult.issues.every((i) => i.dimension === 'Input UX / Captura de Datos')) {
  console.error('FAIL: Los 3 errores de Input UX (type="number" monetario y value destructivo en input/textarea) debieron detectarse.');
  console.error(badInputResult);
  process.exit(1);
}

if (
  badCssAudit.criticalCount !== 2 ||
  badCssAudit.highCount !== 3 ||
  goodCssAudit.totalIssues !== 0
) {
  console.error('FAIL: El auditor estático CSS debe detectar 100vh sin 100dvh, :hover sin @media, animaciones sin reduced-motion, glow neón y background-clip: text sin falsos positivos.');
  console.error({ badCssAudit, goodCssAudit });
  process.exit(1);
}

if (badHtmlAudit.criticalCount !== 1 || badHtmlAudit.highCount !== 3) {
  console.error('FAIL: El auditor estático HTML debió detectar emoji en H1 (1 CRITICAL) + input[type="number"], value destructivo y href="#" (3 HIGH).');
  console.error(badHtmlAudit);
  process.exit(1);
}

// orphan.html misses loupe-tokens.css, loupe-chrome.css, loupe-chrome.js + other.css duplicates #2563eb => 4 issues
if (driftAudit.totalIssues !== 4) {
  console.error('FAIL: El detector de deriva visual debió detectar falta de loupe-tokens.css, loupe-chrome.css, loupe-chrome.js y color hex duplicado fuera de :root.');
  console.error(driftAudit);
  process.exit(1);
}

if (!wcagPass.passed || wcagPass.level !== 'AAA' || wcagFail.passed !== false) {
  console.error('FAIL: El motor matemático WCAG 2.2 AA con composición alpha falló su verificación.');
  console.error({ wcagPass, wcagFail });
  process.exit(1);
}

// ============================================================================
// Casos 9–14: 6 reglas deterministas Anti-Slop (slop + limpio)
// ============================================================================

// Caso 9: no-colored-left-border (slop >= 3px cromático vs blockquote + 1px neutro limpio)
const slopLeftBorderCss = auditCssSource(
  `
  .order-card { border-left: 4px solid #3b82f6; }
  .alert-row { border-left: 3px solid var(--accent); }
  `,
  'slop-border.css',
  { checkReducedMotion: false }
);
const cleanLeftBorderCss = auditCssSource(
  `
  blockquote { border-left: 4px solid #2563eb; padding-left: 16px; }
  .news-timeline-item { border-left: 1px solid var(--border-hairline-strong); }
  .clean-card { border-left: 3px solid var(--border-hairline); }
  `,
  'clean-border.css',
  { checkReducedMotion: false }
);
if (
  slopLeftBorderCss.issues.filter((i) => i.rule === 'no-colored-left-border').length !== 2 ||
  cleanLeftBorderCss.totalIssues !== 0
) {
  console.error('FAIL (Caso 9): no-colored-left-border debe detectar bordes laterales cromáticos >= 3px sin falsos positivos en blockquote ni timelines neutros de 1px.');
  console.error({ slopLeftBorderCss, cleanLeftBorderCss });
  process.exit(1);
}

// Caso 10: no-layout-shift-media (CLS = 0 en img/video/iframe)
const slopMediaHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <img src="banner.jpg" alt="Banner" height="200" />
    <iframe src="https://example.com/map" title="Mapa"></iframe>
    <video src="demo.mp4"></video>
  </body></html>`,
  'slop-media.html'
);
const cleanMediaHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <img src="banner.jpg" alt="Banner" width="600" height="200" />
    <iframe src="https://example.com/map" title="Mapa" style="aspect-ratio: 16 / 9; width: 100%;"></iframe>
    <video src="demo.mp4" width="640" height="360"></video>
  </body></html>`,
  'clean-media.html'
);
if (
  slopMediaHtml.issues.filter((i) => i.rule === 'no-layout-shift-media').length !== 3 ||
  cleanMediaHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 10): no-layout-shift-media debe detectar img/video/iframe sin width+height ni aspect-ratio y aprobar los que reservan geometría.');
  console.error({ slopMediaHtml, cleanMediaHtml });
  process.exit(1);
}

// Caso 11: no-nested-modals (CRITICAL_REJECT)
const slopNestedModalHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <dialog open>
      <p>Editar envío</p>
      <dialog open><p>Confirmar eliminación</p></dialog>
      <button type="button" data-open-modal="confirm-dialog">Eliminar</button>
    </dialog>
  </body></html>`,
  'slop-modal.html'
);
const cleanModalHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <dialog open>
      <p>Editar envío</p>
      <div class="inline-confirm">
        <button type="button">Confirmar eliminación</button>
      </div>
    </dialog>
  </body></html>`,
  'clean-modal.html'
);
if (
  slopNestedModalHtml.criticalCount !== 2 ||
  !slopNestedModalHtml.issues.every((i) => i.rule === 'no-nested-modals') ||
  cleanModalHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 11): no-nested-modals debe rechazar con CRITICAL_REJECT modales anidados y disparadores de modal dentro de otro modal.');
  console.error({ slopNestedModalHtml, cleanModalHtml });
  process.exit(1);
}

// Caso 12: badge-exception-only (badges en filas normales vs solo en excepción)
const slopBadgesHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li>Pedido #101 <span class="status-badge">Delivered</span></li>
      <li>Pedido #102 <span class="status-badge">On time</span></li>
      <li>Pedido #103 <span class="status-badge">Active</span></li>
    </ul>
  </body></html>`,
  'slop-badges.html'
);
const cleanBadgesHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li><a href="/pedidos/101">Pedido #101 · Entregado</a></li>
      <li><a href="/pedidos/102">Pedido #102 · En ruta</a></li>
      <li><a href="/pedidos/103">Pedido #103 <span class="status-badge">Retrasado</span></a></li>
    </ul>
  </body></html>`,
  'clean-badges.html'
);
if (
  slopBadgesHtml.issues.filter((i) => i.rule === 'badge-exception-only').length !== 3 ||
  cleanBadgesHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 12): badge-exception-only debe señalar badges de estados normales y aprobar listas con badge únicamente en excepciones.');
  console.error({ slopBadgesHtml, cleanBadgesHtml });
  process.exit(1);
}

// Caso 13: full-row-clickable (enlace chico "Ver"/"View" vs fila completa clickeable)
const slopRowClickHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li><span>Factura #402</span> <a href="/facturas/402">Ver</a></li>
      <li><span>Factura #403</span> <button type="button">View</button></li>
    </ul>
  </body></html>`,
  'slop-row.html'
);
const cleanRowClickHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li><a class="full-row-link" href="/facturas/402"><span>Factura #402</span><span aria-hidden="true">›</span></a></li>
      <li><a class="full-row-link" href="/facturas/403"><span>Factura #403</span><span aria-hidden="true">›</span></a></li>
    </ul>
  </body></html>`,
  'clean-row.html'
);
if (
  slopRowClickHtml.issues.filter((i) => i.rule === 'full-row-clickable').length !== 2 ||
  cleanRowClickHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 13): full-row-clickable debe advertir filas con solo enlace genérico "Ver"/"View" y aprobar filas clickeables completas.');
  console.error({ slopRowClickHtml, cleanRowClickHtml });
  process.exit(1);
}

// Caso 14: plain-ui-copy (saludos de relleno y copy publicitario vs texto llano)
const slopCopyHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <p>Welcome back, Alex. Here's what's happening today.</p>
    <button type="button">Let's go!</button>
  </body></html>`,
  'slop-copy.html'
);
const cleanCopyHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <h1>Pedidos recientes</h1>
    <button type="button">Crear pedido</button>
  </body></html>`,
  'clean-copy.html'
);
if (
  slopCopyHtml.issues.filter((i) => i.rule === 'plain-ui-copy').length !== 3 ||
  cleanCopyHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 14): plain-ui-copy debe detectar saludos de relleno y copy publicitario en UI sin falsos positivos en copy llano.');
  console.error({ slopCopyHtml, cleanCopyHtml });
  process.exit(1);
}

// ============================================================================
// Casos 15–20: single-dom-nav, no-inline-literal-color, valid-label-for,
// listas anidadas, exclusión DOM [data-loupe-ignore="true"] y hook PostToolUse
// ============================================================================

// Caso 15: single-dom-nav
const slopDuplicateNavHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <header>
      <nav class="site-nav" aria-label="Navegación principal"><a href="#arquitectura">Arquitectura</a></nav>
    </header>
    <div id="mobile-drawer">
      <nav class="mobile-nav" aria-label="Navegación móvil"><a href="#arquitectura">Arquitectura</a></nav>
    </div>
  </body></html>`,
  'slop-dup-nav.html'
);
const slopHeaderTwoNavsHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <header>
      <nav><a href="#a">A</a></nav>
      <nav><a href="#b">B</a></nav>
    </header>
  </body></html>`,
  'slop-header-navs.html'
);
const cleanSingleNavHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <header>
      <nav id="primary-nav" class="site-nav" aria-label="Navegación principal"><a href="#arquitectura">Arquitectura</a></nav>
    </header>
    <main>
      <nav class="showcase-jump-bar" aria-label="Experimentos del laboratorio"><a href="#lab-1">Lab 1</a></nav>
      <nav aria-label="Breadcrumb"><a href="/">Inicio</a></nav>
    </main>
  </body></html>`,
  'clean-single-nav.html'
);
const slopNavDom = {
  querySelectorAll: (selector) => {
    if (selector === 'nav') {
      return [
        { tagName: 'NAV', className: 'site-nav', getAttribute: (k) => (k === 'aria-label' ? 'Navegación principal' : k === 'class' ? 'site-nav' : null) },
        { tagName: 'NAV', className: 'mobile-nav', getAttribute: (k) => (k === 'aria-label' ? 'Navegación móvil' : k === 'class' ? 'mobile-nav' : null) }
      ];
    }
    return [];
  },
  body: { innerText: 'Navegación duplicada.' }
};
const slopNavDomResult = runLoupeDomAudit(slopNavDom);
if (
  slopDuplicateNavHtml.criticalCount !== 1 ||
  slopDuplicateNavHtml.issues[0]?.rule !== 'single-dom-nav' ||
  slopHeaderTwoNavsHtml.criticalCount !== 1 ||
  slopHeaderTwoNavsHtml.issues[0]?.rule !== 'single-dom-nav' ||
  cleanSingleNavHtml.totalIssues !== 0 ||
  slopNavDomResult.criticalCount !== 1 ||
  slopNavDomResult.issues[0]?.rule !== 'single-dom-nav'
) {
  console.error('FAIL (Caso 15): single-dom-nav debe rechazar menús <nav> primarios duplicados y aprobar un único <nav> primario con jump-bar/breadcrumb.');
  console.error({ slopDuplicateNavHtml, slopHeaderTwoNavsHtml, cleanSingleNavHtml, slopNavDomResult });
  process.exit(1);
}

// Caso 16: no-inline-literal-color
const slopInlineColorHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <div style="color: #141518; padding: 8px;">Texto hex</div>
    <span style="background: rgba(37, 99, 235, 0.12);">Fondo rgba</span>
    <p style="border-color: rgb(20, 21, 24);">Borde rgb</p>
  </body></html>`,
  'slop-inline-color.html'
);
const cleanInlineColorHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <div style="color: var(--text-primary); background: var(--bg-surface);">Tokens semánticos</div>
    <svg style="fill: url(#abc123);"></svg>
    <!-- loupe-ignore-start -->
    <div style="color: #ff00ff; background: rgb(255, 0, 0);">Espécimen educativo ignorado</div>
    <!-- loupe-ignore-end -->
  </body></html>`,
  'clean-inline-color.html'
);
if (
  slopInlineColorHtml.issues.filter((i) => i.rule === 'no-inline-literal-color' && i.severity === 'HIGH').length !== 3 ||
  cleanInlineColorHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 16): no-inline-literal-color debe detectar #hex/rgb/rgba en style inline y aprobar var(--*), url(#id) y bloques ignorados.');
  console.error({ slopInlineColorHtml, cleanInlineColorHtml });
  process.exit(1);
}

// Caso 17: valid-label-for
const slopLabelForHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <label for="cmd-div">Instalar</label><div id="cmd-div">npm i</div>
    <label for="note-span">Nota</label><span id="note-span">Texto</span>
    <label for="sec-box">Sección</label><section id="sec-box"></section>
    <label for="para-box">Párrafo</label><p id="para-box">Hola</p>
    <label for="code-pre">Código</label><pre id="code-pre"><code>npm test</code></pre>
  </body></html>`,
  'slop-label-for.html'
);
const cleanLabelForHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <label for="user-email">Correo</label><input id="user-email" type="email" />
    <label for="user-notes">Notas</label><textarea id="user-notes"></textarea>
    <label for="user-theme">Tema</label><select id="user-theme"><option>Auto</option></select>
    <p class="install-label">Comando de instalación</p><div id="cmd-clean">npm i</div>
  </body></html>`,
  'clean-label-for.html'
);
if (
  slopLabelForHtml.issues.filter((i) => i.rule === 'valid-label-for' && i.severity === 'HIGH').length !== 5 ||
  cleanLabelForHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 17): valid-label-for debe detectar <label for> apuntando a elementos no etiquetables (div/span/section/p/pre) y aprobar controles válidos.');
  console.error({ slopLabelForHtml, cleanLabelForHtml });
  process.exit(1);
}

// Caso 18: Listas anidadas (<ul> dentro de <ol>)
const cleanNestedListHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ol class="release-timeline">
      <li>
        <h3>Loupe v1.0.0</h3>
        <ul>
          <li>Cabecera única en el DOM (&lt; 880px).</li>
          <li>Auditor WCAG y sincronía de tokens.</li>
        </ul>
      </li>
      <li>
        <h3>Arquitectura Optical Craft</h3>
        <ul>
          <li>Reglas deterministas Anti-Slop.</li>
          <li>Pase Sustractivo aplicado.</li>
        </ul>
      </li>
    </ol>
  </body></html>`,
  'clean-nested-list.html'
);
const slopNestedListHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ol>
      <li>
        <h3>Pedidos</h3>
        <ul>
          <li>#101 <span class="status-badge">Delivered</span></li>
          <li>#102 <span class="status-badge">On time</span></li>
          <li>#103 <span class="status-badge">Active</span></li>
        </ul>
      </li>
    </ol>
  </body></html>`,
  'slop-nested-list.html'
);
if (
  cleanNestedListHtml.totalIssues !== 0 ||
  slopNestedListHtml.issues.filter((i) => i.rule === 'badge-exception-only').length !== 3
) {
  console.error('FAIL (Caso 18): las listas anidadas (<ul> dentro de <ol>) no deben fallar en HTML limpio y deben detectar slop real en la lista interna.');
  console.error({ cleanNestedListHtml, slopNestedListHtml });
  process.exit(1);
}

// Caso 19: Exclusión DOM [data-loupe-ignore="true"] en bodyText + Reglas 1–18 y consistencia passed === (totalIssues === 0)
const ignoredAncestor = {
  dataset: { loupeIgnore: 'true' },
  getAttribute: (k) => (k === 'data-loupe-ignore' ? 'true' : null)
};
const withIgnoredParent = (node) => ({
  ...node,
  parentElement: ignoredAncestor,
  closest: (sel) => (sel === '[data-loupe-ignore="true"]' ? ignoredAncestor : null)
});

const ignoredSubtreeDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('h1')) {
      return [
        { tagName: 'H1', textContent: 'Loupe v1.0.0', dataset: {} },
        withIgnoredParent({ tagName: 'H4', textContent: 'Slop 🚀', dataset: { gradient: true, clip: 'text', transparent: true } })
      ];
    }
    if (selector.includes('.badge')) {
      return [withIgnoredParent({ tagName: 'SPAN', textContent: 'AI-Powered Platform' })];
    }
    if (selector === 'a') {
      return [
        withIgnoredParent(makeLink('javascript:void(0);', '<a href="javascript:void(0);">Vacío</a>')),
        withIgnoredParent(makeLink('#', '<a href="#">Dead</a>'))
      ];
    }
    if (selector.includes('generator')) {
      return [withIgnoredParent({ getAttribute: (a) => (a === 'content' ? 'Framer AI' : null) })];
    }
    if (selector.includes('.card .card')) {
      return [withIgnoredParent({ tagName: 'DIV', textContent: 'Nested card' })];
    }
    if (selector.includes('[data-glow]')) {
      return [withIgnoredParent({ tagName: 'DIV', style: { boxShadow: '0 0 30px rgba(99, 102, 241, 0.6)' }, dataset: {} })];
    }
    if (selector.includes('input')) {
      return [withIgnoredParent(makeInput('INPUT', { type: 'number', name: 'monto', value: 'Ej.: 20.000' }))];
    }
    if (selector === '[style]') {
      return [withIgnoredParent({ tagName: 'DIV', getAttribute: (k) => (k === 'style' ? 'color: #ff0000;' : null) })];
    }
    return [];
  },
  body: {
    innerText: 'Contenido limpio. Welcome back! solución integral type here...',
    cloneNode: () => {
      let stripped = false;
      return {
        querySelectorAll: () => [{ remove: () => { stripped = true; } }],
        get textContent() {
          return stripped ? 'Contenido limpio.' : 'Contenido limpio. Welcome back! solución integral type here...';
        }
      };
    }
  }
};
const ignoredDomResult = runLoupeDomAudit(ignoredSubtreeDom);
const highOnlyDomResult = runLoupeDomAudit(deadLinkDom);
if (
  ignoredDomResult.passed !== true ||
  ignoredDomResult.totalIssues !== 0 ||
  highOnlyDomResult.criticalCount !== 0 ||
  highOnlyDomResult.highCount !== 1 ||
  highOnlyDomResult.passed !== false ||
  highOnlyDomResult.totalIssues !== highOnlyDomResult.issues.length
) {
  console.error('FAIL (Caso 19): [data-loupe-ignore="true"] debe excluir bodyText y Reglas 1–18, y passed debe ser false siempre que totalIssues > 0.');
  console.error({ ignoredDomResult, highOnlyDomResult });
  process.exit(1);
}

// Caso 20: Hook post-tool-use.js respeta prefers-reduced-motion en hoja compartida loupe-tokens.css
const tmpHookDir = fs.mkdtempSync(path.join(os.tmpdir(), 'loupe-post-hook-v1-'));
try {
  const stylesDir = path.join(tmpHookDir, 'styles');
  fs.mkdirSync(stylesDir, { recursive: true });
  const tokenFile = path.join(stylesDir, 'loupe-tokens.css');
  const pageCss = path.join(stylesDir, 'showcase.css');
  fs.writeFileSync(
    tokenFile,
    '@media (prefers-reduced-motion: reduce) { * { transition-duration: 0.01ms !important; } }\n',
    'utf8'
  );
  fs.writeFileSync(
    pageCss,
    '.panel { transition: opacity 200ms ease; }\n',
    'utf8'
  );

  const hookWithSharedTokens = JSON.parse(
    execFileSync(process.execPath, ['scripts/hooks/post-tool-use.js'], {
      input: JSON.stringify({
        hookEventName: 'PostToolUse',
        cwd: tmpHookDir,
        toolCall: { id: 't-shared', name: 'replace_file_content', args: { TargetFile: pageCss } }
      }),
      encoding: 'utf8',
      timeout: 5000
    }).trim()
  );

  const soloDir = path.join(tmpHookDir, 'solo');
  fs.mkdirSync(soloDir, { recursive: true });
  const soloCss = path.join(soloDir, 'solo.css');
  fs.writeFileSync(soloCss, '.panel { transition: opacity 200ms ease; }\n', 'utf8');

  const hookWithoutSharedTokens = JSON.parse(
    execFileSync(process.execPath, ['scripts/hooks/post-tool-use.js'], {
      input: JSON.stringify({
        hookEventName: 'PostToolUse',
        cwd: soloDir,
        toolCall: { id: 't-solo', name: 'write_to_file', args: { TargetFile: soloCss } }
      }),
      encoding: 'utf8',
      timeout: 5000
    }).trim()
  );

  if (
    Object.keys(hookWithSharedTokens).length !== 0 ||
    typeof hookWithoutSharedTokens.overwriteResult !== 'string' ||
    !hookWithoutSharedTokens.overwriteResult.includes('prefers-reduced-motion')
  ) {
    console.error('FAIL (Caso 20): post-tool-use.js debe omitir falso positivo de reduced-motion cuando existe loupe-tokens.css con guardia, y reportarlo si no existe.');
    console.error({ hookWithSharedTokens, hookWithoutSharedTokens });
    process.exit(1);
  }
} finally {
  fs.rmSync(tmpHookDir, { recursive: true, force: true });
}

// ============================================================================
// Casos 21–24 (Loupe v1.0.0): audit-concentric, audit-tokens, paridad loupe-ignore
// y modo incremental audit-files.js --changed
// ============================================================================

// Caso 21: audit-concentric (dirty vs clean + pill/circle/ignore exemptions)
const dirtyPair = checkConcentricPair({ outerRadius: 24, padding: 12, innerRadius: 20, outerWidth: 320, outerHeight: 200, innerWidth: 296, innerHeight: 176 });
const cleanExactPair = checkConcentricPair({ outerRadius: 24, padding: 12, innerRadius: 12, outerWidth: 320, outerHeight: 200, innerWidth: 296, innerHeight: 176 });
const cleanTolerancePair = checkConcentricPair({ outerRadius: 24, padding: 12, innerRadius: 14, outerWidth: 320, outerHeight: 200, innerWidth: 296, innerHeight: 176 });
const pillExemptPair = checkConcentricPair({ outerRadius: 24, padding: 12, innerRadius: 999, outerWidth: 320, outerHeight: 200, innerWidth: 120, innerHeight: 44 });
const circleExemptPair = checkConcentricPair({ outerRadius: 24, padding: 12, innerRadius: 24, outerWidth: 320, outerHeight: 200, innerWidth: 48, innerHeight: 48 });

const badConcentricParent = {
  tagName: 'DIV',
  style: { borderTopLeftRadius: '24px', paddingTop: '12px', paddingRight: '12px', paddingBottom: '12px', paddingLeft: '12px' },
  getBoundingClientRect: () => ({ width: 320, height: 180 })
};
const badConcentricChild = {
  tagName: 'ARTICLE',
  parentElement: badConcentricParent,
  style: { borderTopLeftRadius: '22px' },
  getBoundingClientRect: () => ({ width: 296, height: 156 })
};
const goodConcentricChild = {
  tagName: 'ARTICLE',
  parentElement: badConcentricParent,
  style: { borderTopLeftRadius: '12px' },
  getBoundingClientRect: () => ({ width: 296, height: 156 })
};
const ignoredConcentricChild = withIgnoredParent({
  tagName: 'ARTICLE',
  parentElement: badConcentricParent,
  style: { borderTopLeftRadius: '22px' },
  getBoundingClientRect: () => ({ width: 296, height: 156 })
});

const badConcentricDom = {
  querySelectorAll: (sel) => (sel === '*' ? [badConcentricParent, badConcentricChild, ignoredConcentricChild] : []),
  body: { innerText: 'Tarjetas concéntricas.' }
};
const goodConcentricDom = {
  querySelectorAll: (sel) => (sel === '*' ? [badConcentricParent, goodConcentricChild] : []),
  body: { innerText: 'Tarjetas concéntricas.' }
};

const badConcentricRes = runLoupeDomAudit(badConcentricDom);
const goodConcentricRes = runLoupeDomAudit(goodConcentricDom);
const directConcentricIssues = auditConcentricRadii(badConcentricDom);

if (
  dirtyPair.passed !== false ||
  dirtyPair.expectedRadius !== 12 ||
  cleanExactPair.passed !== true ||
  cleanTolerancePair.passed !== true ||
  pillExemptPair.skipped !== true ||
  circleExemptPair.skipped !== true ||
  badConcentricRes.highCount !== 1 ||
  badConcentricRes.issues[0]?.rule !== 'audit-concentric' ||
  directConcentricIssues.length !== 1 ||
  goodConcentricRes.totalIssues !== 0
) {
  console.error('FAIL (Caso 21): audit-concentric debe rechazar radios no concéntricos fuera de tolerancia ±2px y aprobar radios válidos, pills, círculos y nodos ignorados.');
  console.error({ dirtyPair, cleanExactPair, cleanTolerancePair, pillExemptPair, circleExemptPair, badConcentricRes, goodConcentricRes });
  process.exit(1);
}

// Caso 22: audit-tokens (clean synced 3-way palette vs dirty drifted palette + real repo check)
const tmpTokensDir = fs.mkdtempSync(path.join(os.tmpdir(), 'loupe-tokens-test-'));
try {
  const tokensCss = path.join(tmpTokensDir, 'loupe-tokens.css');
  const themeJson = path.join(tmpTokensDir, 'theme.json');
  const lightTheme = path.join(tmpTokensDir, 'loupe-optical-light.json');
  const darkTheme = path.join(tmpTokensDir, 'loupe-optical-dark.json');

  fs.writeFileSync(
    tokensCss,
    `
    :root, [data-theme="light"] {
      --bg-main: #ecf1f6;
      --bg-surface-solid: #f7f9fc;
      --text-primary: #101522;
      --text-secondary: #465164;
      --text-tertiary: #556277;
      --accent: #1d5ce6;
      --success-solid: #116932;
      --danger-solid: #b91c1c;
      --warning-solid: #9a4408;
    }
    [data-theme="dark"] {
      --bg-main: #090c12;
      --text-primary: #f2f6fa;
      --text-secondary: #a4b1c4;
      --text-tertiary: #8b99af;
      --accent: #5ea0ff;
      --success-solid: #4ade80;
      --danger-solid: #f87171;
      --warning-solid: #fbbf24;
    }
    `,
    'utf8'
  );

  const syncedWp = {
    version: 3,
    settings: {
      color: {
        palette: [
          { slug: 'surface-primary', color: '#ECF1F6' },
          { slug: 'surface-secondary', color: '#F7F9FC' },
          { slug: 'ink-primary', color: '#101522' },
          { slug: 'ink-secondary', color: '#465164' },
          { slug: 'ink-tertiary', color: '#556277' },
          { slug: 'brand-accent', color: '#1D5CE6' },
          { slug: 'status-success', color: '#116932' },
          { slug: 'status-danger', color: '#B91C1C' },
          { slug: 'status-warning', color: '#9A4408' },
          { slug: 'surface-dark', color: '#090C12' },
          { slug: 'brand-accent-dark', color: '#5EA0FF' }
        ]
      }
    }
  };
  fs.writeFileSync(themeJson, JSON.stringify(syncedWp, null, 2), 'utf8');

  fs.writeFileSync(
    lightTheme,
    JSON.stringify({
      name: 'Loupe Industrial Ice-Glass (Light)',
      light: true,
      colors: {
        bg: '#ecf1f6',
        fg: '#101522',
        secondary: '#465164',
        muted: '#556277',
        accent: '#1d5ce6',
        addFg: '#116932',
        removeFg: '#b91c1c',
        warning: '#9a4408'
      }
    }),
    'utf8'
  );

  fs.writeFileSync(
    darkTheme,
    JSON.stringify({
      name: 'Loupe Industrial Ice-Glass (Dark)',
      light: false,
      colors: {
        bg: '#090c12',
        fg: '#f2f6fa',
        secondary: '#a4b1c4',
        muted: '#8b99af',
        accent: '#5ea0ff',
        addFg: '#4ade80',
        removeFg: '#f87171',
        warning: '#fbbf24'
      }
    }),
    'utf8'
  );

  const cleanTokenSync = auditTokenSync({
    tokensCssPath: tokensCss,
    themeJsonPath: themeJson,
    lightThemePath: lightTheme,
    darkThemePath: darkTheme
  });

  // Introduce 2 deliberate drifts (light accent in theme.json & dark warning in darkTheme)
  const driftedWp = JSON.parse(JSON.stringify(syncedWp));
  driftedWp.settings.color.palette.find((p) => p.slug === 'brand-accent').color = '#1D4ED8';
  const driftedThemeJson = path.join(tmpTokensDir, 'theme-dirty.json');
  fs.writeFileSync(driftedThemeJson, JSON.stringify(driftedWp, null, 2), 'utf8');

  const driftedDark = JSON.parse(fs.readFileSync(darkTheme, 'utf8'));
  driftedDark.colors.warning = '#f59e0b';
  const driftedDarkPath = path.join(tmpTokensDir, 'dark-dirty.json');
  fs.writeFileSync(driftedDarkPath, JSON.stringify(driftedDark), 'utf8');

  const dirtyTokenSync = auditTokenSync({
    tokensCssPath: tokensCss,
    themeJsonPath: driftedThemeJson,
    lightThemePath: lightTheme,
    darkThemePath: driftedDarkPath
  });

  if (
    cleanTokenSync.passed !== true ||
    cleanTokenSync.mismatchCount !== 0 ||
    cleanTokenSync.totalChecks !== 17 ||
    dirtyTokenSync.passed !== false ||
    dirtyTokenSync.mismatchCount !== 2
  ) {
    console.error('FAIL (Caso 22): audit-tokens debe aprobar paletas sincronizadas (17/17) y detectar exactamente las discrepancias en paletas con deriva.');
    console.error({ cleanTokenSync, dirtyTokenSync });
    process.exit(1);
  }

  // Real repo verification when all 4 canonical Loupe sources are present
  if (
    fs.existsSync('styles/loupe-tokens.css') &&
    fs.existsSync('configs/theme.json') &&
    fs.existsSync('themes/loupe-optical-light.json') &&
    fs.existsSync('themes/loupe-optical-dark.json')
  ) {
    const repoTokenSync = auditTokenSync();
    if (!repoTokenSync.passed) {
      console.error('FAIL (Caso 22 · repo real): discrepancia en los tokens canónicos del repositorio.');
      console.error(repoTokenSync.mismatches);
      process.exit(1);
    }
  }
} finally {
  fs.rmSync(tmpTokensDir, { recursive: true, force: true });
}

// Caso 23: Paridad 100% de marcadores loupe-ignore (HTML, CSS, Live DOM y PostToolUse)
const parityHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <h1>Panel limpio</h1>
    <!-- loupe-ignore -->
    <div style="color: #ff00ff;"><a href="#">Dead ignored</a></div>
    <div data-loupe-ignore="true">
      <div class="inner-nested">
        <h4 style="background-clip: text;">Emoji 🚀</h4>
        <img src="x.png" alt="Sin dimensiones" />
        <p>Welcome back!</p>
      </div>
    </div>
    <!-- loupe-ignore-start -->
    <a href="javascript:void(0);">Bloque ignorado</a>
    <!-- loupe-ignore-end -->
  </body></html>`,
  'parity-clean.html'
);

const parityCss = auditCssSource(
  `
  /* loupe-ignore */
  .one-line-specimen { box-shadow: 0 0 30px rgba(99, 102, 241, 0.7); }
  /* loupe-ignore-start */
  .block-specimen:hover { box-shadow: 0 0 30px #00ffff; border-left: 4px solid #3b82f6; }
  /* loupe-ignore-end */
  .clean-box { box-shadow: 0 4px 12px rgba(20, 21, 24, 0.08); }
  `,
  'parity-clean.css',
  { checkReducedMotion: false }
);

const commentIgnoredNode = {
  tagName: 'H1',
  textContent: 'Titular con 🚀 ignorado por comentario',
  dataset: {},
  previousSibling: { nodeType: 8, nodeValue: ' loupe-ignore ' }
};
const parityDom = runLoupeDomAudit({
  querySelectorAll: (sel) => (sel.includes('h1') ? [commentIgnoredNode] : []),
  body: { innerText: 'Texto limpio.' }
});

const tmpParityDir = fs.mkdtempSync(path.join(os.tmpdir(), 'loupe-parity-hook-'));
try {
  const ignoredHtmlFile = path.join(tmpParityDir, 'ignored.html');
  fs.writeFileSync(
    ignoredHtmlFile,
    `<!doctype html><html><body>
      <!-- loupe-ignore -->
      <a href="#">Ignored link</a>
      <section data-loupe-ignore="true"><div style="color: #ff00ff;">Specimen</div></section>
    </body></html>`,
    'utf8'
  );
  const hookIgnoredHtml = JSON.parse(
    execFileSync(process.execPath, ['scripts/hooks/post-tool-use.js'], {
      input: JSON.stringify({
        hookEventName: 'PostToolUse',
        cwd: tmpParityDir,
        toolCall: { id: 't-parity-html', name: 'write_to_file', args: { TargetFile: ignoredHtmlFile } }
      }),
      encoding: 'utf8',
      timeout: 5000
    }).trim()
  );

  const ignoredCssFile = path.join(tmpParityDir, 'ignored.css');
  fs.writeFileSync(
    ignoredCssFile,
    '/* loupe-ignore */\n.demo { box-shadow: 0 0 32px rgba(99, 102, 241, 0.7); }\n',
    'utf8'
  );
  const hookIgnoredCss = JSON.parse(
    execFileSync(process.execPath, ['scripts/hooks/post-tool-use.js'], {
      input: JSON.stringify({
        hookEventName: 'PostToolUse',
        cwd: tmpParityDir,
        toolCall: { id: 't-parity-css', name: 'write_to_file', args: { TargetFile: ignoredCssFile } }
      }),
      encoding: 'utf8',
      timeout: 5000
    }).trim()
  );

  if (
    parityHtml.totalIssues !== 0 ||
    parityCss.totalIssues !== 0 ||
    parityDom.totalIssues !== 0 ||
    Object.keys(hookIgnoredHtml).length !== 0 ||
    Object.keys(hookIgnoredCss).length !== 0
  ) {
    console.error('FAIL (Caso 23): los marcadores <!-- loupe-ignore -->, /* loupe-ignore-start */ y data-loupe-ignore="true" deben tener paridad 100% entre HTML, CSS, DOM y PostToolUse.');
    console.error({ parityHtml, parityCss, parityDom, hookIgnoredHtml, hookIgnoredCss });
    process.exit(1);
  }
} finally {
  fs.rmSync(tmpParityDir, { recursive: true, force: true });
}

// Caso 24: Smoke test CLI de audit-files.js --changed en repositorio git temporal
const auditFilesScript = path.resolve('scripts/audit-files.js');
const tmpGitDir = fs.mkdtempSync(path.join(os.tmpdir(), 'loupe-changed-cli-'));
try {
  execFileSync('git', ['init', '-b', 'main'], { cwd: tmpGitDir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.email', 'test@loupe.local'], { cwd: tmpGitDir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.name', 'Loupe Test'], { cwd: tmpGitDir, stdio: 'ignore' });

  fs.writeFileSync(path.join(tmpGitDir, 'index.html'), '<!doctype html><html><body><h1>Inicio</h1></body></html>\n', 'utf8');
  execFileSync('git', ['add', '.'], { cwd: tmpGitDir, stdio: 'ignore' });
  execFileSync('git', ['commit', '-m', 'init'], { cwd: tmpGitDir, stdio: 'ignore' });

  // 24a. Clean repo -> 0 changed HTML/CSS files
  const cleanRun = spawnSync(process.execPath, [auditFilesScript, '--changed', '--json'], {
    cwd: tmpGitDir,
    encoding: 'utf8'
  });
  const cleanJson = JSON.parse(cleanRun.stdout.trim());

  // 24b. Dirty untracked HTML file -> exit 1 & flags violation
  fs.writeFileSync(
    path.join(tmpGitDir, 'dirty.html'),
    '<!doctype html><html><body><h1>Slop 🚀</h1><a href="#">Dead</a></body></html>\n',
    'utf8'
  );
  const dirtyRun = spawnSync(process.execPath, [auditFilesScript, '--changed', '--json'], {
    cwd: tmpGitDir,
    encoding: 'utf8'
  });
  const dirtyJson = JSON.parse(dirtyRun.stdout.trim());

  // 24c. Fix dirty HTML -> exit 0 & 1 HTML file scanned
  fs.writeFileSync(
    path.join(tmpGitDir, 'dirty.html'),
    '<!doctype html><html><body><h1>Limpio</h1><a href="/dest">Destino</a></body></html>\n',
    'utf8'
  );
  const fixedRun = spawnSync(process.execPath, [auditFilesScript, '--changed', '--json'], {
    cwd: tmpGitDir,
    encoding: 'utf8'
  });
  const fixedJson = JSON.parse(fixedRun.stdout.trim());

  if (
    cleanRun.status !== 0 ||
    cleanJson.filesScanned.html !== 0 ||
    cleanJson.filesScanned.css !== 0 ||
    dirtyRun.status !== 1 ||
    dirtyJson.passed !== false ||
    dirtyJson.filesScanned.html !== 1 ||
    fixedRun.status !== 0 ||
    fixedJson.passed !== true ||
    fixedJson.filesScanned.html !== 1
  ) {
    console.error('FAIL (Caso 24): audit-files.js --changed falló el smoke test incremental en git.');
    console.error({ cleanStatus: cleanRun.status, cleanJson, dirtyStatus: dirtyRun.status, dirtyJson, fixedStatus: fixedRun.status, fixedJson });
    process.exit(1);
  }
} finally {
  fs.rmSync(tmpGitDir, { recursive: true, force: true });
}

// ============================================================================
// Casos 25–26 (Loupe v1.1.0): Industrial Ice-Glass & Liquid Lens Motion
// (blur-budget CSS + DOM y no-layout-morph-transition)
// ============================================================================

// Caso 25: blur-budget (CSS > 10 active blur rules + DOM > 10 visible blur nodes vs clean <= 10)
const dirtyBlurCssSource = Array.from(
  { length: 12 },
  (_, idx) => `.ice-layer-${idx + 1} { backdrop-filter: blur(18px) saturate(160%); }`
).join('\n');
const dirtyBlurCss = auditCssSource(dirtyBlurCssSource, 'dirty-blur.css', { checkReducedMotion: false });

const cleanBlurCssSource = `
  ${Array.from(
    { length: 10 },
    (_, idx) =>
      `.ice-panel-${idx + 1} { -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); }`
  ).join('\n  ')}
  .solid-reset-1 { backdrop-filter: none; -webkit-backdrop-filter: none; }
  .solid-reset-2 { backdrop-filter: none; }
  @media (prefers-reduced-transparency: reduce) {
    .reduced-1 { backdrop-filter: blur(4px); }
    .reduced-2 { backdrop-filter: blur(2px); }
  }
  /* loupe-ignore-start */
  .ignored-specimen-1 { backdrop-filter: blur(24px); }
  .ignored-specimen-2 { backdrop-filter: blur(24px); }
  /* loupe-ignore-end */
`;
const cleanBlurCss = auditCssSource(cleanBlurCssSource, 'clean-blur.css', { checkReducedMotion: false });

const makeBlurDomNode = (overrides = {}) => ({
  tagName: 'DIV',
  style: { backdropFilter: 'blur(18px) saturate(160%)', ...(overrides.style || {}) },
  dataset: overrides.dataset || {},
  hidden: overrides.hidden || false,
  inert: overrides.inert || false,
  getAttribute: (k) => (overrides.attrs && overrides.attrs[k] !== undefined ? overrides.attrs[k] : null)
});

const dirtyBlurDom = {
  querySelectorAll: (sel) =>
    sel === '*' ? Array.from({ length: 11 }, () => makeBlurDomNode()) : [],
  body: { innerText: 'Superficies glass.' }
};

const cleanBlurDom = {
  querySelectorAll: (sel) =>
    sel === '*'
      ? [
          ...Array.from({ length: 10 }, () => makeBlurDomNode()),
          makeBlurDomNode({ style: { display: 'none' } }),
          makeBlurDomNode({ style: { visibility: 'hidden' } }),
          makeBlurDomNode({ inert: true }),
          makeBlurDomNode({ hidden: true }),
          makeBlurDomNode({ attrs: { 'aria-hidden': 'true' } }),
          withIgnoredParent(makeBlurDomNode())
        ]
      : [],
  body: { innerText: 'Superficies glass dentro de presupuesto.' }
};

const dirtyBlurDomRes = runLoupeDomAudit(dirtyBlurDom);
const cleanBlurDomRes = runLoupeDomAudit(cleanBlurDom);

if (
  dirtyBlurCss.passed !== false ||
  dirtyBlurCss.activeBlurRuleCount !== 12 ||
  dirtyBlurCss.issues.filter((i) => i.rule === 'blur-budget' && i.severity === 'HIGH').length !== 1 ||
  cleanBlurCss.passed !== true ||
  cleanBlurCss.activeBlurRuleCount !== 10 ||
  cleanBlurCss.totalIssues !== 0 ||
  dirtyBlurDomRes.passed !== false ||
  dirtyBlurDomRes.visibleBlurCount !== 11 ||
  dirtyBlurDomRes.issues.filter((i) => i.rule === 'blur-budget' && i.severity === 'HIGH').length !== 1 ||
  cleanBlurDomRes.passed !== true ||
  cleanBlurDomRes.visibleBlurCount !== 10 ||
  cleanBlurDomRes.totalIssues !== 0
) {
  console.error('FAIL (Caso 25): blur-budget debe rechazar > 10 reglas CSS / nodos DOM visibles con backdrop-filter: blur y aprobar <= 10 (deduplicando -webkit-, excluyendo none, reduced-transparency, nodos ocultos/inert e ignorados).');
  console.error({ dirtyBlurCss, cleanBlurCss, dirtyBlurDomRes, cleanBlurDomRes });
  process.exit(1);
}

// Caso 26: no-layout-morph-transition (prohibido animar width/height en morph/menu/popover/pill/lens/drawer/toast/dropdown)
const dirtyMorphCss = auditCssSource(
  `
  .morph-menu { transition: width 280ms ease, height 280ms ease; }
  .action-toast { transition-property: max-height, opacity; }
  .lens-popover { transition: min-width 220ms ease; }
  `,
  'dirty-morph.css',
  { checkReducedMotion: false }
);

const cleanMorphCss = auditCssSource(
  `
  .morph-menu {
    transition: transform 280ms var(--spring-snappy), clip-path 280ms var(--spring-snappy), opacity 200ms ease;
  }
  .dynamic-pill {
    transition: stroke-width 180ms ease, border-width 180ms ease, opacity 200ms ease;
  }
  .progress-thin-fill {
    transition: width 240ms var(--spring-snappy);
  }
  /* loupe-ignore-start */
  .morph-menu-specimen { transition: width 280ms ease, height 280ms ease; }
  /* loupe-ignore-end */
  `,
  'clean-morph.css',
  { checkReducedMotion: false }
);

if (
  dirtyMorphCss.passed !== false ||
  dirtyMorphCss.issues.filter((i) => i.rule === 'no-layout-morph-transition' && i.severity === 'HIGH').length !== 3 ||
  cleanMorphCss.passed !== true ||
  cleanMorphCss.totalIssues !== 0
) {
  console.error('FAIL (Caso 26): no-layout-morph-transition debe detectar transiciones de width/height/min-*/max-* en morph/menu/popover/pill/lens/drawer/toast/dropdown y aprobar transform/clip-path/stroke-width/border-width/ignorados.');
  console.error({ dirtyMorphCss, cleanMorphCss });
  process.exit(1);
}

// Caso 27: Integridad del catálogo offline Animation Handbook (MIT, 208 técnicas en 7 categorías)
const catStats = getCatalogStats();
const uniqueSlugs = new Set(ANIMATION_CATALOG.map((item) => item.slug));
const validTiers = new Set(['approved', 'calibrate', 'blocked']);
const invalidAlt = ANIMATION_CATALOG.find((item) => {
  if (!item.alt) return false;
  const altItem = getAnimationBySlug(item.alt);
  return !altItem || altItem.tier === 'blocked';
});
const missingRuleNote = ANIMATION_CATALOG.find((item) => !getRuleNote(item.rule, 'en') || !getRuleNote(item.rule, 'es'));
const blockedPromptEn = buildLoupeAnimationPrompt('spotlight-hover', 'en');
const approvedPromptEs = buildLoupeAnimationPrompt('button-press-scale', 'es');
const nativeList = queryAnimations({ hasPrimitive: true });

if (
  catStats.total !== 208 ||
  uniqueSlugs.size !== 208 ||
  HANDBOOK_CATEGORIES.length !== 7 ||
  ANIMATION_CATALOG.some((item) => !validTiers.has(item.tier) || !item.demoUrl.startsWith('https://')) ||
  catStats.byTier.approved + catStats.byTier.calibrate + catStats.byTier.blocked !== 208 ||
  catStats.byTier.blocked < 20 ||
  nativeList.length < 15 ||
  Boolean(invalidAlt) ||
  Boolean(missingRuleNote) ||
  !blockedPromptEn.includes('Do not implement') ||
  !approvedPromptEs.includes('scripts/loupe-motion.js#attachTactilePress')
) {
  console.error('FAIL (Caso 27): scripts/animation-catalog.js debe indexar las 208 técnicas únicas en 7 categorías con tiers válidos, notas EN/ES, alternativas no bloqueadas y generador de prompts calibrado.');
  console.error({ catStats, uniqueSlugs: uniqueSlugs.size, invalidAlt, missingRuleNote });
  process.exit(1);
}

// Caso 28: Primitivas zero-dependency de scripts/loupe-motion.js (compositor-only, pointercancel, blur y reduced-motion)
function makeMockMotionEl(rect = { left: 0, top: 0, width: 100, height: 44 }) {
  const listeners = new Map();
  const classes = new Set();
  const attrs = new Map();
  const animateCalls = [];
  let currentRect = { ...rect };
  return {
    style: {},
    textContent: '',
    dataset: {},
    inert: false,
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    removeAttribute: (k) => attrs.delete(k),
    classList: {
      add: (...cls) => cls.forEach((c) => classes.add(c)),
      remove: (...cls) => cls.forEach((c) => classes.delete(c)),
      toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
      contains: (c) => classes.has(c)
    },
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener: (type, fn) => listeners.get(type)?.delete(fn),
    dispatch: (type, evt = {}) => {
      for (const fn of listeners.get(type) || []) fn(evt);
    },
    listenerCount: () => Array.from(listeners.values()).reduce((sum, s) => sum + s.size, 0),
    getBoundingClientRect: () => currentRect,
    setRect: (next) => {
      currentRect = { ...currentRect, ...next };
    },
    animate: (keyframes, opts) => {
      animateCalls.push({ keyframes, opts });
      return { cancel() {} };
    },
    animateCalls
  };
}

const pressEl = makeMockMotionEl();
const pressCtrl = attachTactilePress(pressEl);
pressEl.dispatch('pointerdown', { button: 0, pointerId: 1 });
const pressedAfterDown = pressEl.classList.contains('is-pressed') && pressCtrl.isPressed() === true;
pressEl.dispatch('pointercancel', { pointerId: 1 });
const releasedAfterCancel = !pressEl.classList.contains('is-pressed') && pressCtrl.isPressed() === false;
pressEl.dispatch('keydown', { key: 'Enter', repeat: false });
const pressedAfterKey = pressCtrl.isPressed() === true;
pressEl.dispatch('blur');
const releasedAfterBlur = pressCtrl.isPressed() === false;
pressCtrl.destroy();
const pressCleaned = pressEl.listenerCount() === 0;

const flipEl = makeMockMotionEl({ left: 0, top: 0, width: 120, height: 48 });
const flipRes = runFlipTransition(
  [flipEl],
  () => flipEl.setRect({ left: 160, top: 20 }),
  { reducedMotion: false }
);
const flipReducedRes = runFlipTransition(
  [flipEl],
  () => flipEl.setRect({ left: 0, top: 0 }),
  { reducedMotion: true }
);

const counterEl = makeMockMotionEl();
animateCounter(counterEl, { from: 0, to: 208, suffix: ' tech', reducedMotion: true });

const shakeEl = makeMockMotionEl();
const shakeAnim = triggerErrorShake(shakeEl, { distance: 6, reducedMotion: false });
const shakeReduced = triggerErrorShake(shakeEl, { distance: 6, reducedMotion: true });

let swipeViaKeyboard = false;
const swipeEl = makeMockMotionEl();
const swipeCtrl = attachSwipeDismiss(swipeEl, {
  onDismiss: ({ viaKeyboard }) => {
    swipeViaKeyboard = Boolean(viaKeyboard);
  }
});
swipeEl.dispatch('keydown', { key: 'Delete', preventDefault() {} });
const swipeDismissedCleanly =
  swipeViaKeyboard === true &&
  swipeEl.getAttribute('aria-hidden') === 'true' &&
  swipeEl.inert === true;
swipeCtrl.reset();
const swipeRestoredCleanly =
  swipeEl.getAttribute('aria-hidden') === null &&
  swipeEl.inert === false;
swipeCtrl.destroy();
const swipeCleaned = swipeEl.listenerCount() === 0;

// Rapid double-click copy morph test
const prevNavigator = global.navigator;
Object.defineProperty(global, 'navigator', {
  configurable: true,
  value: { clipboard: { writeText: async () => {} } }
});
const copyBtnEl = makeMockMotionEl();
copyBtnEl.textContent = 'Copy Loupe prompt';
const copyCtrl = attachCopyMorph(copyBtnEl, {
  getText: () => 'prompt text',
  getCopiedLabel: () => 'Copied',
  getDefaultLabel: () => 'Copy Loupe prompt',
  duration: 25
});
copyBtnEl.dispatch('click');
await new Promise((r) => setTimeout(r, 5));
copyBtnEl.dispatch('click');
await new Promise((r) => setTimeout(r, 45));
const copyRestoredAfterDoubleClick =
  copyBtnEl.textContent === 'Copy Loupe prompt' && !copyBtnEl.classList.contains('is-copied');
copyCtrl.destroy();
const copyCleaned = copyBtnEl.listenerCount() === 0;
Object.defineProperty(global, 'navigator', { configurable: true, value: prevNavigator });

if (
  !pressedAfterDown ||
  !releasedAfterCancel ||
  !pressedAfterKey ||
  !releasedAfterBlur ||
  !pressCleaned ||
  flipRes.animations.length !== 1 ||
  flipEl.animateCalls.length !== 1 ||
  !String(flipEl.animateCalls[0].keyframes[0].transform).includes('translate3d(-160.00px, -20.00px, 0)') ||
  flipReducedRes.animations.length !== 0 ||
  counterEl.textContent !== '208 tech' ||
  !shakeAnim ||
  shakeReduced !== null ||
  !swipeDismissedCleanly ||
  !swipeRestoredCleanly ||
  !swipeCleaned ||
  !copyRestoredAfterDoubleClick ||
  !copyCleaned
) {
  console.error('FAIL (Caso 28): scripts/loupe-motion.js debe gestionar pointercancel/blur, FLIP solo compositor, animateCounter, triggerErrorShake, attachSwipeDismiss (aria-hidden/inert) y attachCopyMorph (doble clic) respetando prefers-reduced-motion.');
  process.exit(1);
}

console.log('\n✓ Test Suite de Loupe v1.1.0 superada (28/28 bloques): Anti-AI DOM, Input UX, CSS/HTML estático, deriva visual, WCAG 2.2 AA, Anti-Slop, single-dom-nav, no-inline-literal-color, valid-label-for, listas anidadas, audit-concentric, audit-tokens (3-way sync), paridad loupe-ignore (HTML/CSS/DOM/PostToolUse), audit-files --changed, blur-budget, no-layout-morph-transition, Animation Handbook Catalog (208) y Loupe Motion Primitives.');
