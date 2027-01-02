/**
 * Loupe v1.2.0 ("Complete Optical Suite") — Shared Single-DOM Site Chrome
 * Centralizes:
 *   - Responsive single-<nav> drawer (< 880px), focus trap + inert, dynamic --header-height
 *   - Persistent theme, font-size & EN/ES i18n (loupe-theme / loupe-font / loupe-lang)
 *   - MPA CSS View Transitions Level 2 directional coordination (pageswap / pagereveal)
 *   - Optical Iris (circle-reveal) same-document View Transition on user theme toggles
 *   - Scroll-linked 2px optical progress hairline & [data-scrolled="true"] elevation deference
 *   - Site-wide Loupe Mode (L), Global Command Palette (⌘K / Ctrl+K / ?), and unified
 *     Dynamic Pill toast singleton (`showSuiteToast` + `loupe:toast` CustomEvent)
 */

import { initLoupeI18n, getLang, setLang, t } from './loupe-i18n.js';
import { SHARED_ES } from './i18n-es.js';
import { initLoupeOverlay } from './loupe-overlay.js';
import { initCommandPalette } from './loupe-command.js';
import { createDynamicPill } from './liquid-lens.js';

const STORAGE_THEME_KEY = 'loupe-theme';
const STORAGE_FONT_KEY = 'loupe-font';
const DESKTOP_BREAKPOINT = 880;
const SUITE_PILL_ID = 'loupe-suite-pill';
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let suitePillEl = null;
let suitePillCtrl = null;
let suitePillActionBtn = null;
let activePillActionHandler = null;
let toastListenerBound = false;
let mpaListenersBound = false;

