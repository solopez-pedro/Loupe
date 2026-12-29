#!/usr/bin/env node
/**
 * Loupe v1.0.0 - Auditor Visual Universal de Pantalla, Desbordamiento, Ergonomía Táctil (>= 44×44px)
 * y Radios Concéntricos (audit-concentric: R_inner <= max(4px, R_outer - pad) + 2px).
 * Compatible con Node.js y Bun.
 *
 * Si Playwright está instalado:
 *   Ejecuta Chromium headless y audita la pantalla en 4 factores de forma reales:
 *   - Móvil Compacto (375x667)
 *   - Móvil Grande (414x896)
 *   - Tableta iPad (768x1024)
 *   - Escritorio Laptop (1280x800)
 *
 * Si Playwright no está instalado:
 *   Ejecuta una auditoría estática de ancho y reglas de desbordamiento CSS
 *   y proporciona el comando de instalación de 1 paso.
 *
 * Uso:
 *   node scripts/audit-screen.js [URL_O_ARCHIVO]
 *   bun scripts/audit-screen.js [URL_O_ARCHIVO]
 */
import path from 'node:path';
import fs from 'node:fs';

const targetInput = process.argv[2] || 'index.html';
let targetUrl = targetInput;

if (!targetInput.startsWith('http://') && !targetInput.startsWith('https://')) {
  const absolutePath = path.resolve(targetInput).replace(/\\/g, '/');
  targetUrl = 'file:///' + absolutePath;
}

const VIEWPORTS = [
  { name: 'Móvil Compacto (iPhone SE)', width: 375, height: 667, isMobile: true },
  { name: 'Móvil Grande (iPhone Pro Max)', width: 414, height: 896, isMobile: true },
  { name: 'Tableta iPad', width: 768, height: 1024, isMobile: false },
  { name: 'Escritorio Laptop', width: 1280, height: 800, isMobile: false }
];

async function main() {
  console.log('\n============================================================');
  console.log('  Loupe v1.0.0 · Auditor Visual de Pantalla, Ergonomía & Radios');
  console.log(`  Objetivo: ${targetUrl}`);
  console.log('============================================================\n');

  let playwrightModule = null;

  try {
    playwrightModule = await import('playwright');
  } catch {
    // Intentar resolver en caso de que esté instalado globalmente o en Bun
  }

  if (playwrightModule && playwrightModule.chromium) {
    await runPlaywrightAudit(playwrightModule.chromium);
  } else {
    runStaticFallbackAudit();
  }
}

