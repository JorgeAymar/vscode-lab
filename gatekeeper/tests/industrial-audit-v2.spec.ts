import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BASE = 'http://localhost:3000';
const SHOTS_DIR = 'test-results/industrial-audit-v2';

const ADMIN = { email: 'admin@lab.com', pass: 'Admin123!' };

test.beforeAll(() => {
  if (!fs.existsSync(SHOTS_DIR)) {
    fs.mkdirSync(SHOTS_DIR, { recursive: true });
  }
});

async function loginAs(page: any, email: string, pass: string) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', pass);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

async function shot(page: any, name: string) {
  await page.screenshot({
    path: path.join(SHOTS_DIR, `${name}.png`),
    fullPage: true,
  });
  console.log(`📸 Saved screenshot: ${name}`);
}

test.describe('Industrial VSCode Lab - Audit V2', () => {

  test('TC-01: Authentication & Navigation', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.pass);
    await shot(page, '01-dashboard');
    
    // Check Top Navbar
    await expect(page.locator('nav')).toBeVisible();
    await expect(page.locator('text=Dashboard')).toBeVisible();
    await expect(page.locator('text=Projects')).toBeVisible();
    await expect(page.locator('text=Activity')).toBeVisible();
    await expect(page.locator('text=AI Lab')).toBeVisible();
    await expect(page.locator('text=Users')).toBeVisible();
    console.log('✅ Navbar links verified');
  });

  test('TC-02: Theme System (Technical Luxury)', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.pass);
    
    // Arctic (Light)
    await page.click('button[title="Arctic"]');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await shot(page, '02-theme-arctic');
    console.log('✅ Arctic theme verified');

    // Mid (Professional Gray)
    await page.click('button[title="Mid"]');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'intermediate');
    await shot(page, '02-theme-mid');
    console.log('✅ Mid (Gray) theme verified');

    // Dark (Obsidian)
    await page.click('button[title="Dark"]');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await shot(page, '02-theme-dark');
    console.log('✅ Dark theme verified');
  });

  test('TC-03: Activity Feed (New Industrial UI)', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.pass);
    await page.click('text=Activity');
    await page.waitForURL('**/activity');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('h1:has-text("Activity Feed")')).toBeVisible();
    await expect(page.locator('text=Synchronizing logs...').or(page.locator('text=industrial events recorded'))).toBeVisible();
    
    await shot(page, '03-activity-page');
    console.log('✅ Activity Feed page verified');
  });

  test('TC-04: Team Management (Admin Users)', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.pass);
    await page.click('text=Users');
    await page.waitForURL('**/users');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('h1:has-text("Team Management")')).toBeVisible();
    await expect(page.locator('text=Invite New User')).toBeVisible();
    
    await shot(page, '04-users-page');
    console.log('✅ Team Management page verified');
  });

  test('TC-05: AI Lab (Cognitive Interface)', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.pass);
    await page.click('text=AI Lab');
    await page.waitForURL('**/ai-lab');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('h1:has-text("Cognitive Engine")')).toBeVisible();
    await expect(page.locator('text=Active Skills')).toBeVisible();
    await expect(page.locator('text=CEO Advisor')).toBeVisible();
    
    await shot(page, '05-ai-lab-page');
    console.log('✅ AI Lab Cognitive Interface verified');
  });

  test('TC-06: Logout Flow', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.pass);
    await page.click('button[aria-label="Sign out"]');
    await page.waitForURL('**/login');
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    console.log('✅ Logout successful');
  });

});