function readStorage(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val || fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

function isReducedMotionPreferred() {
  return Boolean(
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function resolveEffectiveTheme(mode) {
  if (mode === 'dark' || mode === 'light') return mode;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getPageRank(urlLike) {
  try {
    const url = new URL(urlLike, window.location.href);
    const file = (url.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === 'showcase.html') return 1;
    if (file === 'news.html') return 2;
    return 0;
  } catch {
    return 0;
  }
}

function initMpaViewTransitionTypes() {
  if (mpaListenersBound || typeof window === 'undefined') return;
  mpaListenersBound = true;

  window.addEventListener('pageswap', (event) => {
    if (!event || !event.viewTransition || isReducedMotionPreferred()) return;
    const destUrl = event.activation?.entry?.url;
    if (!destUrl) return;
    const fromRank = getPageRank(window.location.href);
    const toRank = getPageRank(destUrl);
    const direction = toRank < fromRank ? 'nav-back' : 'nav-forward';
    try {
      event.viewTransition.types?.add(direction);
    } catch {
      // Ignore if types API is unsupported
    }
  });

  window.addEventListener('pagereveal', (event) => {
    if (!event || !event.viewTransition || isReducedMotionPreferred()) return;
    const fromUrl = window.navigation?.activation?.from?.url;
    if (!fromUrl) return;
    const fromRank = getPageRank(fromUrl);
    const toRank = getPageRank(window.location.href);
    const direction = toRank < fromRank ? 'nav-back' : 'nav-forward';
    try {
      event.viewTransition.types?.add(direction);
    } catch {
      // Ignore if types API is unsupported
    }
  });
}

function ensureSuitePill() {
  if (suitePillCtrl && suitePillEl && document.body.contains(suitePillEl)) {
    return suitePillCtrl;
  }

  let el = document.getElementById(SUITE_PILL_ID);
  if (!el) {
    el = document.createElement('div');
    el.id = SUITE_PILL_ID;
    el.className = 'loupe-dynamic-pill loupe-suite-pill';
    el.setAttribute('data-loupe-ignore', 'true');
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-atomic', 'true');

    const dot = document.createElement('span');
    dot.className = 'loupe-dynamic-pill-dot';
    dot.setAttribute('aria-hidden', 'true');

    const textSpan = document.createElement('span');
    textSpan.className = 'loupe-dynamic-pill-text';
    textSpan.setAttribute('data-pill-text', '');

    suitePillActionBtn = document.createElement('button');
    suitePillActionBtn.type = 'button';
    suitePillActionBtn.className = 'loupe-dynamic-pill-action';
    suitePillActionBtn.hidden = true;
    suitePillActionBtn.addEventListener('click', () => {
      const fn = activePillActionHandler;
      activePillActionHandler = null;
      if (suitePillActionBtn) suitePillActionBtn.hidden = true;
      suitePillCtrl?.hide();
      if (typeof fn === 'function') fn();
    });

    el.append(dot, textSpan, suitePillActionBtn);
    document.body.appendChild(el);
  } else {
    suitePillActionBtn = el.querySelector('.loupe-dynamic-pill-action');
  }

  suitePillEl = el;
  suitePillCtrl = createDynamicPill({
    element: el,
    preset: 'snappy',
    defaultDuration: 2800
  });
  return suitePillCtrl;
}

/**
 * Displays the unified site-wide Dynamic Pill toast (CLS = 0, 0 extra blur).
 */
export function showSuiteToast(message, options = {}) {
  if (!message || typeof document === 'undefined' || !document.body) return;
  const ctrl = ensureSuitePill();
  const { tone = 'neutral', duration = 2800, actionLabel = '', onAction = null } = options;

  if (suitePillActionBtn) {
    if (actionLabel && typeof onAction === 'function') {
      activePillActionHandler = onAction;
      suitePillActionBtn.textContent = String(actionLabel);
      suitePillActionBtn.hidden = false;
    } else {
      activePillActionHandler = null;
      suitePillActionBtn.hidden = true;
    }
  }

  ctrl.show(String(message), { tone, duration });
}

function bindGlobalToastListener() {
  if (toastListenerBound || typeof window === 'undefined') return;
  toastListenerBound = true;
  window.addEventListener('loupe:toast', (event) => {
    const detail = event?.detail;
    if (!detail || !detail.message) return;
    showSuiteToast(detail.message, detail);
  });
}

function resolveOriginPoint(origin) {
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;

  if (origin && typeof origin.clientX === 'number' && typeof origin.clientY === 'number' && (origin.clientX > 0 || origin.clientY > 0)) {
    return { x: origin.clientX, y: origin.clientY };
  }
  if (origin instanceof Element) {
    const rect = origin.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
  }
  return { x: vw * 0.85, y: 32 };
}

export function initLoupeChrome(options = {}) {
  const { onThemeChange, onFontChange, onLangChange, pageI18n = {} } = options;

  // Initialize bilingual i18n first (EN primary, ES toggle)
  initLoupeI18n({ ...SHARED_ES, ...pageI18n });
  initMpaViewTransitionTypes();
  bindGlobalToastListener();

  const header = document.getElementById('site-header') || document.querySelector('.site-header');
  const nav = document.getElementById('primary-nav') || document.querySelector('.site-nav');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileThemeBtn = document.getElementById('mobile-theme-btn');
  const themeButtons = Array.from(document.querySelectorAll('[data-set-theme]'));
  const fontButtons = Array.from(document.querySelectorAll('[data-set-font]'));
  const desktopQuery = window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT}px)`);
  const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

  let currentTheme = readStorage(STORAGE_THEME_KEY, 'auto');
  let currentFont = readStorage(STORAGE_FONT_KEY, 'standard');
  let drawerOpen = false;

  // Prepare mobile sun/moon SVGs for smooth compositor icon morph
  if (mobileThemeBtn) {
    mobileThemeBtn.querySelector('.icon-sun')?.removeAttribute('hidden');
    mobileThemeBtn.querySelector('.icon-moon')?.removeAttribute('hidden');
  }

  // --------------------------------------------------------------------------
  // 1. Dynamic --header-height + Scroll Progress Hairline & Elevation Deference
  // --------------------------------------------------------------------------
  let progressBarEl = null;
  if (header) {
    progressBarEl = header.querySelector('.header-scroll-progress');
    if (!progressBarEl) {
      progressBarEl = document.createElement('span');
      progressBarEl.className = 'header-scroll-progress';
      progressBarEl.setAttribute('aria-hidden', 'true');
      header.appendChild(progressBarEl);
    }
  }

  const supportsScrollTimeline =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline: scroll(root)');

  let scrollRafId = 0;

  function syncScrollState() {
    scrollRafId = 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.dataset.scrolled = scrollY > 8 ? 'true' : 'false';
    }
    if (progressBarEl && !supportsScrollTimeline) {
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.max(0, Math.min(1, scrollY / docHeight));
      progressBarEl.style.setProperty('--scroll-progress', ratio.toFixed(4));
    }
  }

  function onScroll() {
    if (scrollRafId) return;
    scrollRafId = window.requestAnimationFrame(syncScrollState);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  syncScrollState();

  function syncHeaderHeight() {
    if (!header) return;
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (height > 0) {
      document.documentElement.style.setProperty('--header-height', `${height}px`);
    }
  }

  // --------------------------------------------------------------------------
  // 2. Persistent Theme + Optical Iris Transition + Synchronized Icon Morph
  // --------------------------------------------------------------------------
  function updateMobileThemeIcon(effective) {
    if (!mobileThemeBtn) return;
    const isDark = effective === 'dark';
    mobileThemeBtn.classList.toggle('is-dark', isDark);
    mobileThemeBtn.setAttribute('aria-pressed', String(isDark));
    const label = isDark
      ? t('Switch to light mode', 'Cambiar a modo claro')
      : t('Switch to dark mode', 'Cambiar a modo oscuro');
    mobileThemeBtn.setAttribute('aria-label', label);
    mobileThemeBtn.setAttribute('title', label);
  }

  function syncMenuToggleLabel() {
    if (!menuToggle) return;
    const label = drawerOpen
      ? t('Close navigation menu', 'Cerrar menú de navegación')
      : t('Open navigation menu', 'Abrir menú de navegación');
    menuToggle.setAttribute('aria-label', label);
  }

  function commitThemeDom(normalized, { persist, notify }) {
    currentTheme = normalized;

    if (normalized === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', normalized);
    }

    themeButtons.forEach((btn) => {
      const active = btn.getAttribute('data-set-theme') === normalized;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const effective = resolveEffectiveTheme(normalized);
    updateMobileThemeIcon(effective);

    if (persist) writeStorage(STORAGE_THEME_KEY, normalized);
    if (notify) {
      window.dispatchEvent(
        new CustomEvent('loupe:themechange', {
          detail: { mode: normalized, effective }
        })
      );
      if (typeof onThemeChange === 'function') {
        onThemeChange(effective, normalized);
      }
    }
  }

  let activeThemeVt = null;
  let activeThemeVtTimer = 0;

  function clearThemeVtState(vtRef = null) {
    if (vtRef && activeThemeVt !== vtRef) return;
    if (activeThemeVtTimer) {
      window.clearTimeout(activeThemeVtTimer);
      activeThemeVtTimer = 0;
    }
    activeThemeVt = null;
    document.documentElement.removeAttribute('data-vt-kind');
  }

  function applyTheme(mode, { persist = true, notify = true, transition = false, origin = null } = {}) {
    const normalized = mode === 'light' || mode === 'dark' ? mode : 'auto';
    const prevEffective = resolveEffectiveTheme(currentTheme);
    const nextEffective = resolveEffectiveTheme(normalized);
    const root = document.documentElement;

    if (activeThemeVt) {
      try {
        activeThemeVt.skipTransition();
      } catch {
        // Ignore if previous transition already settled
      }
      clearThemeVtState();
    }

    const canIris =
      transition &&
      prevEffective !== nextEffective &&
      typeof document.startViewTransition === 'function' &&
      !isReducedMotionPreferred();

    if (!canIris) {
      root.removeAttribute('data-vt-kind');
      commitThemeDom(normalized, { persist, notify });
      return;
    }

    const { x, y } = resolveOriginPoint(origin);
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const endRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 32;

    root.style.setProperty('--vt-x', `${Math.round(x)}px`);
    root.style.setProperty('--vt-y', `${Math.round(y)}px`);
    root.style.setProperty('--vt-r', `${Math.ceil(endRadius)}px`);
    root.setAttribute('data-vt-kind', 'theme-iris');

    try {
      const vt = document.startViewTransition(() => {
        commitThemeDom(normalized, { persist, notify });
      });
      activeThemeVt = vt;
      activeThemeVtTimer = window.setTimeout(() => clearThemeVtState(vt), 600);
      vt.finished
        .catch(() => {})
        .finally(() => clearThemeVtState(vt));
    } catch {
      clearThemeVtState();
      commitThemeDom(normalized, { persist, notify });
    }
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      applyTheme(btn.getAttribute('data-set-theme') || 'auto', {
        transition: true,
        origin: event?.clientX || event?.clientY ? event : btn
      });
    });
  });

  if (mobileThemeBtn) {
    mobileThemeBtn.addEventListener('click', (event) => {
      const effective = resolveEffectiveTheme(currentTheme);
      applyTheme(effective === 'dark' ? 'light' : 'dark', {
        transition: true,
        origin: event?.clientX || event?.clientY ? event : mobileThemeBtn
      });
    });
  }

  darkSchemeQuery.addEventListener('change', () => {
    if (currentTheme === 'auto') {
      const effective = resolveEffectiveTheme('auto');
      updateMobileThemeIcon(effective);
      window.dispatchEvent(
        new CustomEvent('loupe:themechange', {
          detail: { mode: 'auto', effective }
        })
      );
      if (typeof onThemeChange === 'function') {
        onThemeChange(effective, 'auto');
      }
    }
  });

  // --------------------------------------------------------------------------
  // 3. Persistent Font Size (Desktop & Mobile) + Synchronized aria-pressed
  // --------------------------------------------------------------------------
  function applyFontSize(size, { persist = true, notify = true } = {}) {
    const normalized = size === 'small' || size === 'large' ? size : 'standard';
    currentFont = normalized;

    if (normalized === 'small') {
      document.documentElement.style.fontSize = '92%';
    } else if (normalized === 'large') {
      document.documentElement.style.fontSize = '112%';
    } else {
      document.documentElement.style.fontSize = '';
    }

    fontButtons.forEach((btn) => {
      const active = btn.getAttribute('data-set-font') === normalized;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (persist) writeStorage(STORAGE_FONT_KEY, normalized);
    requestAnimationFrame(syncHeaderHeight);
    if (notify && typeof onFontChange === 'function') {
      onFontChange(normalized);
    }
  }

  fontButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFontSize(btn.getAttribute('data-set-font') || 'standard');
    });
  });

  // --------------------------------------------------------------------------
  // 4. Single-<nav> Responsive Drawer (< 880px): inert, Focus Trap, Escape
  // --------------------------------------------------------------------------
  const backgroundLandmarks = Array.from(document.querySelectorAll('main, footer.site-footer'));

  function setBackgroundInert(isInert) {
    backgroundLandmarks.forEach((el) => {
      el.inert = isInert;
    });
  }

  function getDrawerFocusables() {
    if (!nav) return [];
    const navItems = Array.from(nav.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.hidden && el.offsetParent !== null
    );
    return menuToggle ? [...navItems, menuToggle] : navItems;
  }

  function syncNavInertState() {
    if (!nav) return;
    if (desktopQuery.matches) {
      drawerOpen = false;
      nav.classList.remove('is-open');
      nav.inert = false;
      nav.removeAttribute('aria-hidden');
      setBackgroundInert(false);
      document.body.classList.remove('drawer-open');
      if (menuToggle) {
        menuToggle.classList.remove('is-active');
        menuToggle.setAttribute('aria-expanded', 'false');
        syncMenuToggleLabel();
      }
    } else if (!drawerOpen) {
      nav.classList.remove('is-open');
      nav.inert = true;
      nav.setAttribute('aria-hidden', 'true');
      setBackgroundInert(false);
      document.body.classList.remove('drawer-open');
      if (menuToggle) {
        menuToggle.classList.remove('is-active');
        menuToggle.setAttribute('aria-expanded', 'false');
        syncMenuToggleLabel();
      }
    }
    syncHeaderHeight();
  }

  function openDrawer() {
    if (!nav || !menuToggle || desktopQuery.matches) return;
    drawerOpen = true;
    syncHeaderHeight();
    nav.inert = false;
    nav.setAttribute('aria-hidden', 'false');
    nav.classList.add('is-open');
    setBackgroundInert(true);
    menuToggle.classList.add('is-active');
    menuToggle.setAttribute('aria-expanded', 'true');
    syncMenuToggleLabel();
    document.body.classList.add('drawer-open');

    const firstNavLink = nav.querySelector('a[href], button:not([disabled])');
    if (firstNavLink) {
      requestAnimationFrame(() => firstNavLink.focus());
    }
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!nav || !menuToggle) return;
    const wasOpen = drawerOpen;
    drawerOpen = false;
    nav.classList.remove('is-open');
    setBackgroundInert(false);
    menuToggle.classList.remove('is-active');
    menuToggle.setAttribute('aria-expanded', 'false');
    syncMenuToggleLabel();
    document.body.classList.remove('drawer-open');

    if (!desktopQuery.matches) {
      nav.inert = true;
      nav.setAttribute('aria-hidden', 'true');
    }

    if (wasOpen && restoreFocus && !desktopQuery.matches) {
      menuToggle.focus();
    }
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      if (drawerOpen) {
        closeDrawer({ restoreFocus: true });
      } else {
        openDrawer();
      }
    });

    nav.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', () => {
        if (!desktopQuery.matches && drawerOpen) {
          closeDrawer({ restoreFocus: false });
        }
      });
    });

    document.addEventListener('keydown', (event) => {
      if (!drawerOpen || desktopQuery.matches) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer({ restoreFocus: true });
        return;
      }

      if (event.key === 'Tab') {
        const focusables = getDrawerFocusables();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const idx = focusables.indexOf(document.activeElement);

        if (idx === -1) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && idx === 0) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && idx === focusables.length - 1) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    document.addEventListener('click', (event) => {
      if (!drawerOpen || desktopQuery.matches) return;
      const target = event.target;
      if (header && !header.contains(target)) {
        closeDrawer({ restoreFocus: true });
      }
    });
  }

  window.addEventListener('loupe:langchange', (event) => {
    const lang = event?.detail?.lang || getLang();
    updateMobileThemeIcon(resolveEffectiveTheme(currentTheme));
    syncMenuToggleLabel();
    requestAnimationFrame(syncHeaderHeight);
    if (typeof onLangChange === 'function') {
      onLangChange(lang);
    }
  });

  desktopQuery.addEventListener('change', syncNavInertState);
  window.addEventListener('resize', syncHeaderHeight, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Apply persisted state immediately without flicker or transition
  applyTheme(currentTheme, { persist: false, notify: false, transition: false });
  applyFontSize(currentFont, { persist: false, notify: false });
  syncNavInertState();

  // --------------------------------------------------------------------------
  // 5. Site-Wide Loupe Mode (L) & Global Command Palette (⌘K / Ctrl+K / ?)
  // --------------------------------------------------------------------------
  const loupeOverlay = initLoupeOverlay();
  const commandPalette = initCommandPalette({
    onBeforeOpen: () => {
      if (drawerOpen) closeDrawer({ restoreFocus: false });
    },
    onSetTheme: (mode, opts = {}) => applyTheme(mode, { persist: true, notify: true, ...opts }),
    onSetFont: (size) => applyFontSize(size, { persist: true, notify: true }),
    onSetLang: (lang) => setLang(lang, { persist: true, notify: true }),
    onToggleLoupe: () => loupeOverlay.toggle()
  });

  return {
    applyTheme,
    applyFontSize,
    setLang,
    getLang,
    closeDrawer,
    showToast: showSuiteToast,
    loupeOverlay,
    commandPalette,
    getTheme: () => currentTheme,
    getEffectiveTheme: () => resolveEffectiveTheme(currentTheme),
    getFontSize: () => currentFont
  };
}

export const initSiteChrome = initLoupeChrome;