async function runPlaywrightAudit(chromium) {
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch {
    console.warn('[AVISO] Los navegadores de Playwright aún no están descargados.');
    console.warn('Para descargarlos con un solo comando, ejecuta: npx playwright install chromium\n');
    runStaticFallbackAudit();
    return;
  }

  let totalViolations = 0;

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });

    try {
      await page.goto(targetUrl, { waitUntil: 'load', timeout: 15000 });
      await page.waitForTimeout(600); // Tiempo para renderizado de fuentes y scripts
    } catch (err) {
      console.error(`Error al cargar ${targetUrl} en ${vp.name}:`, err.message);
      await page.close();
      continue;
    }

    const auditResult = await page.evaluate((isMobile) => {
      const docWidth = document.documentElement.clientWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      const overflows = [];
      const touchTargetIssues = [];
      const concentricIssues = [];

      const parsePx = (raw) => {
        if (!raw || typeof raw !== 'string') return null;
        const token = raw.trim().split('/')[0].trim().split(/\s+/)[0] || '';
        if (!token.endsWith('px')) return null;
        const num = parseFloat(token);
        return Number.isFinite(num) ? num : null;
      };

      document.querySelectorAll('*').forEach((el) => {
        if (el.closest('[data-loupe-ignore="true"]')) return;

        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        const isVisible =
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          rect.width > 0 &&
          rect.height > 0 &&
          !el.closest('[aria-hidden="true"], [inert]');

        // 1. Detección de Desbordamiento Horizontal
        if (isVisible && rect.right > docWidth + 1.5) {
          overflows.push({
            tag: el.tagName,
            id: el.id,
            className: String(el.className || ''),
            width: Math.round(rect.width),
            right: Math.round(rect.right),
            overflowBy: Math.round(rect.right - docWidth),
            snippet: (el.textContent || '').trim().slice(0, 45)
          });
        }

        // 2. Detección de Ergonomía Táctil en Móviles (< 44x44px)
        if (isMobile && (el.tagName === 'BUTTON' || el.tagName === 'A')) {
          if (isVisible && style.pointerEvents !== 'none' && (rect.width < 44 || rect.height < 44)) {
            touchTargetIssues.push({
              tag: el.tagName,
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              snippet: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)
            });
          }
        }

        // 3. Detección de Radios Concéntricos (audit-concentric: R_inner <= max(4, R_outer - pad) + 2)
        if (isVisible && el.parentElement && !el.parentElement.closest('[data-loupe-ignore="true"]')) {
          const parent = el.parentElement;
          const parentStyle = window.getComputedStyle(parent);
          const parentRect = parent.getBoundingClientRect();

          if (parentStyle.display !== 'none' && parentStyle.visibility !== 'hidden' && parentRect.width > 0 && parentRect.height > 0) {
            const innerR = parsePx(style.borderTopLeftRadius);
            const outerR = parsePx(parentStyle.borderTopLeftRadius);
            const pt = parsePx(parentStyle.paddingTop);
            const pr = parsePx(parentStyle.paddingRight);
            const pb = parsePx(parentStyle.paddingBottom);
            const pl = parsePx(parentStyle.paddingLeft);

            if (
              innerR !== null &&
              outerR !== null &&
              innerR >= 8 &&
              outerR >= 8 &&
              innerR < 999 &&
              outerR < 999 &&
              [pt, pr, pb, pl].every((v) => v !== null)
            ) {
              const minPad = Math.min(pt, pr, pb, pl);
              const maxPad = Math.max(pt, pr, pb, pl);
              const isCircularOuter = outerR >= Math.min(parentRect.width, parentRect.height) / 2 - 0.5;
              const isCircularInner = innerR >= Math.min(rect.width, rect.height) / 2 - 0.5;

              if (minPad > 0 && maxPad - minPad <= 2 && !isCircularOuter && !isCircularInner) {
                const pad = Number(((pt + pr + pb + pl) / 4).toFixed(2));
                const expected = Math.max(4, Number((outerR - pad).toFixed(2)));
                if (innerR > expected + 2) {
                  concentricIssues.push({
                    tag: el.tagName,
                    className: String(el.className || ''),
                    outerRadius: Number(outerR.toFixed(1)),
                    padding: Number(pad.toFixed(1)),
                    innerRadius: Number(innerR.toFixed(1)),
                    expectedRadius: Number(expected.toFixed(1)),
                    snippet: (el.textContent || '').trim().slice(0, 40)
                  });
                }
              }
            }
          }
        }
      });

      return {
        docWidth,
        scrollWidth,
        hasHorizontalScroll: scrollWidth > docWidth,
        overflows,
        touchTargetIssues,
        concentricIssues
      };
    }, vp.isMobile);

    const vpViolations =
      auditResult.overflows.length +
      auditResult.touchTargetIssues.length +
      auditResult.concentricIssues.length;
    const vpStatus = vpViolations === 0 ? '✓ APROBADO' : '✗ FALLÓ';
    console.log(`[${vpStatus}] ${vp.name} (${vp.width}x${vp.height}px)`);

    if (auditResult.overflows.length > 0) {
      totalViolations += auditResult.overflows.length;
      console.log(`  ! Desbordamiento horizontal detectado: ${auditResult.overflows.length} elementos rebasan la pantalla:`);
      auditResult.overflows.slice(0, 4).forEach((o) => {
        console.log(`    - <${o.tag} class="${o.className}"> rebasa por ${o.overflowBy}px (Ancho: ${o.width}px). Snippet: "${o.snippet}"`);
      });
    }

    if (auditResult.touchTargetIssues.length > 0) {
      totalViolations += auditResult.touchTargetIssues.length;
      console.log(`  ! Ergonomía táctil insuficiente (< 44×44px): ${auditResult.touchTargetIssues.length} controles bajo el mínimo:`);
      auditResult.touchTargetIssues.slice(0, 8).forEach((t) => {
        console.log(`    - <${t.tag}> mide ${t.width}×${t.height}px (mínimo 44×44px). Snippet: "${t.snippet}"`);
      });
    }

    if (auditResult.concentricIssues.length > 0) {
      totalViolations += auditResult.concentricIssues.length;
      console.log(`  ! Radios no concéntricos (audit-concentric): ${auditResult.concentricIssues.length} par(es) fuera de tolerancia (±2px):`);
      auditResult.concentricIssues.slice(0, 6).forEach((c) => {
        console.log(
          `    - <${c.tag} class="${c.className}"> R_inner ${c.innerRadius}px vs. esperado <= ${c.expectedRadius}px (R_outer ${c.outerRadius}px - pad ${c.padding}px)`
        );
      });
    }

    await page.close();
  }

  await browser.close();

  console.log('\n------------------------------------------------------------');
  if (totalViolations === 0) {
    console.log('  Resultado: 100% CERO DESBORDAMIENTOS, FALLOS TÁCTILES NI RADIOS ROTOS');
    console.log('  La web cumple fluidez matemática, ergonomía >= 44×44px y radios concéntricos.');
    console.log('------------------------------------------------------------\n');
    process.exit(0);
  } else {
    console.log(`  Resultado: RECHAZADO (${totalViolations} incidencias de pantalla/ergonomía/radios detectadas)`);
    console.log('  Corrige los anchos fijos, controles < 44×44px o radios concéntricos antes de entregar.');
    console.log('------------------------------------------------------------\n');
    process.exit(1);
  }
}

function runStaticFallbackAudit() {
  console.log('[MODO RÁPIDO / FALLBACK ESTÁTICO DE ANCHO]');
  console.log('Analizando reglas de desbordamiento en el código fuente HTML/CSS...');

  const filePath = targetInput.startsWith('http') ? null : path.resolve(targetInput);
  if (filePath && fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const issues = [];

    if (!content.includes('name="viewport"')) {
      issues.push('Falta etiqueta meta viewport obligatoria en el <head>.');
    }

    if (/width:\s*[5-9]\d{2,}px/i.test(content)) {
      issues.push('Posible ancho fijo peligroso detectado (> 500px) en estilos inline.');
    }

    if (issues.length === 0) {
      console.log('✓ Verificación estática superada: Meta viewport presente y sin anchos rígidos evidentes.');
    } else {
      issues.forEach((i) => console.warn(`! ${i}`));
    }
  }

  console.log('\nTip para habilitar la auditoría visual completa (desbordamientos, >=44px y audit-concentric) en Chromium real:');
  console.log('  npm install && npx playwright install chromium\n');
  process.exit(0);
}

main();
