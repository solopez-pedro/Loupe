# Known Issues

| Issue | Reproduction | Severity | Status |
| :--- | :--- | :--- | :--- |
| `scripts/audit-screen.js` runs its static fallback when Playwright/Chromium is not installed in the environment. | Run `npm run audit:screen` without `npm install && npx playwright install chromium`. | LOW (expected by design) | documented |
