/**
 * Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion") — Shared Single-DOM Site Chrome
 * Centralizes responsive single-<nav> drawer (< 880px), focus trap + inert,
 * dynamic --header-height measurement, persistent theme, font-size & language
 * state via localStorage (loupe-theme / loupe-font / loupe-lang), synchronized
 * aria-pressed, dynamic sun/moon icon, EN/ES switcher, and CustomEvents
 * `loupe:themechange` and `loupe:langchange`.
 */

import { initLoupeI18n, getLang, setLang, t } from './loupe-i18n.js';
import { SHARED_ES } from './i18n-es.js';

const STORAGE_THEME_KEY = 'loupe-theme';
const STORAGE_FONT_KEY = 'loupe-font';
const DESKTOP_BREAKPOINT = 880;
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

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

export function resolveEffectiveTheme(mode) {
  if (mode === 'dark' || mode === 'light') return mode;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function initLoupeChrome(options = {}) {
  const { onThemeChange, onFontChange, onLangChange, pageI18n = {} } = options;

  // Initialize bilingual i18n first (EN primary, ES toggle)
  initLoupeI18n({ ...SHARED_ES, ...pageI18n });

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

  // --------------------------------------------------------------------------
  // 1. Dynamic --header-height (no hardcoded drift on A+ or safe-area)
  // --------------------------------------------------------------------------
  function syncHeaderHeight() {
    if (!header) return;
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (height > 0) {
      document.documentElement.style.setProperty('--header-height', `${height}px`);
    }
  }

  // --------------------------------------------------------------------------
  // 2. Persistent Theme + Synchronized aria-pressed + Dynamic Sun/Moon Icon
  // --------------------------------------------------------------------------
  function updateMobileThemeIcon(effective) {
    if (!mobileThemeBtn) return;
    const isDark = effective === 'dark';
    const sunIcon = mobileThemeBtn.querySelector('.icon-sun');
    const moonIcon = mobileThemeBtn.querySelector('.icon-moon');
    mobileThemeBtn.classList.toggle('is-dark', isDark);
    if (sunIcon) sunIcon.toggleAttribute('hidden', isDark);
    if (moonIcon) moonIcon.toggleAttribute('hidden', !isDark);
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

  function applyTheme(mode, { persist = true, notify = true } = {}) {
    const normalized = mode === 'light' || mode === 'dark' ? mode : 'auto';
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

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.getAttribute('data-set-theme') || 'auto');
    });
  });

  if (mobileThemeBtn) {
    mobileThemeBtn.addEventListener('click', () => {
      const effective = resolveEffectiveTheme(currentTheme);
      applyTheme(effective === 'dark' ? 'light' : 'dark');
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
    // Match actual DOM order: <nav id="primary-nav"> appears before #menu-toggle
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

  // Apply persisted state immediately without flicker
  applyTheme(currentTheme, { persist: false, notify: false });
  applyFontSize(currentFont, { persist: false, notify: false });
  syncNavInertState();

  return {
    applyTheme,
    applyFontSize,
    setLang,
    getLang,
    closeDrawer,
    getTheme: () => currentTheme,
    getEffectiveTheme: () => resolveEffectiveTheme(currentTheme),
    getFontSize: () => currentFont
  };
}

export const initSiteChrome = initLoupeChrome;
