/**
 * WebAtelier v3.1.0 — Novedades
 * Inicializa la cabecera única compartida, persistencia de tema/lectura y
 * drawer accesible (< 880px) vía scripts/site-chrome.js.
 */
import { initSiteChrome } from './site-chrome.js';

document.addEventListener('DOMContentLoaded', () => {
  initSiteChrome();
});
