/**
 * Test Suite de Validación para el Auditor Anti-Slop de WebAtelier (v3.1.0)
 * Valida:
 *  - Huellas de IA en DOM (degradados en titulares, emojis, badges AI-Powered, halos neón, Dead UI href="#")
 *  - Input UX (input[type="number"] en montos/cantidades y value usado como placeholder destructivo)
 *  - Auditor estático CSS (100vh sin 100dvh, :hover sin @media (hover: hover), animaciones sin prefers-reduced-motion, glow neón)
 *  - Auditor estático HTML y detector de deriva visual entre páginas
 *  - Motor matemático WCAG 2.2 AA con composición alpha
 *  - 6 reglas Anti-Slop v3.0 + reglas Craft Revamp v3.1 (single-dom-nav, no-inline-literal-color, valid-label-for,
 *    listas anidadas, exclusión DOM [data-audit-ignore="true"] en bodyText/Reglas 1-9, consistencia passed/totalIssues
 *    y post-tool-use.js con hoja de tokens compartida)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  auditCrossPageVisualDrift,
  auditCssSource,
  auditHtmlSource,
  runAntiAiAndQualityAudit
} from './anti-ai-dom-auditor.js';
import { evaluateContrastPair } from './lib/wcag-contrast.js';

global.window = {
  getComputedStyle: (el) => ({
    backgroundImage: el.dataset && el.dataset.gradient ? 'linear-gradient(to right, #6366f1, #a855f7)' : 'none',
    webkitBackgroundClip: (el.dataset && el.dataset.clip) || 'initial',
    backgroundClip: (el.dataset && el.dataset.clip) || 'initial',
    webkitTextFillColor: el.dataset && el.dataset.transparent ? 'transparent' : 'currentColor',
    boxShadow: (el.style && el.style.boxShadow) || (el.dataset && el.dataset.boxShadow) || 'none'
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

// Caso 2: Código limpio con principios Apple Design, Optical Craft & Luminous Glass
const goodDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('h1')) {
      return [
        { tagName: 'H1', textContent: 'Arquitectura y Precisión Digital', dataset: {} },
        { tagName: 'H2', textContent: 'Diseño estructurado y sin artificios', dataset: {} }
      ];
    }
    if (selector.includes('.badge')) {
      return [{ tagName: 'SPAN', textContent: 'Versión 2.8.0' }];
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

// Caso 5 (v2.8.0): Input UX — type="number" en monto y value destructivo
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

// Caso 6 (v2.8.0): Auditor estático CSS (100vh sin 100dvh, :hover sin @media, animaciones sin reduced-motion)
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

// Caso 7 (v2.8.0): Auditor estático HTML + Deriva Visual entre páginas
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
    { file: 'index.html', linkedStylesheets: ['styles/anti-ai-reset-and-tokens.css', 'styles/landing.css'] },
    { file: 'orphan.html', linkedStylesheets: ['styles/other.css'] }
  ],
  cssFiles: [
    { file: 'styles/anti-ai-reset-and-tokens.css', content: ':root { --accent: #2563eb; }' },
    { file: 'styles/other.css', content: '.cta { color: #2563eb; }' }
  ]
});

// Caso 8 (v2.8.0): Contraste WCAG 2.2 AA con composición alpha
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

const badResult = runAntiAiAndQualityAudit(badDom);
const goodResult = runAntiAiAndQualityAudit(goodDom);
const neonResult = runAntiAiAndQualityAudit(neonOnlyDom);
const deadLinkResult = runAntiAiAndQualityAudit(deadLinkDom);
const badInputResult = runAntiAiAndQualityAudit(badInputDom);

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

if (driftAudit.totalIssues !== 2) {
  console.error('FAIL: El detector de deriva visual debió detectar página sin hoja de tokens + color hex duplicado fuera de :root.');
  console.error(driftAudit);
  process.exit(1);
}

if (!wcagPass.passed || wcagPass.level !== 'AAA' || wcagFail.passed !== false) {
  console.error('FAIL: El motor matemático WCAG 2.2 AA con composición alpha falló su verificación.');
  console.error({ wcagPass, wcagFail });
  process.exit(1);
}

// ============================================================================
// Casos 9–14 (v3.0.0 Unslop Edition): 6 nuevas reglas deterministas (slop + limpio)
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
// Casos 15–20 (v3.1.0 Craft Revamp): nuevas reglas deterministas, listas anidadas,
// exclusión DOM [data-audit-ignore="true"], consistencia passed/totalIssues y hook PostToolUse
// ============================================================================

// Caso 15: single-dom-nav (CRITICAL_REJECT — slop desktop+mobile nav y doble nav en header vs nav único + jump-bar/breadcrumb)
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
const slopNavDomResult = runAntiAiAndQualityAudit(slopNavDom);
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

// Caso 16: no-inline-literal-color (HIGH — #hex / rgb() / rgba() en style="..." vs var(--*) + url(#id) + ignore block)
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
    <!-- webatelier-audit-ignore-start -->
    <div style="color: #ff00ff; background: rgb(255, 0, 0);">Espécimen educativo ignorado</div>
    <!-- webatelier-audit-ignore-end -->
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

// Caso 17: valid-label-for (HIGH — <label for="id"> apuntando a div/span/section/p/pre vs input/textarea/select)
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

// Caso 18: Listas anidadas (<ul> dentro de <ol> como news.html sin falsos positivos ni corrupción de límites)
const cleanNestedListHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ol class="release-timeline">
      <li>
        <h3>v3.1.0 Craft Revamp</h3>
        <ul>
          <li>Cabecera única en el DOM (&lt; 880px).</li>
          <li>Auditor WCAG ampliado.</li>
        </ul>
      </li>
      <li>
        <h3>v3.0.0 Unslop Edition</h3>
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

// Caso 19: Exclusión DOM [data-audit-ignore="true"] en bodyText + Reglas 1–9 y consistencia passed === (totalIssues === 0)
const ignoredAncestor = {
  dataset: { auditIgnore: 'true' },
  getAttribute: (k) => (k === 'data-audit-ignore' ? 'true' : null)
};
const withIgnoredParent = (node) => ({
  ...node,
  parentElement: ignoredAncestor,
  closest: (sel) => (sel === '[data-audit-ignore="true"]' ? ignoredAncestor : null)
});

const ignoredSubtreeDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('h1')) {
      return [
        { tagName: 'H1', textContent: 'WebAtelier v3.1.0', dataset: {} },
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
const ignoredDomResult = runAntiAiAndQualityAudit(ignoredSubtreeDom);
const highOnlyDomResult = runAntiAiAndQualityAudit(deadLinkDom);
if (
  ignoredDomResult.passed !== true ||
  ignoredDomResult.totalIssues !== 0 ||
  highOnlyDomResult.criticalCount !== 0 ||
  highOnlyDomResult.highCount !== 1 ||
  highOnlyDomResult.passed !== false ||
  highOnlyDomResult.totalIssues !== highOnlyDomResult.issues.length
) {
  console.error('FAIL (Caso 19): [data-audit-ignore="true"] debe excluir bodyText y Reglas 1–9, y passed debe ser false siempre que totalIssues > 0.');
  console.error({ ignoredDomResult, highOnlyDomResult });
  process.exit(1);
}

// Caso 20: Hook post-tool-use.js respeta prefers-reduced-motion en hoja compartida anti-ai-reset-and-tokens.css
const tmpHookDir = fs.mkdtempSync(path.join(os.tmpdir(), 'webatelier-post-hook-v31-'));
try {
  const stylesDir = path.join(tmpHookDir, 'styles');
  fs.mkdirSync(stylesDir, { recursive: true });
  const tokenFile = path.join(stylesDir, 'anti-ai-reset-and-tokens.css');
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

  // Also test standalone project WITHOUT shared token stylesheet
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
    console.error('FAIL (Caso 20): post-tool-use.js debe omitir falso positivo de reduced-motion cuando existe anti-ai-reset-and-tokens.css con guardia, y reportarlo si no existe.');
    console.error({ hookWithSharedTokens, hookWithoutSharedTokens });
    process.exit(1);
  }
} finally {
  fs.rmSync(tmpHookDir, { recursive: true, force: true });
}

console.log('\n✓ Test Suite de WebAtelier v3.1.0 superada (20/20 bloques): Anti-AI DOM, Input UX, CSS/HTML estático, deriva visual, WCAG 2.2 AA, 6 reglas Anti-Slop v3.0, Craft Revamp v3.1 (single-dom-nav, no-inline-literal-color, valid-label-for, listas anidadas, data-audit-ignore DOM, passed consistency) y PostToolUse hook.');
