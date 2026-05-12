import { test } from '@playwright/test';
import * as fs from 'fs';

const BASE = 'http://localhost:3000';
const DIR  = 'test-results/visual-now';
const ADMIN = { email: 'admin@vscode-lab.com', pass: 'admin123' };

test.beforeAll(() => fs.mkdirSync(DIR, { recursive: true }));

async function login(page: any) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[type="email"]',    ADMIN.email);
  await page.fill('input[type="password"]', ADMIN.pass);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

test('SNAP-01 Login',           async ({ page }) => { await page.goto(`${BASE}/login`); await page.waitForLoadState('networkidle'); await page.screenshot({ path: `${DIR}/01-login.png`, fullPage: true }); });
test('SNAP-02 Dashboard',       async ({ page }) => { await login(page); await page.waitForLoadState('networkidle'); await page.screenshot({ path: `${DIR}/02-dashboard.png`, fullPage: true }); });
test('SNAP-03 Admin Dashboard', async ({ page }) => { await login(page); await page.goto(`${BASE}/admin/dashboard`); await page.waitForLoadState('networkidle'); await page.screenshot({ path: `${DIR}/03-admin.png`, fullPage: true }); });
test('SNAP-04 Admin Projects',  async ({ page }) => { await login(page); await page.goto(`${BASE}/admin/projects`); await page.waitForLoadState('networkidle'); await page.screenshot({ path: `${DIR}/04-projects.png`, fullPage: true }); });
test('SNAP-05 Users',           async ({ page }) => { await login(page); await page.goto(`${BASE}/users`); await page.waitForLoadState('networkidle'); await page.screenshot({ path: `${DIR}/05-users.png`, fullPage: true }); });
