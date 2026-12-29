#!/usr/bin/env node
/**
 * Loupe v1.0.0 - Script de Actualización Automática
 * Permite a cualquier usuario o agente actualizar Loupe a la última versión de GitHub
 * y verificar todas las puertas de calidad locales (Sintaxis, Anti-Slop, WCAG 2.2 AA, Tokens y Antigravity Native).
 */
import { execSync } from 'node:child_process';

console.log('\n============================================================');
console.log('  Loupe v1.0.0 · Comprobando Actualizaciones desde GitHub');
console.log('  Repositorio: https://github.com/solopez-pedro/Loupe');
console.log('============================================================\n');

try {
  console.log('Descargando últimos cambios desde origin/main...');
  execSync('git pull origin main', { stdio: 'inherit' });
  console.log('\n✓ Loupe se ha actualizado correctamente.');
  console.log('Ejecutando puertas de calidad (sintaxis, suite unitaria, archivos, WCAG, tokens y Antigravity)...');
  execSync('npm run audit:syntax', { stdio: 'inherit' });
  execSync('npm test', { stdio: 'inherit' });
  execSync('npm run audit:files', { stdio: 'inherit' });
  execSync('npm run audit:wcag', { stdio: 'inherit' });
  execSync('npm run audit:tokens', { stdio: 'inherit' });
  execSync('npm run validate:antigravity', { stdio: 'inherit' });
  console.log('\n✓ Todo en orden. Tu entorno de agentes ya tiene la versión más reciente de Loupe.');
  console.log('  Tip: usa "node scripts/install.js --target all --scope global" para sincronizar tu instalación local.\n');
} catch {
  console.warn('\n[AVISO] No se pudo actualizar automáticamente mediante Git.');
  console.warn('Si descargaste la carpeta como archivo ZIP, para mantenerla sincronizada se recomienda clonarla con:');
  console.warn('  git clone https://github.com/solopez-pedro/Loupe.git');
  console.warn('O reinstala tu entorno multi-agente con:');
  console.warn('  node scripts/install.js --target antigravity --scope global\n');
}
