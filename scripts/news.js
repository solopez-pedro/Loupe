/**
 * Loupe v1.1.0 — Changelog Page (Industrial Ice-Glass & Liquid Lens Motion)
 * Initializes shared single-DOM header, persistent theme/font/EN-ES language state,
 * and accessible navigation drawer (< 880px) via scripts/loupe-chrome.js.
 */
import { initLoupeChrome } from './loupe-chrome.js';
import { NEWS_ES } from './i18n-es.js';

document.addEventListener('DOMContentLoaded', () => {
  initLoupeChrome({ pageI18n: NEWS_ES });
});
