/**
 * Loupe v1.0.0 — Motor Interactivo de la Página Principal
 * Delega la cabecera compartida (único <nav>, tema y tamaño de lectura) a
 * scripts/loupe-chrome.js; gestiona el ciclo de vida 3D WebGL, las pestañas
 * WAI-ARIA del Playground, el Auditor DOM en vivo y el copiado al portapapeles.
 */
import { initLoupeChrome } from './loupe-chrome.js';
import { runLoupeDomAudit } from './loupe-auditor.js';
import { initLoupeStage, initBento3DTilt } from './landing-3d.js';

const SIMULATED_SLOP_SVG_URI =
  "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20160%20100'%3E%3Crect%20width='160'%20height='100'%20fill='%23dbe2ee'/%3E%3C/svg%3E";

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Cabecera Compartida (Único <nav>, Tema y Tamaño de Lectura Persistentes)
  // ==========================================================================
  initLoupeChrome();

  // ==========================================================================
  // 2. Escenario 3D Studio Floor + Limpieza Garantizada en pagehide + Tilt
  // ==========================================================================
  const cleanup3D = initLoupeStage('hero-3d-stage');
  if (typeof cleanup3D === 'function') {
    window.addEventListener('pagehide', cleanup3D, { once: true });
  }
  initBento3DTilt();

  // ==========================================================================
  // 3. Playground: Pestañas WAI-ARIA (ArrowLeft/ArrowRight/Home/End)
  // ==========================================================================
  const playgroundTabs = Array.from(document.querySelectorAll('.playground-tab-btn'));
  const playgroundPanels = Array.from(document.querySelectorAll('.playground-panel'));

  function activatePlaygroundTab(targetTab, { focus = false } = {}) {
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

    if (focus) {
      targetTab.focus();
    }
  }

  playgroundTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activatePlaygroundTab(tab);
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
        activatePlaygroundTab(playgroundTabs[nextIndex], { focus: true });
      }
    });
  });

  // ==========================================================================
  // 4. Playground Panel 1: Demo Interactiva «UI Slop vs. Estándar Loupe v1.0»
  // ==========================================================================
  const btnUnslopBad = document.getElementById('toggle-unslop-bad');
  const btnUnslopGood = document.getElementById('toggle-unslop-good');
  const unslopViewBad = document.getElementById('unslop-view-bad');
  const unslopViewGood = document.getElementById('unslop-view-good');
  const unslopNotes = document.getElementById('unslop-notes-text');
  const unslopDetailReadout = document.getElementById('unslop-row-detail');
  const unslopRowBtns = document.querySelectorAll('.unslop-row-btn');

  if (btnUnslopBad && btnUnslopGood && unslopViewBad && unslopViewGood) {
    btnUnslopBad.addEventListener('click', () => {
      unslopViewBad.hidden = false;
      unslopViewGood.hidden = true;
      btnUnslopBad.classList.add('active', 'is-bad');
      btnUnslopBad.setAttribute('aria-pressed', 'true');
      btnUnslopGood.classList.remove('active', 'is-good');
      btnUnslopGood.setAttribute('aria-pressed', 'false');
      if (unslopNotes) {
        unslopNotes.innerHTML =
          '<span class="note-status-bad">UI Slop detectado:</span> saludo de relleno, bordes laterales de colores (4px), insignias en todas las filas normales y enlace reducido «Ver» en lugar de fila interactiva completa.';
      }
    });

    btnUnslopGood.addEventListener('click', () => {
      unslopViewBad.hidden = true;
      unslopViewGood.hidden = false;
      btnUnslopGood.classList.add('active', 'is-good');
      btnUnslopGood.setAttribute('aria-pressed', 'true');
      btnUnslopBad.classList.remove('active', 'is-bad');
      btnUnslopBad.setAttribute('aria-pressed', 'false');
      if (unslopNotes) {
        unslopNotes.innerHTML =
          '<span class="note-status-good">Estándar Loupe v1.0:</span> redacción llana, divisores neutros de 1px, filas interactivas completas con indicador direccional e insignia reservada únicamente para la excepción («Retrasado»).';
      }
    });
  }

  unslopRowBtns.forEach((rowBtn) => {
    rowBtn.addEventListener('click', () => {
      unslopRowBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === rowBtn)));
      if (unslopDetailReadout) {
        unslopDetailReadout.textContent = rowBtn.getAttribute('data-row-summary') || '';
      }
    });
  });

  document.querySelectorAll('.slop-demo-mini-action').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (unslopDetailReadout) {
        unslopDetailReadout.textContent =
          'En el patrón con UI slop solo este pequeño control responde al clic; el resto de la fila queda inerte.';
      }
    });
  });

  // ==========================================================================
  // 5. Playground Panel 2: Comparador Visual Anti-IA (con data-loupe-ignore)
  // ==========================================================================
  const btnToggleBad = document.getElementById('toggle-state-bad');
  const btnToggleGood = document.getElementById('toggle-state-good');
  const previewCard = document.getElementById('live-preview-card');
  const previewNotes = document.getElementById('preview-notes-text');

  if (btnToggleBad && btnToggleGood && previewCard) {
    btnToggleBad.addEventListener('click', () => {
      previewCard.className = 'preview-card-display state-ai-bad';
      previewCard.setAttribute('data-loupe-ignore', 'true');
      btnToggleBad.classList.add('active', 'is-bad');
      btnToggleBad.setAttribute('aria-pressed', 'true');
      btnToggleGood.classList.remove('active', 'is-good');
      btnToggleGood.setAttribute('aria-pressed', 'false');
      if (previewNotes) {
        previewNotes.innerHTML =
          '<span class="note-status-bad">Huellas de IA detectadas:</span> degradado violeta en titular, halo neón artificial y sobrecarga decorativa.';
      }
    });

    btnToggleGood.addEventListener('click', () => {
      previewCard.className = 'preview-card-display state-loupe-good';
      previewCard.removeAttribute('data-loupe-ignore');
      btnToggleGood.classList.add('active', 'is-good');
      btnToggleGood.setAttribute('aria-pressed', 'true');
      btnToggleBad.classList.remove('active', 'is-bad');
      btnToggleBad.setAttribute('aria-pressed', 'false');
      if (previewNotes) {
        previewNotes.innerHTML =
          '<span class="note-status-good">Estándar Loupe v1.0:</span> fuente de luz única arriba-izquierda, Liquid Glass físico de 4 capas, ancla interactiva obsidiana y tipografía sólida de alto contraste.';
      }
    });
  }

  // ==========================================================================
  // 6. Auditor DOM Interactivo en Vivo (cero 404 con data:image/svg+xml)
  // ==========================================================================
  const consoleOutput = document.getElementById('auditor-output');
  const btnRunBad = document.getElementById('btn-audit-bad');
  const btnRunGood = document.getElementById('btn-audit-good');

  if (consoleOutput && btnRunBad && btnRunGood) {
    btnRunBad.addEventListener('click', () => {
      consoleOutput.innerHTML =
        '<p class="console-placeholder">Analizando plantilla simulada con patrones de UI slop...</p>';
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
            Revoluciona tu negocio con IA 🚀
          </h1>
          <h4>Subtítulo saltando jerarquía a H4</h4>
          <div class="card" style="box-shadow: 0 0 30px rgba(99, 102, 241, 0.6); border-left: 4px solid #3b82f6;">Glow artificial y borde cromático</div>
          <dialog open><button type="button" data-open-modal="nested">Confirmar</button></dialog>
          <img src="${SIMULATED_SLOP_SVG_URI}" alt="Sin geometría" height="120" />
          <ul><li>Pedido #101 <span class="status-badge">Delivered</span> <a href="/pedidos/101">Ver</a></li></ul>
          <a href="javascript:void(0);">Enlace vacío</a>
          <p>Welcome back! Let's go! type here... Buscar</p>
        `;

        document.body.appendChild(sandbox);
        const result = runLoupeDomAudit(sandbox);
        sandbox.remove();

        renderAuditOutput(result, 'Caso: Plantilla con UI Slop y Huellas de IA');
      }, 120);
    });

    btnRunGood.addEventListener('click', () => {
      consoleOutput.innerHTML =
        '<p class="console-placeholder">Analizando DOM vivo de Loupe v1.0.0...</p>';
      setTimeout(() => {
        const oldSandbox = document.getElementById('ai-simulation-sandbox');
        if (oldSandbox) oldSandbox.remove();

        const result = runLoupeDomAudit(document);
        renderAuditOutput(result, 'Caso: Página Principal Loupe v1.0.0 (En Vivo)');
      }, 120);
    });
  }

  function renderAuditOutput(result, caseName) {
    const isClean = result.totalIssues === 0 && result.passed;
    let html = `<div class="console-summary">
      ${escapeHtml(caseName)} · Estado: ${
        isClean
          ? '<span class="console-status-pass">APROBADO (0 Incidencias)</span>'
          : `<span class="console-status-fail">RECHAZADO (${result.totalIssues} Incidencias)</span>`
      }
    </div>`;

    if (result.issues.length === 0) {
      html += `
        <div class="log-entry">
          <span class="badge-success">APROBADO</span>
          <div>
            <strong>100% Conforme con Loupe v1.0.0:</strong> un único <code>&lt;nav&gt;</code>, radios concéntricos verificados, cero degradados en titulares, tipografía sólida, CLS = 0, sin modales anidados, sin bordes laterales cromáticos y contraste WCAG 2.2 AA.
          </div>
        </div>
      `;
    } else {
      result.issues.forEach((issue) => {
        const badgeClass = issue.severity === 'CRITICAL_REJECT' ? 'badge-reject' : 'badge-high';
        html += `
          <div class="log-entry">
            <span class="${badgeClass}">${escapeHtml(issue.severity)}</span>
            <div>
              <strong>${escapeHtml(issue.dimension)}:</strong> ${escapeHtml(issue.reason)}
              <div class="console-snippet">Fragmento: "${escapeHtml(issue.snippet)}"</div>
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
  // 7. Copiar Prompts y Comandos (clase .is-copied con contraste WCAG AA/AAA)
  // ==========================================================================
  document.querySelectorAll('.terminal-copy-btn').forEach((btn) => {
    let resetTimer = null;

    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy || !navigator.clipboard) return;

      if (!btn.dataset.originalLabel) {
        btn.dataset.originalLabel = btn.textContent.trim();
      }

      navigator.clipboard
        .writeText(textToCopy)
        .then(() => {
          btn.textContent = '¡Copiado!';
          btn.classList.add('is-copied');

          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            btn.textContent = btn.dataset.originalLabel || 'Copiar';
            btn.classList.remove('is-copied');
            resetTimer = null;
          }, 2000);
        })
        .catch(() => {
          btn.textContent = btn.dataset.originalLabel || 'Copiar';
        });
    });
  });
});
