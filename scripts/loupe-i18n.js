/**
 * Loupe v1.1.0 — Zero-Dependency Bilingual i18n Engine (EN primary / ES toggle)
 * Persists user preference in localStorage (`loupe-lang`), honors `?lang=en|es`,
 * captures original English DOM text losslessly so toggling EN <-> ES never drifts,
 * updates `<html lang>`, `<title>`, `<meta name="description">`, text, HTML, and
 * semantic attributes, and dispatches `loupe:langchange` for dynamic JS modules.
 */

export const STORAGE_LANG_KEY = 'loupe-lang';
const SUPPORTED_LANGS = new Set(['en', 'es']);

let currentLang = 'en';
let activeEsDict = {};
let initialized = false;

const enTextDefaults = new WeakMap();
const enHtmlDefaults = new WeakMap();
const enAttrDefaults = new WeakMap();
let enDocTitle = '';
let enMetaDesc = '';

function normalizeLang(value) {
  const clean = String(value || '').trim().toLowerCase().slice(0, 2);
  return SUPPORTED_LANGS.has(clean) ? clean : 'en';
}

function readInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang && SUPPORTED_LANGS.has(paramLang.toLowerCase())) {
      const normalized = paramLang.toLowerCase();
      window.localStorage.setItem(STORAGE_LANG_KEY, normalized);
      return normalized;
    }
  } catch {
    // Ignore URL/storage errors in restricted contexts
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (stored && SUPPORTED_LANGS.has(stored)) return stored;
  } catch {
    // Ignore storage errors
  }

  return 'en';
}

function writeStoredLang(lang) {
  try {
    window.localStorage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function rememberAttr(el, attrName) {
  let map = enAttrDefaults.get(el);
  if (!map) {
    map = new Map();
    enAttrDefaults.set(el, map);
  }
  if (!map.has(attrName)) {
    map.set(attrName, el.getAttribute(attrName) || '');
  }
  return map.get(attrName);
}

const ATTR_BINDINGS = [
  { dataAttr: 'data-i18n-title', targetAttr: 'title' },
  { dataAttr: 'data-i18n-aria-label', targetAttr: 'aria-label' },
  { dataAttr: 'data-i18n-aria', targetAttr: 'aria-label' },
  { dataAttr: 'data-i18n-placeholder', targetAttr: 'placeholder' },
  { dataAttr: 'data-i18n-alt', targetAttr: 'alt' },
  { dataAttr: 'data-i18n-data-copy', targetAttr: 'data-copy' },
  { dataAttr: 'data-i18n-data-row-summary', targetAttr: 'data-row-summary' },
  { dataAttr: 'data-i18n-data-label', targetAttr: 'data-label' }
];

function isReducedMotionPreferred() {
  return Boolean(
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function animateLanguageSettle() {
  if (isReducedMotionPreferred()) return;
  const mainEl = document.querySelector('main');
  if (!mainEl || typeof mainEl.animate !== 'function') return;
  try {
    mainEl.animate(
      [{ opacity: 0.78 }, { opacity: 1 }],
      {
        duration: 120,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'none'
      }
    );
  } catch {
    // Ignore animation errors in unsupported environments
  }
}

function applyDomTranslations(lang) {
  const isEs = lang === 'es';
  document.documentElement.lang = lang;

  // Document title & meta description
  if (!enDocTitle) enDocTitle = document.title;
  const metaDescEl = document.querySelector('meta[name="description"]');
  if (metaDescEl && !enMetaDesc) {
    enMetaDesc = metaDescEl.getAttribute('content') || '';
  }

  if (activeEsDict['meta.title']) {
    document.title = isEs ? activeEsDict['meta.title'] : enDocTitle;
  }
  if (metaDescEl && activeEsDict['meta.description']) {
    metaDescEl.setAttribute('content', isEs ? activeEsDict['meta.description'] : enMetaDesc);
  }

  // Plain text nodes
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    if (!enTextDefaults.has(el)) {
      enTextDefaults.set(el, el.textContent);
    }
    if (isEs && Object.prototype.hasOwnProperty.call(activeEsDict, key)) {
      el.textContent = activeEsDict[key];
    } else {
      el.textContent = enTextDefaults.get(el);
    }
  });

  // Rich inline HTML nodes (strong, code, em, sub, entities)
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (!key) return;
    if (!enHtmlDefaults.has(el)) {
      enHtmlDefaults.set(el, el.innerHTML);
    }
    if (isEs && Object.prototype.hasOwnProperty.call(activeEsDict, key)) {
      el.innerHTML = activeEsDict[key];
    } else {
      el.innerHTML = enHtmlDefaults.get(el);
    }
  });

  // Semantic & interactive attributes
  ATTR_BINDINGS.forEach(({ dataAttr, targetAttr }) => {
    document.querySelectorAll(`[${dataAttr}]`).forEach((el) => {
      const key = el.getAttribute(dataAttr);
      if (!key) return;
      const enVal = rememberAttr(el, targetAttr);
      if (isEs && Object.prototype.hasOwnProperty.call(activeEsDict, key)) {
        el.setAttribute(targetAttr, activeEsDict[key]);
      } else {
        el.setAttribute(targetAttr, enVal);
      }
    });
  });

  // Synchronize desktop/drawer EN|ES segmented buttons
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    const active = btn.getAttribute('data-set-lang') === lang;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  // Synchronize compact mobile toggle button
  const mobileLangBtn = document.getElementById('mobile-lang-btn');
  if (mobileLangBtn) {
    const labelEl = mobileLangBtn.querySelector('.lang-icon-label');
    if (labelEl) {
      labelEl.textContent = lang.toUpperCase();
    }
    const nextLabel = isEs ? 'Cambiar idioma a inglés' : 'Switch language to Spanish';
    mobileLangBtn.setAttribute('aria-label', nextLabel);
    mobileLangBtn.setAttribute('title', nextLabel);
    mobileLangBtn.setAttribute('aria-pressed', String(isEs));
  }
}

export function getLang() {
  return currentLang;
}

export function t(enText, esText) {
  return currentLang === 'es' ? esText : enText;
}

export function setLang(lang, { persist = true, notify = true } = {}) {
  const normalized = normalizeLang(lang);
  const changed = normalized !== currentLang;
  currentLang = normalized;

  if (persist) {
    writeStoredLang(normalized);
  }

  applyDomTranslations(normalized);

  if (notify && changed) {
    animateLanguageSettle();
  }

  if (notify) {
    window.dispatchEvent(
      new CustomEvent('loupe:langchange', {
        detail: { lang: normalized }
      })
    );
  }

  return normalized;
}

export function initLoupeI18n(esDict = {}) {
  activeEsDict = { ...activeEsDict, ...esDict };

  if (!initialized) {
    initialized = true;
    currentLang = readInitialLang();

    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-set-lang') || 'en';
        if (target !== currentLang) {
          setLang(target, { persist: true, notify: true });
        }
      });
    });

    const mobileLangBtn = document.getElementById('mobile-lang-btn');
    if (mobileLangBtn) {
      mobileLangBtn.addEventListener('click', () => {
        setLang(currentLang === 'en' ? 'es' : 'en', { persist: true, notify: true });
      });
    }
  }

  applyDomTranslations(currentLang);
  return currentLang;
}
