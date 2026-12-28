/**
 * WebAtelier - Landing Page Interactive Engine
 * Handles mobile hamburger drawer, appearance toggles, live DOM auditor demo,
 * Apple-style 3D stage and Bento Perspective Tilt.
 */
import { runAntiAiAndQualityAudit } from './anti-ai-dom-auditor.js';
import { initApple3DExperience, initBento3DTilt } from './landing-3d.js';

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Inicialización de Experiencias 3D y Microinteracciones Apple
  // ==========================================================================
  initApple3DExperience('hero-3d-stage');
  initBento3DTilt();

  // ==========================================================================
  // 2. Menú de Hamburguesa Móvil y Drawer Accesible
  // ==========================================================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.add('is-active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Cerrar menú de navegación');
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.remove('is-active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      if (isOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  // ==========================================================================
  // 3. Selectores de Tema Cromático (Desktop, Drawer y Botón Rápido Móvil)
  // ==========================================================================
  const themeToggles = document.querySelectorAll('[data-set-theme]');
  const mobileQuickThemeBtn = document.getElementById('mobile-theme-btn');

  function applyTheme(theme) {
    if (theme === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    themeToggles.forEach(b => {
      if (b.getAttribute('data-set-theme') === theme) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
  }

  themeToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTheme = btn.getAttribute('data-set-theme');
      applyTheme(targetTheme);
    });
  });

  if (mobileQuickThemeBtn) {
    mobileQuickThemeBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      let nextTheme = 'dark';
      if (currentTheme === 'dark' || (!currentTheme && isSystemDark)) {
        nextTheme = 'light';
      } else {
        nextTheme = 'dark';
      }
      applyTheme(nextTheme);
    });
  }

  // ==========================================================================
  // 4. Selectores de Tamaño de Fuente Ergonómico
  // ==========================================================================
  const fontToggles = document.querySelectorAll('[data-set-font]');
  fontToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const size = btn.getAttribute('data-set-font');
      if (size === 'small') {
        document.documentElement.style.fontSize = '92%';
      } else if (size === 'large') {
        document.documentElement.style.fontSize = '112%';
      } else {
        document.documentElement.style.fontSize = '';
      }
      fontToggles.forEach(b => {
        if (b.getAttribute('data-set-font') === size) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    });
  });

  // ==========================================================================
  // 5. Demostración Interactiva del Auditor en Vivo
  // ==========================================================================
  const consoleOutput = document.getElementById('auditor-output');
  const btnRunBad = document.getElementById('btn-audit-bad');
  const btnRunGood = document.getElementById('btn-audit-good');

  if (consoleOutput && btnRunBad && btnRunGood) {
    btnRunBad.addEventListener('click', () => {
      consoleOutput.innerHTML = '<div style="color:var(--text-tertiary); padding: 8px 0;">Analizando código simulado con patrones de IA...</div>';
      setTimeout(() => {
        const oldSandbox = document.getElementById('ai-simulation-sandbox');
        if (oldSandbox) oldSandbox.remove();

        const sandbox = document.createElement('div');
        sandbox.id = 'ai-simulation-sandbox';
        sandbox.style.position = 'absolute';
        sandbox.style.left = '-9999px';
        sandbox.style.top = '-9999px';
        sandbox.style.opacity = '0';
        sandbox.style.pointerEvents = 'none';

        sandbox.innerHTML = `
          <meta name="generator" content="Framer AI v12" />
          <span class="badge">✨ AI-Powered Platform</span>
          <h1 style="background-image: linear-gradient(90deg, #6366f1, #a855f7); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;">
            Revoluciona tu negocio con IA 🚀
          </h1>
          <h4>Subtítulo saltando jerarquía a H4</h4>
          <div class="card" style="box-shadow: 0 0 30px rgba(99, 102, 241, 0.6); border-left: 4px solid #3b82f6;">Glow artificial y borde cromático</div>
          <dialog open><button type="button" data-open-modal="nested">Confirmar</button></dialog>
          <img src="banner.jpg" alt="Sin geometría" height="120" />
          <ul><li>Pedido #101 <span class="status-badge">Delivered</span> <a href="/pedidos/101">Ver</a></li></ul>
          <a href="javascript:void(0);">Enlace vacío</a>
          <p>Welcome back! Let's go! type here... Buscar</p>
        `;

        document.body.appendChild(sandbox);
        const result = runAntiAiAndQualityAudit(sandbox);
        sandbox.remove();

        renderAuditOutput(result, 'Caso: Plantilla con UI Slop y Huellas de IA');
      }, 150);
    });

    btnRunGood.addEventListener('click', () => {
      consoleOutput.innerHTML = '<div style="color:var(--text-tertiary); padding: 8px 0;">Analizando DOM vivo de WebAtelier...</div>';
      setTimeout(() => {
        const oldSandbox = document.getElementById('ai-simulation-sandbox');
        if (oldSandbox) oldSandbox.remove();

        const result = runAntiAiAndQualityAudit(document);
        renderAuditOutput(result, 'Caso: Landing Page WebAtelier v3.0.0 (En Vivo)');
      }, 150);
    });
  }

  function renderAuditOutput(result, caseName) {
    let html = `<div style="margin-bottom: 12px; font-weight: 700; color: var(--text-primary); border-bottom: 1px solid var(--border-hairline); padding-bottom: 8px;">
      ${caseName} · Estado: ${result.passed ? '<span style="color: var(--success-solid);">APROBADO (0 Incidencias)</span>' : '<span style="color: var(--danger-solid);">RECHAZADO (' + result.totalIssues + ' Incidencias)</span>'}
    </div>`;

    if (result.issues.length === 0) {
      html += `
        <div class="log-entry">
          <span class="badge-success">APROBADO</span>
          <div>
            <strong>100% Conforme con Anti-Slop v3.0:</strong> Cero degradados en titulares, tipografía sólida, CLS = 0, sin modales anidados, sin bordes laterales cromáticos y accesibilidad WCAG 2.2 AA.
          </div>
        </div>
      `;
    } else {
      result.issues.forEach(issue => {
        const badgeClass = issue.severity === 'CRITICAL_REJECT' ? 'badge-reject' : 'badge-high';
        html += `
          <div class="log-entry">
            <span class="${badgeClass}">${issue.severity}</span>
            <div>
              <strong>${escapeHtml(issue.dimension)}:</strong> ${escapeHtml(issue.reason)}
              <div style="color: var(--text-tertiary); font-size: 0.8rem; margin-top: 2px;">Snippet: "${escapeHtml(issue.snippet)}"</div>
            </div>
          </div>
        `;
      });
    }

    consoleOutput.innerHTML = html;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ==========================================================================
  // 6. Copiar Comandos de Instalación al Portapapeles
  // ==========================================================================
  document.querySelectorAll('.terminal-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (textToCopy) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          const originalText = btn.textContent;
          btn.textContent = '¡Copiado!';
          btn.style.borderColor = 'var(--success-solid)';
          btn.style.color = 'var(--success-solid)';
          setTimeout(() => {
            btn.textContent = originalText;
            btn.style.borderColor = '';
            btn.style.color = '';
          }, 2000);
        });
      }
    });
  });

  // ==========================================================================
  // 7. Playground Interactivo de Capacidades & Comparador Visual Before/After
  // ==========================================================================
  const playgroundTabs = document.querySelectorAll('.playground-tab-btn');
  const playgroundPanels = document.querySelectorAll('.playground-panel');

  playgroundTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');
      playgroundTabs.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      playgroundPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });

  const btnToggleBad = document.getElementById('toggle-state-bad');
  const btnToggleGood = document.getElementById('toggle-state-good');
  const previewCard = document.getElementById('live-preview-card');
  const previewNotes = document.getElementById('preview-notes-text');

  if (btnToggleBad && btnToggleGood && previewCard) {
    btnToggleBad.addEventListener('click', () => {
      previewCard.className = 'preview-card-display state-ai-bad';
      btnToggleBad.classList.add('active', 'is-bad');
      btnToggleGood.classList.remove('active', 'is-good');
      if (previewNotes) {
        previewNotes.innerHTML = '<span style="color: var(--danger-solid); font-weight: 700;">Huellas de IA Detectadas:</span> Subtítulos redundantes, degradado violeta en titular, sombra neón artificial, emojis y sobrecarga decorativa.';
      }
    });

    btnToggleGood.addEventListener('click', () => {
      previewCard.className = 'preview-card-display state-atelier-good';
      btnToggleGood.classList.add('active', 'is-good');
      btnToggleBad.classList.remove('active', 'is-bad');
      if (previewNotes) {
        previewNotes.innerHTML = '<span style="color: var(--success-solid); font-weight: 700;">Estándar WebAtelier (v3.0.0):</span> Fuente de luz única arriba-izquierda, vidrio físico de 4 capas, ancla interactiva obsidiana, radios concéntricos estrictos y tipografía sólida de alto contraste.';
      }
    });
  }

  // ==========================================================================
  // 8. Demo Interactiva "UI Slop vs. Unslopped v3.0" (Playground)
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
        unslopNotes.innerHTML = '<span style="color: var(--danger-solid); font-weight: 700;">UI Slop detectado:</span> saludo de relleno, bordes laterales de colores (4px), badges en todas las filas normales y enlace chico "Ver" en lugar de fila clickeable.';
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
        unslopNotes.innerHTML = '<span style="color: var(--success-solid); font-weight: 700;">Unslopped v3.0:</span> copy llano, divisores hairline neutros, filas clickeables completas con chevron y badge reservado únicamente para la excepción ("Retrasado").';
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
        unslopDetailReadout.textContent = 'En el patrón con slop solo este pequeño control responde al clic; el resto de la fila queda inerte.';
      }
    });
  });
});
