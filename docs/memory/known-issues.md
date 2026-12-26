# Defectos Conocidos

| Defecto | Reproducción | Severidad | Estado |
| :--- | :--- | :--- | :--- |
| `scripts/audit-screen.js` ejecuta fallback estático cuando Playwright/Chromium no está instalado en el entorno. | Ejecutar `npm run audit:screen` sin `npm install && npx playwright install chromium`. | BAJO (esperado por diseño) | documentado |
