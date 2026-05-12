import { Page, expect } from '@playwright/test';

export const ADMIN = {
  email: 'admin@vscode-lab.com',
  password: process.env.ADMIN_PASSWORD || 'admin123',
};

export async function login(page: Page, creds = ADMIN) {
  await page.goto('/login');
  await page.locator('input[type=email]').fill(creds.email);
  await page.locator('input[type=password]').fill(creds.password);
  const consoleErrors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  await Promise.all([
    page.waitForURL(/\/dashboard|\/$/, { timeout: 10000 }),
    page.locator('button[type=submit]').click(),
  ]);
  return consoleErrors;
}

// Stable name suffix for test data, never reused across runs.
export function uniq(prefix: string) {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${t}-${r}`;
}

// Console errors we deliberately ignore in tests: expected API rejections,
// React-DevTools nag, dev-mode HMR noise, and `Failed to load resource` lines
// emitted by the browser for any non-2xx response (we already assert status
// codes explicitly in the API tests).
const IGNORED_CONSOLE_PATTERNS = [
  /deprecated/i,
  /Download the React DevTools/i,
  /Failed to load resource/i,
  /\[HMR\]/i,
  /favicon/i,
];

export function attachConsoleCapture(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (IGNORED_CONSOLE_PATTERNS.some((re) => re.test(text))) return;
    errors.push(text);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

export async function ensureSidebarReady(page: Page) {
  await expect(page.locator('aside').first()).toBeVisible({ timeout: 8000 });
}
