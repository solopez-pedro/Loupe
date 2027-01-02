import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('screenshots');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const URL = process.argv[2] || process.env.LOUPE_URL || 'https://solopez-pedro.github.io/Loupe/';

async function run() {
  console.log(`Starting automated Loupe v1.2.0 screenshot capture with Chromium (${URL})...`);
  const browser = await chromium.launch();

  // 1. Desktop (1440x900) Retina HD
  const contextDesktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });
  const page = await contextDesktop.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });

  // 01. Hero Desktop
  console.log('Capturing: 01-hero-desktop.png');
  await page.screenshot({ path: path.join(OUT_DIR, '01-hero-desktop.png') });

  // 02. Technical Comparison & Verifiable Quality (#quality)
  const qualitySection = page.locator('#quality');
  if ((await qualitySection.count()) > 0) {
    console.log('Capturing: 02-comparativa-tecnica.png');
    await qualitySection.screenshot({ path: path.join(OUT_DIR, '02-comparativa-tecnica.png') });
  }

  // 03. Architecture Bento Grid (#architecture)
  const architectureSection = page.locator('#architecture');
  if ((await architectureSection.count()) > 0) {
    console.log('Capturing: 03-bento-grid-arquitectura.png');
    await architectureSection.screenshot({ path: path.join(OUT_DIR, '03-bento-grid-arquitectura.png') });
  }

  // 04 & 05: Interactive Playground (Anti-AI Comparator)
  const antiAiTabBtn = page.locator('[data-tab="tab-anti-ai"]');
  const playgroundSection = page.locator('#tab-anti-ai');
  const btnToggleBad = page.locator('#toggle-state-bad');
  const btnToggleGood = page.locator('#toggle-state-good');

  if ((await antiAiTabBtn.count()) > 0) {
    await antiAiTabBtn.click();
    await page.waitForTimeout(200);
  }

  if ((await btnToggleBad.count()) > 0 && (await playgroundSection.count()) > 0) {
    console.log('Capturing: 04-playground-cliche-ia.png (AI clichés state)');
    await btnToggleBad.click();
    await page.waitForTimeout(300);
    await playgroundSection.screenshot({ path: path.join(OUT_DIR, '04-playground-cliche-ia.png') });

    console.log('Capturing: 05-playground-loupe-puro.png (Curated Loupe state)');
    await btnToggleGood.click();
    await page.waitForTimeout(300);
    await playgroundSection.screenshot({ path: path.join(OUT_DIR, '05-playground-loupe-puro.png') });
  }

  // 06. Loupe Mode (Live Optical Overlay)
  const loupeToggleBtn = page.locator('[data-loupe-toggle]').first();
  if ((await loupeToggleBtn.count()) > 0) {
    console.log('Capturing: 06-modo-lupa-overlay.png');
    await loupeToggleBtn.click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, '06-modo-lupa-overlay.png') });
    await loupeToggleBtn.click();
    await page.waitForTimeout(200);
  }

  // 07. Full Page Desktop
  console.log('Capturing: 07-pagina-completa-desktop.png');
  await page.screenshot({ path: path.join(OUT_DIR, '07-pagina-completa-desktop.png'), fullPage: true });

  await contextDesktop.close();

  // 08. Mobile View (iPhone 375x812)
  console.log('Capturing: 08-vista-movil-iphone.png');
  const contextMobile = await browser.newContext({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });
  const pageMobile = await contextMobile.newPage();
  await pageMobile.goto(URL, { waitUntil: 'networkidle' });
  await pageMobile.screenshot({ path: path.join(OUT_DIR, '08-vista-movil-iphone.png') });

  // 09. Mobile Navigation Drawer (Single-DOM <nav> Open)
  console.log('Capturing: 09-menu-drawer-movil.png');
  const menuBtn = pageMobile.locator('#menu-toggle');
  if ((await menuBtn.count()) > 0) {
    await menuBtn.click();
    await pageMobile.waitForTimeout(400);
    await pageMobile.screenshot({ path: path.join(OUT_DIR, '09-menu-drawer-movil.png') });
  }

  await contextMobile.close();
  await browser.close();

  console.log(`\nLoupe screenshots generated cleanly in: ${OUT_DIR}`);
}

run().catch((err) => {
  console.error('Error generating screenshots:', err);
  process.exit(1);
});
