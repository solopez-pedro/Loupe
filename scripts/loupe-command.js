/**
 * Loupe v1.2.0 — Global Command Palette (⌘K / Ctrl+K / ?)
 * Zero-dependency native <dialog> command bar mounted site-wide by scripts/loupe-chrome.js.
 *
 * Capabilities:
 *   - Fuzzy search across Pages, Sections, all 8 Showcase Labs, all 208 MIT Animation Handbook
 *     techniques (scripts/animation-catalog.js), and live suite Actions (Theme, EN/ES, Font,
 *     Loupe Mode, Live DOM Audit).
 *   - Full keyboard navigation (ArrowUp/ArrowDown/Home/End/Enter/Escape), exact focus return,
 *     proper <label for="loupe-cmd-input">, aria-live="polite" result count, and dynamic EN/ES UI.
 *   - Strict Loupe compliance: top-level <dialog> (no-nested-modals), 0 extra backdrop-filter
 *     surfaces, >= 44px full-row items, CLS = 0, prefers-reduced-motion safe.
 */

import {
  buildLoupeAnimationPrompt,
  getAnimationBySlug,
  queryAnimations
} from './animation-catalog.js';
import { runLoupeDomAudit } from './loupe-auditor.js';
import { getLang, t } from './loupe-i18n.js';

const DIALOG_ID = 'loupe-command-dialog';
const INPUT_ID = 'loupe-cmd-input';
const LIST_ID = 'loupe-cmd-list';
const COUNT_ID = 'loupe-cmd-count';
const CURATED_HANDBOOK_SLUGS = [
  'view-transitions-api',
  'liquid-glass',
  'flip-technique',
  'button-press-scale'
];

let activeInstance = null;

function isEditableElement(target) {
  if (!target || !(target instanceof Element)) return false;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')
  );
}

function getCurrentPageFile() {
  try {
    const pathname = window.location.pathname || '';
    const last = pathname.split('/').pop() || 'index.html';
    if (!last || !last.includes('.')) return 'index.html';
    return last.toLowerCase();
  } catch {
    return 'index.html';
  }
}

async function copyText(text) {
  if (!text) return false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

function emitToast(message, options = {}) {
  window.dispatchEvent(
    new CustomEvent('loupe:toast', {
      detail: { message, ...options }
    })
  );
}

function navigateToTarget(targetUrl) {
  const [rawFile, rawHash] = targetUrl.split('#');
  const file = (rawFile || '').toLowerCase();
  const current = getCurrentPageFile();

  if ((!file || file === current) && rawHash) {
    const targetEl = document.getElementById(rawHash);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      try {
        window.history.replaceState(null, '', `#${rawHash}`);
      } catch {
        // Ignore history restriction
      }
      return true;
    }
  }

  window.location.href = targetUrl;
  return false;
}

function fuzzyScore(text, query) {
  if (!query) return 1;
  const hay = text.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  if (hay === q) return 120;
  if (hay.startsWith(q)) return 95;
  if (hay.includes(q)) return 70;

  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every((tok) => hay.includes(tok))) {
    return 55;
  }

  // Subsequence fuzzy match
  let qi = 0;
  for (let i = 0; i < hay.length && qi < q.length; i++) {
    if (hay[i] === q[qi]) qi++;
  }
  return qi === q.length ? 30 : 0;
}

