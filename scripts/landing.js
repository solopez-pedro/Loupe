/**
 * Loupe v1.1.0 — Main Landing Page Interactive Engine
 * ("Industrial Ice-Glass & Liquid Lens Motion")
 * Delegates shared single-DOM header, theme, text-size, and EN/ES i18n to
 * scripts/loupe-chrome.js; integrates the 3D UI Material Bench (landing-3d.js),
 * sliding Liquid Lens & Dynamic Pill (liquid-lens.js), live DOM Auditor
 * (loupe-auditor.js), and clipboard copy controls.
 */
import { initLoupeChrome } from './loupe-chrome.js';
import { t } from './loupe-i18n.js';
import { INDEX_ES } from './i18n-es.js';
import { runLoupeDomAudit } from './loupe-auditor.js';
import { initLoupeStage, initBento3DTilt } from './landing-3d.js';
import { createSlidingLens, createDynamicPill } from './liquid-lens.js';

const SIMULATED_SLOP_SVG_URI =
  "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20160%20100'%3E%3Crect%20width='160'%20height='100'%20fill='%23dce7f2'/%3E%3C/svg%3E";

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Shared Chrome (Single-<nav>, Persistent Theme, Font Size & EN/ES i18n)
  // ==========================================================================
  let playgroundLensCtrl = null;
  let lastAuditState = null;

  initLoupeChrome({
    pageI18n: INDEX_ES,
    onFontChange: () => requestAnimationFrame(() => playgroundLensCtrl?.syncLayout?.()),
    onLangChange: () => {
      syncDynamicStrings();
      requestAnimationFrame(() => playgroundLensCtrl?.syncLayout?.());
    }
  });

  // ==========================================================================
  // 2. Anchored Dynamic Pill (CLS = 0, compositor-only via liquid-lens.js)
  // ==========================================================================
  const dynamicPillEl = document.getElementById('landing-dynamic-pill');
  const dynamicPill = dynamicPillEl
    ? createDynamicPill({
        element: dynamicPillEl,
        preset: 'snappy',
        defaultDuration: 2800
      })
    : null;

  // ==========================================================================
  // 3. 3D UI Material Bench + Bento Tilt + Deterministic pagehide Disposal
  // ==========================================================================
  const cleanup3D = initLoupeStage('hero-3d-stage');
  initBento3DTilt();

  // ==========================================================================
  // 4. Playground: WAI-ARIA Tabs + Sliding Liquid Lens (60 fps Compositor)
  // ==========================================================================
  const playgroundTablist = document.getElementById('playground-tablist');
  const playgroundLensEl = document.getElementById('playground-lens');
  const playgroundTabs = Array.from(document.querySelectorAll('.playground-tab-btn'));
  const playgroundPanels = Array.from(document.querySelectorAll('.playground-panel'));

  function syncPlaygroundPanels(targetTab) {
    if (!targetTab) return;
    const targetId = targetTab.getAttribute('aria-controls') || targetTab.getAttribute('data-tab');

    playgroundTabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });

    playgroundPanels.forEach((panel) => {
      const active = panel.id === targetId;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
  }

  if (playgroundTablist && playgroundLensEl && playgroundTabs.length > 0) {
    playgroundLensCtrl = createSlidingLens({
      container: playgroundTablist,
      itemSelector: '.playground-tab-btn',
      lensElement: playgroundLensEl,
      activeAttr: 'aria-selected',
      preset: 'snappy',
      enableDrag: true,
      onChange: (payload) => {
        const idx = typeof payload === 'number' ? payload : payload?.index;
        if (typeof idx === 'number' && playgroundTabs[idx]) {
          syncPlaygroundPanels(playgroundTabs[idx]);
        }
      }
    });
    playgroundTablist.classList.add('has-sliding-lens');
  } else {
    playgroundTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        syncPlaygroundPanels(tab);
      });

      tab.addEventListener('keydown', (event) => {
        if (playgroundTabs.length === 0) return;
        let nextIndex = null;

        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % playgroundTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + playgroundTabs.length) % playgroundTabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = playgroundTabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          syncPlaygroundPanels(playgroundTabs[nextIndex]);
          playgroundTabs[nextIndex].focus();
        }
      });
    });
  }

  // Deterministic cleanup for WebGL & Liquid Lens controllers
  window.addEventListener(
    'pagehide',
    () => {
      if (typeof cleanup3D === 'function') cleanup3D();
      playgroundLensCtrl?.destroy?.();
      dynamicPill?.destroy?.();
    },
    { once: true }
  );

  // ==========================================================================
  // 5. Playground Panel 1: "UI Slop vs. Loupe v1.1 Standard"
  // ==========================================================================
  const btnUnslopBad = document.getElementById('toggle-unslop-bad');
  const btnUnslopGood = document.getElementById('toggle-unslop-good');
  const unslopViewBad = document.getElementById('unslop-view-bad');
  const unslopViewGood = document.getElementById('unslop-view-good');
  const unslopNotes = document.getElementById('unslop-notes-text');
  const unslopDetailReadout = document.getElementById('unslop-row-detail');
  const unslopRowBtns = document.querySelectorAll('.unslop-row-btn');
  let unslopMode = 'good';
  let slopMiniClicked = false;

  function renderUnslopNotes() {
    if (!unslopNotes) return;
    if (unslopMode === 'bad') {
      unslopNotes.innerHTML = t(
        '<span class="note-status-bad">UI Slop detected:</span> filler greeting, colored left borders (4px), badges on every normal row, and a tiny "View" link instead of a full clickable row.',
        '<span class="note-status-bad">UI Slop detectado:</span> saludo de relleno, bordes laterales de colores (4px), insignias en todas las filas normales y enlace reducido «Ver» en lugar de fila interactiva completa.'
      );
    } else {
      unslopNotes.innerHTML = t(
        '<span class="note-status-good">Loupe v1.1 Standard:</span> plain copy, neutral 1px dividers, full-row clickable targets with directional chevrons, and a badge reserved strictly for the exception ("Delayed").',
        '<span class="note-status-good">Estándar Loupe v1.1:</span> redacción llana, divisores neutros de 1px, filas interactivas completas con indicador direccional e insignia reservada únicamente para la excepción («Retrasado»).'
      );
    }
  }

  function renderUnslopReadout() {
    if (!unslopDetailReadout) return;
    if (slopMiniClicked) {
      unslopDetailReadout.textContent = t(
        'In the UI slop pattern only this tiny button responds to clicks; the rest of the row is inert.',
        'En el patrón con UI slop solo este pequeño control responde al clic; el resto de la fila queda inerte.'
      );
      return;
    }
    const activeBtn = Array.from(unslopRowBtns).find((b) => b.getAttribute('aria-pressed') === 'true') || unslopRowBtns[0];
    if (activeBtn) {
      unslopDetailReadout.textContent = activeBtn.getAttribute('data-row-summary') || '';
    }
  }

  if (btnUnslopBad && btnUnslopGood && unslopViewBad && unslopViewGood) {
    btnUnslopBad.addEventListener('click', () => {
      unslopMode = 'bad';
      unslopViewBad.hidden = false;
      unslopViewGood.hidden = true;
      btnUnslopBad.classList.add('active', 'is-bad');
      btnUnslopBad.setAttribute('aria-pressed', 'true');
      btnUnslopGood.classList.remove('active', 'is-good');
      btnUnslopGood.setAttribute('aria-pressed', 'false');
      renderUnslopNotes();
    });

    btnUnslopGood.addEventListener('click', () => {
      unslopMode = 'good';
      slopMiniClicked = false;
      unslopViewBad.hidden = true;
      unslopViewGood.hidden = false;
      btnUnslopGood.classList.add('active', 'is-good');
      btnUnslopGood.setAttribute('aria-pressed', 'true');
      btnUnslopBad.classList.remove('active', 'is-bad');
      btnUnslopBad.setAttribute('aria-pressed', 'false');
      renderUnslopNotes();
      renderUnslopReadout();
    });
  }

  unslopRowBtns.forEach((rowBtn) => {
    rowBtn.addEventListener('click', () => {
      slopMiniClicked = false;
      unslopRowBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === rowBtn)));
      renderUnslopReadout();
    });
  });

  document.querySelectorAll('.slop-demo-mini-action').forEach((btn) => {
    btn.addEventListener('click', () => {
      slopMiniClicked = true;
      renderUnslopReadout();
    });
  });

  // ==========================================================================
  // 6. Playground Panel 2: Anti-AI Visual Comparator (with data-loupe-ignore)
  // ==========================================================================
  const btnToggleBad = document.getElementById('toggle-state-bad');
  const btnToggleGood = document.getElementById('toggle-state-good');
  const previewCard = document.getElementById('live-preview-card');
  const previewNotes = document.getElementById('preview-notes-text');
  let antiAiMode = 'good';

  function renderPreviewNotes() {
    if (!previewNotes) return;
    if (antiAiMode === 'bad') {
      previewNotes.innerHTML = t(
        '<span class="note-status-bad">AI fingerprints detected:</span> violet heading gradient, artificial neon glow, and decorative clutter.',
        '<span class="note-status-bad">Huellas de IA detectadas:</span> degradado violeta en titular, halo neón artificial y sobrecarga decorativa.'
      );
    } else {
      previewNotes.innerHTML = t(
        '<span class="note-status-good">Loupe v1.1 Standard:</span> single top-left light source, Industrial Ice-Glass surface, obsidian interactive anchor, and solid high-contrast typography.',
        '<span class="note-status-good">Estándar Loupe v1.1:</span> fuente de luz única arriba-izquierda, superficie Industrial Ice-Glass, ancla interactiva obsidiana y tipografía sólida de alto contraste.'
      );
    }
  }

  if (btnToggleBad && btnToggleGood && previewCard) {
    btnToggleBad.addEventListener('click', () => {
      antiAiMode = 'bad';
      previewCard.className = 'preview-card-display state-ai-bad';
      previewCard.setAttribute('data-loupe-ignore', 'true');
      btnToggleBad.classList.add('active', 'is-bad');
      btnToggleBad.setAttribute('aria-pressed', 'true');
      btnToggleGood.classList.remove('active', 'is-good');
      btnToggleGood.setAttribute('aria-pressed', 'false');
      renderPreviewNotes();
    });

    btnToggleGood.addEventListener('click', () => {
      antiAiMode = 'good';
      previewCard.className = 'preview-card-display state-loupe-good';
      previewCard.removeAttribute('data-loupe-ignore');
      btnToggleGood.classList.add('active', 'is-good');
      btnToggleGood.setAttribute('aria-pressed', 'true');
      btnToggleBad.classList.remove('active', 'is-bad');
      btnToggleBad.setAttribute('aria-pressed', 'false');
      renderPreviewNotes();
    });
  }

  // ==========================================================================
  // 7. Interactive Live DOM Auditor (zero 404 via data:image/svg+xml)
  // ==========================================================================
  const consoleOutput = document.getElementById('auditor-output');
  const btnRunBad = document.getElementById('btn-audit-bad');
  const btnRunGood = document.getElementById('btn-audit-good');

  if (consoleOutput && btnRunBad && btnRunGood) {
    btnRunBad.addEventListener('click', () => {
      consoleOutput.innerHTML = `<p class="console-placeholder">${escapeHtml(
        t('Analyzing simulated template with UI slop patterns...', 'Analizando plantilla simulada con patrones de UI slop...')
      )}</p>`;
      setTimeout(() => {
        const oldSandbox = document.getElementById('ai-simulation-sandbox');
        if (oldSandbox) oldSandbox.remove();

        const sandbox = document.createElement('div');
        sandbox.id = 'ai-simulation-sandbox';
        sandbox.className = 'audit-simulation-sandbox';

        sandbox.innerHTML = `
          <meta name="generator" content="Framer AI v12" />
          <span class="badge">✨ AI-Powered Platform</span>
          <h1 style="background-image: linear-gradient(90deg, #6366f1, #a855f7); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;">
            Revolutionize your business with AI 🚀
          </h1>
          <h4>Subtitle skipping heading hierarchy to H4</h4>
          <div class="card" style="box-shadow: 0 0 30px rgba(99, 102, 241, 0.6); border-left: 4px solid #3b82f6;">Artificial glow and chromatic border</div>
          <dialog open><button type="button" data-open-modal="nested">Confirm</button></dialog>
          <img src="${SIMULATED_SLOP_SVG_URI}" alt="Missing geometry" height="120" />
          <ul><li>Order #101 <span class="status-badge">Delivered</span> <a href="/orders/101">View</a></li></ul>
          <a href="javascript:void(0);">Empty link</a>
          <p>Welcome back! Let's go! type here... Search</p>
        `;

        document.body.appendChild(sandbox);
        const result = runLoupeDomAudit(sandbox);
        sandbox.remove();

        lastAuditState = { mode: 'bad', result };
        renderAuditOutput(
          result,
          t('Case: Template with UI Slop & AI Fingerprints', 'Caso: Plantilla con UI Slop y Huellas de IA')
        );
        dynamicPill?.show(
          t(
            `Anti-Slop simulation · ${result.totalIssues} issues detected`,
            `Simulación Anti-Slop · ${result.totalIssues} incidencias detectadas`
          ),
          { tone: 'danger' }
        );
      }, 120);
    });

    btnRunGood.addEventListener('click', () => {
      consoleOutput.innerHTML = `<p class="console-placeholder">${escapeHtml(
        t('Analyzing Loupe v1.1.0 live DOM...', 'Analizando DOM vivo de Loupe v1.1.0...')
      )}</p>`;
      setTimeout(() => {
        const oldSandbox = document.getElementById('ai-simulation-sandbox');
        if (oldSandbox) oldSandbox.remove();

        const result = runLoupeDomAudit(document);
        lastAuditState = { mode: 'good', result };
        renderAuditOutput(
          result,
          t('Case: Loupe v1.1.0 Landing Page (Live)', 'Caso: Página Principal Loupe v1.1.0 (En Vivo)')
        );

        const isClean = result.totalIssues === 0 && result.passed;
        dynamicPill?.show(
          isClean
            ? t('Live audit · PASSED (0 issues)', 'Auditoría en vivo · APROBADO (0 incidencias)')
            : t(`Live audit · ${result.totalIssues} issues`, `Auditoría en vivo · ${result.totalIssues} incidencias`),
          { tone: isClean ? 'success' : 'danger' }
        );
      }, 120);
    });
  }

  const DIMENSION_EN_MAP = {
    'Anti-AI Design': 'Anti-AI Design',
    'SEO Semántico': 'Semantic SEO',
    'Accesibilidad': 'Accessibility',
    'Calidad WordPress': 'WordPress Quality',
    'Localización WordPress': 'WordPress Localization',
    'Anti-AI Design / Jerarquía UX': 'Anti-AI Design / UX Hierarchy',
    'Anti-AI Design / Iluminación Física': 'Anti-AI Design / Physical Lighting',
    'Anti-AI Design / Dead UI': 'Anti-AI Design / Dead UI',
    'Input UX / Captura de Datos': 'Input UX / Data Entry',
    'Loupe Anti-Slop / Visual': 'Loupe Anti-Slop / Visual',
    'Loupe Anti-Slop / Estabilidad (CLS = 0)': 'Loupe Anti-Slop / Stability (CLS = 0)',
    'Loupe Anti-Slop / Interacción': 'Loupe Anti-Slop / Interaction',
    'Loupe Anti-Slop / Copy y Densidad': 'Loupe Anti-Slop / Copy & Density',
    'Loupe Anti-Slop / Arquitectura DOM': 'Loupe Anti-Slop / DOM Architecture',
    'Loupe Anti-Slop / Tokens & Inline CSS': 'Loupe Anti-Slop / Tokens & Inline CSS',
    'Accesibilidad / Semántica HTML': 'Accessibility / HTML Semantics',
    'Loupe Optical Craft / Radios Concéntricos': 'Loupe Optical Craft / Concentric Radii',
    'Loupe Optical Craft / Rendimiento GPU': 'Loupe Optical Craft / GPU Performance'
  };

  function localizeAuditIssue(issue) {
    if (t('en', 'es') === 'es') return issue;

    const dimension = DIMENSION_EN_MAP[issue.dimension] || issue.dimension;
    const raw = String(issue.reason || '');
    let reason = raw;

    const patterns = [
      [
        /^Prohibición violada: Titular con degradado o background-clip: text\.$/,
        'Prohibition violated: Heading uses a gradient or background-clip: text.'
      ],
      [
        /^Prohibición violada: Uso de emojis en titular como iconografía\.$/,
        'Prohibition violated: Emojis used in heading as iconography.'
      ],
      [
        /^Salto de jerarquía de encabezados: de H(\d+) a H(\d+)\.$/,
        'Heading hierarchy skip: jumped from H$1 to H$2.'
      ],
      [
        /^Huella de IA detectada: Píldora\/Badge genérico tipo "AI-Powered" sobre titular\.$/,
        'AI fingerprint detected: Generic "AI-Powered" pill/badge above heading.'
      ],
      [
        /^Enlace vacío con javascript:void\(0\) detectado\. Usar <button> semántico\.$/,
        'Empty javascript:void(0) link detected. Use a semantic <button> instead.'
      ],
      [
        /^URL mal formada con espacios \(%20\) detectada\.$/,
        'Malformed URL with spaces (%20) detected.'
      ],
      [
        /^Metaetiqueta de constructor automático detectada: "(.+)"\.$/,
        'Auto-builder generator meta tag detected: "$1".'
      ],
      [
        /^Cadena de plantilla sin localizar detectada: "(.+)"\.$/,
        'Unlocalized template residue detected: "$1".'
      ],
      [
        /^Huella de sobre-envoltorio: Tarjetas anidadas detectadas\. Cada elemento debe cumplir una función clara sin empaquetados redundantes\.$/,
        'Over-wrapping detected: Nested cards found. Keep structure flat without redundant wrappers.'
      ],
      [
        /^Prohibición violada: Halo neón \/ glow imposible detectado \(box-shadow cromático saturado sin desplazamiento direccional\)\.$/,
        'Prohibition violated: Impossible neon glow detected (saturated chromatic box-shadow with zero directional offset).'
      ],
      [
        /^Enlace muerto \(Dead UI\) con href="#" sin destino ni manejador real\. Usa un destino real o un <button> semántico\.$/,
        'Dead UI link with href="#" and no real target or handler. Use a real URL or a semantic <button>.'
      ],
      [
        /^Prohibición Anti-Slop \(no-colored-left-border\): borde lateral cromático >= 3px decorativo en tarjeta o fila\. Usa espaciado o divisor hairline neutro\.$/,
        'Anti-Slop violation (no-colored-left-border): decorative chromatic left border >= 3px on card or row. Use spacing or a neutral 1px hairline divider.'
      ],
      [
        /^Riesgo de Layout Shift \(CLS\): medio sin width\+height ni aspect-ratio explícito desde el primer render\.$/,
        'Layout Shift (CLS) risk: media element missing explicit width+height or aspect-ratio on first render.'
      ],
      [
        /^Prohibición Anti-Slop \(no-nested-modals\): modal o disparador de modal anidado dentro de otro modal\. Resuelve el flujo inline\.$/,
        'Anti-Slop violation (no-nested-modals): modal or modal trigger nested inside another modal. Resolve the flow inline.'
      ],
      [
        /^Badge de estado normal \("(.+)"\) en fila de lista\/tabla\. Los badges se reservan estrictamente para excepciones o alertas\.$/,
        'Normal-status badge ("$1") on a list/table row. Reserve badges strictly for exceptions or alerts.'
      ],
      [
        /^Fila navegable reducida a enlace\/botón genérico "(.+)"\. Haz clickeable toda la fila con chevron discreto\.$/,
        'Navigable row reduced to a generic "$1" link/button. Make the entire row clickable with a subtle chevron.'
      ],
      [
        /^Copy de relleno o publicitario detectado \("(.+)"\)\. Usa texto llano, literal y funcional\.$/,
        'Filler or promotional copy detected ("$1"). Use plain, literal, functional wording.'
      ],
      [
        /^Color literal "(.+)" detectado en atributo style inline\. Mueve el estilo a la hoja CSS usando tokens semánticos var\(--\*\)\.$/,
        'Inline literal color "$1" detected in a style attribute. Move styling into CSS using semantic var(--*) tokens.'
      ],
      [
        /^Prohibición single-dom-nav: se detectaron (\d+) menús <nav> primarios en el DOM\. Usa un único <nav> responsivo en lugar de duplicar desktop \+ mobile\.$/,
        'single-dom-nav violation: detected $1 primary <nav> menus in the DOM. Use a single responsive <nav> instead of duplicating desktop + mobile.'
      ],
      [
        /^Presupuesto de desenfoque excedido \(blur-budget\): se detectaron (\d+) superficies visibles simultáneas con backdrop-filter: blur\(\.\.\.\) en el DOM \(máximo (\d+)\)\. Limita el blur en vivo a capas clave para preservar 60fps\.$/,
        'Blur budget exceeded (blur-budget): detected $1 simultaneous visible backdrop-filter: blur() surfaces in the DOM (maximum $2). Limit live blur to key layers to sustain 60 fps.'
      ]
    ];

    for (const [regex, replacement] of patterns) {
      if (regex.test(raw)) {
        reason = raw.replace(regex, replacement);
        break;
      }
    }

    return { ...issue, dimension, reason };
  }

  function renderAuditOutput(result, caseName) {
    const isClean = result.totalIssues === 0 && result.passed;
    const blurSummary =
      typeof result.visibleBlurCount === 'number'
        ? ` · blur-budget ${result.visibleBlurCount}/10`
        : '';

    const statusLabel = t('Status', 'Estado');
    const passText = t('PASSED (0 Issues)', 'APROBADO (0 Incidencias)');
    const failText = t(`REJECTED (${result.totalIssues} Issues)`, `RECHAZADO (${result.totalIssues} Incidencias)`);

    let html = `<div class="console-summary">
      ${escapeHtml(caseName)} · ${escapeHtml(statusLabel)}: ${
        isClean
          ? `<span class="console-status-pass">${escapeHtml(passText)}</span>`
          : `<span class="console-status-fail">${escapeHtml(failText)}</span>`
      }
    </div>`;

    if (result.issues.length === 0) {
      const badgeLabel = t('PASSED', 'APROBADO');
      const passBody = t(
        `<strong>100% Loupe v1.1.0 Compliant:</strong> single <code>&lt;nav&gt;</code>, verified concentric radii (<code>audit-concentric</code>), active GPU budget (<code>blur-budget &le; 10</code>${escapeHtml(blurSummary)}), zero layout-morph transitions, zero heading gradients, <code>CLS = 0</code>, and WCAG 2.2 AA contrast.`,
        `<strong>100% Conforme con Loupe v1.1.0:</strong> un único <code>&lt;nav&gt;</code>, radios concéntricos verificados (<code>audit-concentric</code>), presupuesto GPU activo (<code>blur-budget &le; 10</code>${escapeHtml(blurSummary)}), cero transiciones de layout morph, cero degradados en titulares, <code>CLS = 0</code> y contraste WCAG 2.2 AA.`
      );
      html += `
        <div class="log-entry">
          <span class="badge-success">${escapeHtml(badgeLabel)}</span>
          <div>${passBody}</div>
        </div>
      `;
    } else {
      const snippetPrefix = t('Snippet', 'Fragmento');
      result.issues.forEach((rawIssue) => {
        const issue = localizeAuditIssue(rawIssue);
        const badgeClass = issue.severity === 'CRITICAL_REJECT' ? 'badge-reject' : 'badge-high';
        html += `
          <div class="log-entry">
            <span class="${badgeClass}">${escapeHtml(issue.severity)}</span>
            <div>
              <strong>${escapeHtml(issue.dimension)}:</strong> ${escapeHtml(issue.reason)}
              <div class="console-snippet">${escapeHtml(snippetPrefix)}: "${escapeHtml(issue.snippet)}"</div>
            </div>
          </div>
        `;
      });
    }

    consoleOutput.innerHTML = html;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==========================================================================
  // 8. Copy Prompts & Commands (.is-copied + Dynamic Pill)
  // ==========================================================================
  document.querySelectorAll('.terminal-copy-btn').forEach((btn) => {
    let resetTimer = null;

    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy || !navigator.clipboard) return;

      const kind = btn.getAttribute('data-copy-kind');
      const getBaseLabel = () =>
        kind === 'prompt' ? t('Copy Prompt', 'Copiar Prompt') : t('Copy', 'Copiar');
      const pillMsg =
        kind === 'prompt'
          ? t('Prompt copied to clipboard', 'Prompt copiado al portapapeles')
          : t('Command copied to clipboard', 'Comando copiado al portapapeles');

      navigator.clipboard
        .writeText(textToCopy)
        .then(() => {
          btn.textContent = t('Copied!', '¡Copiado!');
          btn.classList.add('is-copied');
          dynamicPill?.show(pillMsg, { tone: 'success' });

          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            btn.textContent = getBaseLabel();
            btn.classList.remove('is-copied');
            resetTimer = null;
          }, 2000);
        })
        .catch(() => {
          btn.textContent = getBaseLabel();
          dynamicPill?.show(
            t('Could not access clipboard', 'No se pudo acceder al portapapeles'),
            { tone: 'warning' }
          );
        });
    });
  });

  function syncDynamicStrings() {
    renderUnslopNotes();
    renderUnslopReadout();
    renderPreviewNotes();

    if (lastAuditState && consoleOutput) {
      const caseName =
        lastAuditState.mode === 'bad'
          ? t('Case: Template with UI Slop & AI Fingerprints', 'Caso: Plantilla con UI Slop y Huellas de IA')
          : t('Case: Loupe v1.1.0 Landing Page (Live)', 'Caso: Página Principal Loupe v1.1.0 (En Vivo)');
      renderAuditOutput(lastAuditState.result, caseName);
    }
  }

  syncDynamicStrings();
});
