#!/usr/bin/env node
/**
 * WebAtelier v3.1.0 - Script de Actualización Automática
 * Permite a cualquier usuario o agente actualizar la Skill a la última versión de GitHub
 * y verificar las puertas de calidad locales (Anti-Slop v3.1, WCAG 2.2 AA y Antigravity Native).
 */
import { execSync } from 'node:child_process';

console.log('\n============================================================');
console.log('  WebAtelier v3.1.0 · Comprobando Actualizaciones desde GitHub');
console.log('  Repositorio: https://github.com/solopez-pedro/WebAtelier');
console.log('============================================================\n');

try {
  console.log('Descargando últimos cambios desde origin/main...');
  execSync('git pull origin main', { stdio: 'inherit' });
  console.log('\n✓ WebAtelier se ha actualizado correctamente.');
  console.log('Ejecutando pruebas de integridad (Anti-AI, archivos, WCAG y Antigravity)...');
  execSync('npm test', { stdio: 'inherit' });
  execSync('npm run audit:files', { stdio: 'inherit' });
  execSync('npm run audit:wcag', { stdio: 'inherit' });
  execSync('npm run validate:antigravity', { stdio: 'inherit' });
  console.log('\n✓ Todo en orden. Tu entorno de agentes ya tiene la versión más reciente.');
  console.log('  Tip: usa "node scripts/install.js --target all --scope global" para sincronizar tu instalación local.\n');
} catch (err) {
  console.warn('\n[AVISO] No se pudo actualizar automáticamente mediante Git.');
  console.warn('Si descargaste la carpeta como archivo ZIP, para mantenerla sincronizada se recomienda clonarla con:');
  console.warn('  git clone https://github.com/solopez-pedro/WebAtelier.git');
  console.warn('O reinstala tu entorno multi-agente con:');
  console.warn('  node scripts/install.js --target antigravity --scope global\n');
}