export function initCommandPalette(options = {}) {
  if (activeInstance && !activeInstance.isDestroyed()) {
    activeInstance.updateOptions(options);
    return activeInstance;
  }

  let opts = { ...options };
  let dialogEl = null;
  let surfaceEl = null;
  let inputEl = null;
  let listEl = null;
  let countEl = null;
  let headingEl = null;
  let labelEl = null;
  let footerEl = null;
  let closeBtnEl = null;
  let previousFocus = null;
  let visibleItems = [];
  let selectedIndex = 0;
  let destroyed = false;
  let shortcutsMode = false;

  function buildStaticItems() {
    const lang = getLang();
    const nextLang = lang === 'es' ? 'en' : 'es';

    return [
      // Live Actions
      {
        id: 'act-loupe',
        group: t('Actions', 'Acciones'),
        title: t('Toggle Loupe Mode Optical Inspector', 'Alternar Inspector Óptico Modo Lupa'),
        meta: t('Concentric radii, hitboxes, Gestalt & blur budget', 'Radios concéntricos, táctil, Gestalt y presupuesto blur'),
        shortcut: 'L',
        keywords: 'loupe mode inspect overlay grid radii hitbox blur debug',
        run: () => {
          if (opts.onToggleLoupe) {
            const nowOn = opts.onToggleLoupe();
            emitToast(
              nowOn
                ? t('Loupe Mode enabled · Press Esc to close', 'Modo Lupa activo · Pulsa Esc para cerrar')
                : t('Loupe Mode closed', 'Modo Lupa cerrado'),
              { tone: 'neutral' }
            );
          }
        }
      },
      {
        id: 'act-audit',
        group: t('Actions', 'Acciones'),
        title: t('Run Live DOM Audit on Current Page', 'Ejecutar Auditoría DOM en Vivo en Esta Página'),
        meta: t('Anti-Slop, concentric radii & blur-budget check', 'Revisión Anti-Slop, radios concéntricos y blur-budget'),
        shortcut: '',
        keywords: 'audit dom slop check verify wcag blur budget test',
        run: () => {
          const result = runLoupeDomAudit(document);
          const clean = result.passed && result.totalIssues === 0;
          const blurInfo =
            typeof result.visibleBlurCount === 'number'
              ? ` · blur ${result.visibleBlurCount}/10`
              : '';
          emitToast(
            clean
              ? t(`Live audit · PASSED (0 issues${blurInfo})`, `Auditoría en vivo · APROBADO (0 incidencias${blurInfo})`)
              : t(
                  `Live audit · ${result.totalIssues} issues${blurInfo}`,
                  `Auditoría en vivo · ${result.totalIssues} incidencias${blurInfo}`
                ),
            { tone: clean ? 'success' : 'danger', duration: 3600 }
          );
          const goodBtn = document.getElementById('btn-audit-good');
          if (goodBtn && getCurrentPageFile() === 'index.html') {
            goodBtn.click();
          }
        }
      },
      {
        id: 'act-theme-light',
        group: t('Actions', 'Acciones'),
        title: t('Theme: Light (Glacial Optics)', 'Tema: Claro (Óptica Glacial)'),
        meta: t('Switch palette to cool glacial daylight', 'Cambiar paleta a luz glacial'),
        shortcut: '',
        keywords: 'theme light glacial optics mode daylight color',
        run: () => {
          opts.onSetTheme?.('light', { transition: true });
          emitToast(t('Theme · Glacial Optics (Light)', 'Tema · Óptica Glacial (Claro)'));
        }
      },
      {
        id: 'act-theme-dark',
        group: t('Actions', 'Acciones'),
        title: t('Theme: Dark (Darkroom)', 'Tema: Oscuro (Cámara Oscura)'),
        meta: t('Switch palette to darkroom optics', 'Cambiar paleta a cámara oscura'),
        shortcut: '',
        keywords: 'theme dark darkroom night mode color',
        run: () => {
          opts.onSetTheme?.('dark', { transition: true });
          emitToast(t('Theme · Darkroom (Dark)', 'Tema · Cámara Oscura (Oscuro)'));
        }
      },
      {
        id: 'act-theme-auto',
        group: t('Actions', 'Acciones'),
        title: t('Theme: Auto (System)', 'Tema: Automático (Sistema)'),
        meta: t('Follow operating system appearance', 'Seguir preferencia del sistema operativo'),
        shortcut: '',
        keywords: 'theme auto system prefers-color-scheme',
        run: () => {
          opts.onSetTheme?.('auto', { transition: true });
          emitToast(t('Theme · Auto (System)', 'Tema · Automático (Sistema)'));
        }
      },
      {
        id: 'act-lang',
        group: t('Actions', 'Acciones'),
        title:
          nextLang === 'es'
            ? 'Switch Language to Español (ES)'
            : 'Cambiar idioma a English (EN)',
        meta: t('Instant zero-reload bilingual toggle', 'Cambio bilingüe instantáneo sin recarga'),
        shortcut: 'EN/ES',
        keywords: 'language idioma english spanish español es en i18n translate',
        run: () => {
          opts.onSetLang?.(nextLang);
          emitToast(nextLang === 'es' ? 'Idioma · Español (ES)' : 'Language · English (EN)');
        }
      },
      {
        id: 'act-font-small',
        group: t('Actions', 'Acciones'),
        title: t('Text Size: Compact (A-)', 'Tamaño de texto: Compacto (A-)'),
        meta: t('Set root typography scale to 92%', 'Escala tipográfica raíz al 92%'),
        shortcut: 'A-',
        keywords: 'font size text compact small a-',
        run: () => {
          opts.onSetFont?.('small');
          emitToast(t('Text size · Compact (A-)', 'Texto · Compacto (A-)'));
        }
      },
      {
        id: 'act-font-std',
        group: t('Actions', 'Acciones'),
        title: t('Text Size: Standard (A)', 'Tamaño de texto: Estándar (A)'),
        meta: t('Reset root typography scale to 100%', 'Restablecer escala tipográfica al 100%'),
        shortcut: 'A',
        keywords: 'font size text standard default normal',
        run: () => {
          opts.onSetFont?.('standard');
          emitToast(t('Text size · Standard (A)', 'Texto · Estándar (A)'));
        }
      },
      {
        id: 'act-font-large',
        group: t('Actions', 'Acciones'),
        title: t('Text Size: Large (A+)', 'Tamaño de texto: Grande (A+)'),
        meta: t('Increase root typography scale to 112%', 'Aumentar escala tipográfica al 112%'),
        shortcut: 'A+',
        keywords: 'font size text large big accessibility a+',
        run: () => {
          opts.onSetFont?.('large');
          emitToast(t('Text size · Large (A+)', 'Texto · Grande (A+)'));
        }
      },

      // Pages & Primary Sections
      {
        id: 'page-home',
        group: t('Pages', 'Páginas'),
        title: t('Home · Loupe Overview & 3D Material Bench', 'Inicio · Resumen Loupe y Banco 3D'),
        meta: 'index.html',
        shortcut: '',
        keywords: 'home landing index hero 3d bench overview',
        run: () => navigateToTarget('index.html')
      },
      {
        id: 'page-lab',
        group: t('Pages', 'Páginas'),
        title: t('Lab · Optical Precision & Liquid Lens Showcase', 'Lab · Laboratorio Óptico y Liquid Lens'),
        meta: 'showcase.html',
        shortcut: '',
        keywords: 'lab showcase experiments liquid glass lens playground',
        run: () => navigateToTarget('showcase.html')
      },
      {
        id: 'page-news',
        group: t('Pages', 'Páginas'),
        title: t('Changelog · Release Dispatch Hub', 'Novedades · Historial de Versiones'),
        meta: 'news.html',
        shortcut: '',
        keywords: 'news changelog releases history dispatch version v1.2.0 v1.1.0',
        run: () => navigateToTarget('news.html')
      },
      {
        id: 'sec-arch',
        group: t('Sections', 'Secciones'),
        title: t('Architecture · Asymmetric Bento & Guardrails', 'Arquitectura · Bento Asimétrico y Guardias'),
        meta: 'index.html#architecture',
        shortcut: '',
        keywords: 'architecture bento pillars wordpress fse threejs geo',
        run: () => navigateToTarget('index.html#architecture')
      },
      {
        id: 'sec-playground',
        group: t('Sections', 'Secciones'),
        title: t('Demos · Anti-Slop & Anti-AI Comparator', 'Demos · Comparador Anti-Slop y Anti-IA'),
        meta: 'index.html#playground',
        shortcut: '',
        keywords: 'demos playground unslop comparator tabs lens',
        run: () => navigateToTarget('index.html#playground')
      },
      {
        id: 'sec-auditor',
        group: t('Sections', 'Secciones'),
        title: t('Live DOM & Custom Code Auditor', 'Auditor DOM en Vivo y Código Propio'),
        meta: 'index.html#live-auditor',
        shortcut: '',
        keywords: 'live auditor custom html css paste snippet slop console',
        run: () => navigateToTarget('index.html#live-auditor')
      },
      {
        id: 'sec-quality',
        group: t('Sections', 'Secciones'),
        title: t('Verifiable Quality · 18 QA Dimensions & KPIs', 'Calidad Verificable · 18 Dimensiones QA y KPIs'),
        meta: 'index.html#quality',
        shortcut: '',
        keywords: 'quality kpi wcag dimensions table agentshield',
        run: () => navigateToTarget('index.html#quality')
      },
      {
        id: 'sec-prompts',
        group: t('Sections', 'Secciones'),
        title: t('Agent Prompt Cookbook', 'Recetario de Prompts para Agentes'),
        meta: 'index.html#prompts',
        shortcut: '',
        keywords: 'prompts cookbook /loupe /loupe-audit /loupe-mem copy',
        run: () => navigateToTarget('index.html#prompts')
      },
      {
        id: 'sec-install',
        group: t('Sections', 'Secciones'),
        title: t('Quick Installation · Antigravity & CLI', 'Instalación Rápida · Antigravity y CLI'),
        meta: 'index.html#install',
        shortcut: '',
        keywords: 'install cli agy plugin npm setup claude cursor codex pi',
        run: () => navigateToTarget('index.html#install')
      },

      // All 8 Showcase Labs
      {
        id: 'lab-1',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 1 · Liquid Lens & Spatial Glass Stage', 'Lab 1 · Escenario Liquid Lens y Vidrio Espacial'),
        meta: 'showcase.html#lab-liquid-lens',
        shortcut: '01',
        keywords: 'lab 1 liquid lens spatial console optical loupe morph pill physics spring',
        run: () => navigateToTarget('showcase.html#lab-liquid-lens')
      },
      {
        id: 'lab-2',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 2 · Optical Glass Material Workbench', 'Lab 2 · Banco de Material de Vidrio Óptico'),
        meta: 'showcase.html#lab-glass',
        shortcut: '02',
        keywords: 'lab 2 physical glass workbench blur opacity specular sheen export',
        run: () => navigateToTarget('showcase.html#lab-glass')
      },
      {
        id: 'lab-3',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 3 · Single Top-Left Light Source', 'Lab 3 · Ley de Fuente de Luz Única'),
        meta: 'showcase.html#lab-lighting',
        shortcut: '03',
        keywords: 'lab 3 lighting convex concave specular rim shadow neon',
        run: () => navigateToTarget('showcase.html#lab-lighting')
      },
      {
        id: 'lab-4',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 4 · Strict Concentric Radii', 'Lab 4 · Radios Concéntricos Estrictos'),
        meta: 'showcase.html#lab-concentric',
        shortcut: '04',
        keywords: 'lab 4 concentric radii corner radius padding geometry',
        run: () => navigateToTarget('showcase.html#lab-concentric')
      },
      {
        id: 'lab-5',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 5 · Optical Centering of Asymmetric Icons', 'Lab 5 · Centrado Óptico de Iconos Asimétricos'),
        meta: 'showcase.html#lab-optical',
        shortcut: '05',
        keywords: 'lab 5 optical centering play chevron arrow icon alignment',
        run: () => navigateToTarget('showcase.html#lab-optical')
      },
      {
        id: 'lab-6',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 6 · Live WCAG 2.2 AA Contrast', 'Lab 6 · Contraste WCAG 2.2 AA en Vivo'),
        meta: 'showcase.html#lab-wcag',
        shortcut: '06',
        keywords: 'lab 6 wcag contrast accessibility alpha compositing aa aaa',
        run: () => navigateToTarget('showcase.html#lab-wcag')
      },
      {
        id: 'lab-7',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 7 · Spatial Studio Glass & Micro-Telemetry', 'Lab 7 · Vidrio Espacial y Micro-Telemetría'),
        meta: 'showcase.html#lab-telemetry',
        shortcut: '07',
        keywords: 'lab 7 telemetry horizon scrim svg arc spectrum map floating dock',
        run: () => navigateToTarget('showcase.html#lab-telemetry')
      },
      {
        id: 'lab-8',
        group: t('Showcase Labs', 'Laboratorios'),
        title: t('Lab 8 · Animation Handbook (208 MIT Techniques)', 'Lab 8 · Animation Handbook (208 Técnicas MIT)'),
        meta: 'showcase.html#lab-handbook',
        shortcut: '08',
        keywords: 'lab 8 animation handbook 208 primitives motion flip tactile counter swipe',
        run: () => navigateToTarget('showcase.html#lab-handbook')
      }
    ];
  }

  function buildHandbookItem(entry) {
    const tierLabel =
      entry.tier === 'approved'
        ? t('Approved', 'Aprobada')
        : entry.tier === 'blocked'
          ? t('Blocked', 'Bloqueada')
          : t('Calibrate', 'Calibrar');

    return {
      id: `hb-${entry.slug}`,
      group: t('Animation Handbook (208)', 'Animation Handbook (208)'),
      title: entry.name,
      meta: `${entry.slug} · ${tierLabel} · ${entry.summary}`,
      shortcut: tierLabel,
      keywords: `${entry.slug} ${entry.name} ${entry.summary} ${entry.bestFor} ${entry.cat} ${entry.tier}`,
      run: async () => {
        const prompt = buildLoupeAnimationPrompt(entry, getLang());
        const copied = await copyText(prompt);
        if (getCurrentPageFile() === 'showcase.html') {
          const searchInput = document.getElementById('handbook-search');
          if (searchInput) {
            searchInput.value = entry.slug;
            searchInput.dispatchEvent(new Event('input', { bubbles: true }));
          }
          navigateToTarget('showcase.html#lab-handbook');
        }
        if (copied) {
          emitToast(
            t(`Handbook prompt copied · ${entry.slug}`, `Prompt del catálogo copiado · ${entry.slug}`),
            { tone: entry.tier === 'blocked' ? 'warning' : 'success' }
          );
        } else {
          navigateToTarget('showcase.html#lab-handbook');
        }
      }
    };
  }

  function buildShortcutsItems() {
    return [
      {
        id: 'kbd-cmd',
        group: t('Keyboard Shortcuts', 'Atajos de Teclado'),
        title: t('Open Command Palette', 'Abrir Paleta de Comandos'),
        meta: t('Search pages, 8 Labs, 208 animations & actions', 'Buscar páginas, 8 Labs, 208 animaciones y acciones'),
        shortcut: '⌘K / Ctrl+K',
        keywords: 'shortcut keyboard command palette search',
        run: () => {
          shortcutsMode = false;
          if (inputEl) {
            inputEl.value = '';
            inputEl.focus();
          }
          renderList('');
        }
      },
      {
        id: 'kbd-loupe',
        group: t('Keyboard Shortcuts', 'Atajos de Teclado'),
        title: t('Toggle Loupe Mode Inspector', 'Alternar Inspector Modo Lupa'),
        meta: t('Inspect concentric radii, touch hitboxes, Gestalt & blur', 'Inspeccionar radios, objetivos táctiles, Gestalt y blur'),
        shortcut: 'L',
        keywords: 'shortcut keyboard loupe mode inspector',
        run: () => {
          opts.onToggleLoupe?.();
        }
      },
      {
        id: 'kbd-search',
        group: t('Keyboard Shortcuts', 'Atajos de Teclado'),
        title: t('Focus Changelog Search (on Changelog page)', 'Enfocar búsqueda de novedades (en Changelog)'),
        meta: t('Press / outside inputs on news.html', 'Pulsa / fuera de campos en news.html'),
        shortcut: '/',
        keywords: 'shortcut keyboard slash search changelog',
        run: () => navigateToTarget('news.html')
      },
      {
        id: 'kbd-help',
        group: t('Keyboard Shortcuts', 'Atajos de Teclado'),
        title: t('Open Keyboard Shortcuts Reference', 'Abrir referencia de atajos de teclado'),
        meta: t('Press ? outside text inputs anywhere', 'Pulsa ? fuera de campos de texto en cualquier página'),
        shortcut: '?',
        keywords: 'shortcut keyboard help reference',
        run: () => {}
      }
    ];
  }

  function getFilteredItems(rawQuery) {
    const q = String(rawQuery || '').trim();
    const staticItems = buildStaticItems();

    if (!q && shortcutsMode) {
      return [...buildShortcutsItems(), ...staticItems.slice(0, 6)];
    }

    if (!q) {
      const curated = CURATED_HANDBOOK_SLUGS.map((slug) => getAnimationBySlug(slug))
        .filter(Boolean)
        .map(buildHandbookItem);
      return [...staticItems, ...curated];
    }

    const scoredStatic = staticItems
      .map((item) => ({
        item,
        score: Math.max(
          fuzzyScore(item.title, q),
          fuzzyScore(item.meta, q) * 0.85,
          fuzzyScore(item.keywords, q) * 0.8
        )
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);

    const handbookMatches = queryAnimations({ search: q })
      .slice(0, 12)
      .map(buildHandbookItem);

    return [...scoredStatic, ...handbookMatches];
  }

  function syncActiveOption() {
    if (!listEl || !inputEl) return;
    const rows = Array.from(listEl.querySelectorAll('.loupe-cmd-item'));
    rows.forEach((row, idx) => {
      const active = idx === selectedIndex;
      row.classList.toggle('is-selected', active);
      row.setAttribute('aria-selected', String(active));
      if (active) {
        inputEl.setAttribute('aria-activedescendant', row.id);
        row.scrollIntoView({ block: 'nearest' });
      }
    });
    if (rows.length === 0) {
      inputEl.removeAttribute('aria-activedescendant');
    }
  }

  function executeItem(index) {
    const chosen = visibleItems[index];
    if (!chosen) return;
    const isActionNav = chosen.id.startsWith('page-') || chosen.id.startsWith('sec-') || chosen.id.startsWith('lab-');
    if (chosen.id === 'kbd-cmd') {
      chosen.run();
      return;
    }
    close({ restoreFocus: !isActionNav });
    try {
      chosen.run();
    } catch {
      // Safeguard against individual action failures
    }
  }

  function renderList(query) {
    if (!listEl || !countEl) return;
    visibleItems = getFilteredItems(query);
    selectedIndex = 0;

    const total = visibleItems.length;
    countEl.textContent =
      total === 0
        ? t('No matching commands', 'Sin comandos coincidentes')
        : total === 1
          ? t('1 result', '1 resultado')
          : t(`${total} results`, `${total} resultados`);

    const frag = document.createDocumentFragment();

    if (total === 0) {
      const empty = document.createElement('div');
      empty.className = 'loupe-cmd-empty';
      empty.textContent = t(
        'No pages, labs, actions, or Animation Handbook techniques matched your query.',
        'Ninguna página, laboratorio, acción o técnica del Animation Handbook coincide con tu búsqueda.'
      );
      frag.appendChild(empty);
      listEl.replaceChildren(frag);
      syncActiveOption();
      return;
    }

    let lastGroup = null;
    visibleItems.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const heading = document.createElement('div');
        heading.className = 'loupe-cmd-group-label';
        heading.setAttribute('role', 'presentation');
        heading.textContent = item.group;
        frag.appendChild(heading);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `loupe-cmd-opt-${idx}`;
      btn.className = 'loupe-cmd-item';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === 0));
      btn.dataset.cmdIndex = String(idx);

      const mainCol = document.createElement('span');
      mainCol.className = 'loupe-cmd-item-main';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'loupe-cmd-item-title';
      titleSpan.textContent = item.title;

      const metaSpan = document.createElement('span');
      metaSpan.className = 'loupe-cmd-item-meta';
      metaSpan.textContent = item.meta;

      mainCol.append(titleSpan, metaSpan);
      btn.appendChild(mainCol);

      if (item.shortcut) {
        const kbd = document.createElement('kbd');
        kbd.className = 'loupe-cmd-item-kbd';
        kbd.textContent = item.shortcut;
        btn.appendChild(kbd);
      }

      btn.addEventListener('click', () => executeItem(idx));
      btn.addEventListener('pointermove', () => {
        if (selectedIndex !== idx) {
          selectedIndex = idx;
          syncActiveOption();
        }
      });

      frag.appendChild(btn);
    });

    listEl.replaceChildren(frag);
    syncActiveOption();
  }

  function syncChromeStrings() {
    if (!dialogEl) return;
    if (headingEl) {
      headingEl.textContent = shortcutsMode
        ? t('Keyboard Shortcuts & Command Palette', 'Atajos de Teclado y Paleta de Comandos')
        : t('Loupe Command Palette', 'Paleta de Comandos Loupe');
    }
    if (labelEl) {
      labelEl.textContent = t('Search pages, labs, 208 animations, or actions', 'Buscar páginas, laboratorios, 208 animaciones o acciones');
    }
    if (inputEl) {
      inputEl.placeholder = t(
        'Search pages, 8 labs, 208 animations, theme, or actions...',
        'Buscar páginas, 8 labs, 208 animaciones, tema o acciones...'
      );
    }
    if (closeBtnEl) {
      closeBtnEl.setAttribute('aria-label', t('Close command palette', 'Cerrar paleta de comandos'));
      closeBtnEl.textContent = t('Close', 'Cerrar');
    }
    if (footerEl) {
      footerEl.textContent = t(
        '↑↓ Navigate · ↵ Run · Esc Close · L Loupe Mode · ? Shortcuts',
        '↑↓ Navegar · ↵ Ejecutar · Esc Cerrar · L Modo Lupa · ? Atajos'
      );
    }
  }

  function ensureDialogMounted() {
    if (dialogEl && document.body.contains(dialogEl)) return;

    const existing = document.getElementById(DIALOG_ID);
    if (existing) existing.remove();

    dialogEl = document.createElement('dialog');
    dialogEl.id = DIALOG_ID;
    dialogEl.className = 'loupe-cmd-dialog';
    dialogEl.setAttribute('data-loupe-ignore', 'true');
    dialogEl.setAttribute('aria-labelledby', 'loupe-cmd-heading');

    surfaceEl = document.createElement('div');
    surfaceEl.className = 'loupe-cmd-surface';

    const header = document.createElement('div');
    header.className = 'loupe-cmd-header';

    headingEl = document.createElement('h2');
    headingEl.id = 'loupe-cmd-heading';
    headingEl.className = 'sr-only';

    labelEl = document.createElement('label');
    labelEl.setAttribute('for', INPUT_ID);
    labelEl.className = 'sr-only';

    const searchIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    searchIcon.setAttribute('class', 'loupe-cmd-search-icon');
    searchIcon.setAttribute('width', '18');
    searchIcon.setAttribute('height', '18');
    searchIcon.setAttribute('viewBox', '0 0 24 24');
    searchIcon.setAttribute('fill', 'none');
    searchIcon.setAttribute('stroke', 'currentColor');
    searchIcon.setAttribute('stroke-width', '2');
    searchIcon.setAttribute('aria-hidden', 'true');
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', '11');
    c.setAttribute('cy', '11');
    c.setAttribute('r', '7');
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', '20');
    l.setAttribute('y1', '20');
    l.setAttribute('x2', '16.2');
    l.setAttribute('y2', '16.2');
    searchIcon.append(c, l);

    inputEl = document.createElement('input');
    inputEl.id = INPUT_ID;
    inputEl.type = 'search';
    inputEl.className = 'loupe-cmd-input';
    inputEl.autocomplete = 'off';
    inputEl.spellcheck = false;
    inputEl.setAttribute('role', 'combobox');
    inputEl.setAttribute('aria-expanded', 'true');
    inputEl.setAttribute('aria-controls', LIST_ID);
    inputEl.setAttribute('aria-autocomplete', 'list');

    closeBtnEl = document.createElement('button');
    closeBtnEl.type = 'button';
    closeBtnEl.className = 'loupe-cmd-close';
    closeBtnEl.addEventListener('click', () => close({ restoreFocus: true }));

    header.append(headingEl, labelEl, searchIcon, inputEl, closeBtnEl);

    const statusBar = document.createElement('div');
    statusBar.className = 'loupe-cmd-status';

    countEl = document.createElement('span');
    countEl.id = COUNT_ID;
    countEl.className = 'loupe-cmd-count';
    countEl.setAttribute('aria-live', 'polite');
    statusBar.appendChild(countEl);

    listEl = document.createElement('div');
    listEl.id = LIST_ID;
    listEl.className = 'loupe-cmd-list';
    listEl.setAttribute('role', 'listbox');

    footerEl = document.createElement('div');
    footerEl.className = 'loupe-cmd-footer';

    surfaceEl.append(header, statusBar, listEl, footerEl);
    dialogEl.appendChild(surfaceEl);
    document.body.appendChild(dialogEl);

    inputEl.addEventListener('input', () => {
      shortcutsMode = false;
      syncChromeStrings();
      renderList(inputEl.value);
    });

    dialogEl.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close({ restoreFocus: true });
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (visibleItems.length > 0) {
          selectedIndex = (selectedIndex + 1) % visibleItems.length;
          syncActiveOption();
        }
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (visibleItems.length > 0) {
          selectedIndex = (selectedIndex - 1 + visibleItems.length) % visibleItems.length;
          syncActiveOption();
        }
      } else if (event.key === 'Home' && (!inputEl.value || event.ctrlKey || event.metaKey)) {
        if (visibleItems.length > 0) {
          event.preventDefault();
          selectedIndex = 0;
          syncActiveOption();
        }
      } else if (event.key === 'End' && (!inputEl.value || event.ctrlKey || event.metaKey)) {
        if (visibleItems.length > 0) {
          event.preventDefault();
          selectedIndex = visibleItems.length - 1;
          syncActiveOption();
        }
      } else if (event.key === 'Enter') {
        if (document.activeElement === closeBtnEl) return;
        event.preventDefault();
        executeItem(selectedIndex);
      }
    });

    dialogEl.addEventListener('click', (event) => {
      if (event.target === dialogEl) {
        close({ restoreFocus: true });
      }
    });

    dialogEl.addEventListener('close', () => {
      if (previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) {
        const toFocus = previousFocus;
        previousFocus = null;
        requestAnimationFrame(() => toFocus.focus());
      } else {
        previousFocus = null;
      }
    });

    syncChromeStrings();
  }

  function open({ showShortcuts = false, initialQuery = '' } = {}) {
    if (destroyed) return;
    ensureDialogMounted();
    if (dialogEl.open) {
      if (showShortcuts) {
        shortcutsMode = true;
        inputEl.value = '';
        syncChromeStrings();
        renderList('');
      }
      inputEl.focus();
      return;
    }

    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    shortcutsMode = Boolean(showShortcuts);
    inputEl.value = initialQuery;
    syncChromeStrings();
    renderList(initialQuery);

    if (typeof dialogEl.showModal === 'function') {
      dialogEl.showModal();
    } else {
      dialogEl.setAttribute('open', '');
    }
    requestAnimationFrame(() => {
      inputEl.focus();
      inputEl.select();
    });
  }

  function close({ restoreFocus = true } = {}) {
    if (!dialogEl || !dialogEl.open) return;
    if (!restoreFocus) {
      previousFocus = null;
    }
    if (typeof dialogEl.close === 'function') {
      dialogEl.close();
    } else {
      dialogEl.removeAttribute('open');
    }
  }

  function handleGlobalKeyDown(event) {
    if (destroyed) return;

    // ⌘K / Ctrl+K toggles command palette globally
    if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialogEl && dialogEl.open) {
        close({ restoreFocus: true });
      } else {
        open({ showShortcuts: false });
      }
      return;
    }

    // `?` outside inputs opens Shortcuts & Command Palette
    if (
      event.key === '?' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !isEditableElement(event.target)
    ) {
      event.preventDefault();
      open({ showShortcuts: true });
    }
  }

  function handleTriggerClick(event) {
    if (destroyed) return;
    const trigger = event.target instanceof Element ? event.target.closest('[data-command-trigger]') : null;
    if (!trigger) return;
    event.preventDefault();
    opts.onBeforeOpen?.();
    open({ showShortcuts: false });
  }

  function handleLangChange() {
    if (!dialogEl) return;
    syncChromeStrings();
    if (dialogEl.open) {
      renderList(inputEl?.value || '');
    }
  }

  document.addEventListener('keydown', handleGlobalKeyDown);
  document.addEventListener('click', handleTriggerClick);
  window.addEventListener('loupe:langchange', handleLangChange);

  const instance = {
    open,
    close,
    isOpen: () => Boolean(dialogEl && dialogEl.open),
    isDestroyed: () => destroyed,
    updateOptions(nextOpts = {}) {
      opts = { ...opts, ...nextOpts };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      close({ restoreFocus: false });
      document.removeEventListener('keydown', handleGlobalKeyDown);
      document.removeEventListener('click', handleTriggerClick);
      window.removeEventListener('loupe:langchange', handleLangChange);
      if (dialogEl) {
        dialogEl.remove();
        dialogEl = null;
      }
      if (activeInstance === instance) {
        activeInstance = null;
      }
    }
  };

  activeInstance = instance;
  return instance;
}

export function openCommandPalette(options = {}) {
  if (!activeInstance || activeInstance.isDestroyed()) {
    initCommandPalette();
  }
  activeInstance?.open(options);
}

export function closeCommandPalette(options = {}) {
  activeInstance?.close(options);
}
