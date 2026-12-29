/**
 * Loupe v1.1.0 — Novedades (Industrial Ice-Glass & Liquid Lens Motion)
 * Inicializa la cabecera única compartida, persistencia de tema/lectura y
 * panel de navegación accesible (< 880px) vía scripts/loupe-chrome.js.
 */
import { initLoupeChrome } from './loupe-chrome.js';

document.addEventListener('DOMContentLoaded', () => {
  initLoupeChrome();
});
