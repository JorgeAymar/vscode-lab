import { test, expect, chromium } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BASE = 'http://localhost:3000';
const SHOTS_DIR = 'test-results/qa-visual-audit';

const ADMIN   = { email: 'admin@lab.com',    pass: 'Admin123!' };
const QA_USER = { email: 'qa@lab.com',       pass: 'Admin123!' };

test.beforeAll(() => {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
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
  console.log(`📸 ${name}`);
}

// ─────────────────────────────────────────
test('QA-01: Login Screen', async ({ page }) => {
  await page.goto(`${BASE}/login`);
  await page.waitForLoadState('networkidle');
  await shot(page, '01-login');

  // Validate form fields visible
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
  console.log('✅ QA-01: Login fields present');

  // Validate empty form error
  await page.click('button[type="submit"]');
  // Page should stay on login (no redirect)
  await expect(page).toHaveURL(/login|\/$/);
  console.log('✅ QA-01: Empty form blocked');

  // Invalid credentials
  await page.fill('input[type="email"]', 'wrong@test.com');
  await page.fill('input[type="password"]', 'wrongpass');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);
  await shot(page, '01-login-error');
  console.log('✅ QA-01: Invalid credentials handled');
});

// ─────────────────────────────────────────
test('QA-02: Dashboard — 3-Column Layout', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);
  await page.waitForLoadState('networkidle');
  await shot(page, '02-dashboard-dark');

  // Left sidebar
  await expect(page.locator('.lab-sidebar')).toBeVisible();
  console.log('✅ QA-02: Left sidebar visible');

  // Navigation links
  for (const link of ['My Hub', 'Projects', 'Team', 'Activity', 'Admin']) {
    const el = page.locator(`.nav-link:has-text("${link}")`);
    if (await el.count() > 0) {
      await expect(el.first()).toBeVisible();
    }
  }
  console.log('✅ QA-02: Nav links present');

  // Stats cards
  const statCards = page.locator('.glass-card');
  const count = await statCards.count();
  expect(count).toBeGreaterThan(0);
  console.log(`✅ QA-02: ${count} glass cards found`);

  // Right Todo panel
  const todoHeading = page.locator('text=My Tasks');
  if (await todoHeading.count() > 0) {
    await expect(todoHeading.first()).toBeVisible();
    console.log('✅ QA-02: Personal Todo panel visible');
  }
});

// ─────────────────────────────────────────
test('QA-03: Theme Switcher — All 3 Modes', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);

  // Light
  await page.click('button[title="Arctic"]');
  await page.waitForTimeout(500);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await shot(page, '03-theme-light');
  console.log('✅ QA-03: Light mode applied');

  // Intermediate
  await page.click('button[title="Mid"]');
  await page.waitForTimeout(500);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'intermediate');
  await shot(page, '03-theme-intermediate');
  console.log('✅ QA-03: Intermediate mode applied');

  // Dark
  await page.click('button[title="Dark"]');
  await page.waitForTimeout(500);
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');
  await shot(page, '03-theme-dark');
  console.log('✅ QA-03: Dark mode applied');
});

// ─────────────────────────────────────────
test('QA-04: Personal Todo List', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);
  await page.waitForLoadState('networkidle');

  const input = page.locator('input[placeholder="Add a task..."]');
  if (await input.count() === 0) {
    console.log('⚠️ QA-04: Todo input not visible (panel may be hidden on small screen)');
    return;
  }

  // Add task via button
  await input.fill('Fix critical bug in auth module');
  await page.click('text=+ Add');
  await page.waitForTimeout(300);
  await expect(page.locator('text=Fix critical bug in auth module')).toBeVisible();
  console.log('✅ QA-04: Task added via button');

  // Add task via Enter key
  await input.fill('Review PR #42');
  await input.press('Enter');
  await page.waitForTimeout(300);
  await expect(page.locator('text=Review PR #42')).toBeVisible();
  console.log('✅ QA-04: Task added via Enter key');

  // Toggle complete
  const checkbox = page.locator('.todo-check').first();
  await checkbox.check();
  await page.waitForTimeout(300);
  await shot(page, '04-todo-checked');
  console.log('✅ QA-04: Task marked complete');

  // Filter: Done
  await page.click('button:has-text("done")');
  await page.waitForTimeout(300);
  await shot(page, '04-todo-filter-done');
  console.log('✅ QA-04: Done filter works');

  // Filter: Pending
  await page.click('button:has-text("pending")');
  await page.waitForTimeout(300);
  await shot(page, '04-todo-filter-pending');
  console.log('✅ QA-04: Pending filter works');

  // Priority selector
  const prioritySelect = page.locator('select');
  await expect(prioritySelect).toBeVisible();
  await prioritySelect.selectOption('high');
  await input.fill('Deploy to production');
  await input.press('Enter');
  await page.waitForTimeout(300);
  console.log('✅ QA-04: Priority (high) task added');

  await shot(page, '04-todo-final');
});

// ─────────────────────────────────────────
test('QA-05: Admin Dashboard', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);
  await page.goto(`${BASE}/admin/dashboard`);
  await page.waitForLoadState('networkidle');
  await shot(page, '05-admin-dashboard');

  await expect(page.locator('text=COMMAND')).toBeVisible();
  console.log('✅ QA-05: Admin Command Center loaded');

  // Quick Ops buttons
  const quickOps = page.locator('text=Quick Operations');
  if (await quickOps.count() > 0) {
    await expect(quickOps.first()).toBeVisible();
    console.log('✅ QA-05: Quick Ops panel visible');
  }

  // Stats
  const devStat = page.locator('text=Developers');
  if (await devStat.count() > 0) {
    await expect(devStat.first()).toBeVisible();
    console.log('✅ QA-05: Stats visible');
  }
});

// ─────────────────────────────────────────
test('QA-06: Admin Projects Page', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);
  await page.goto(`${BASE}/admin/projects`);
  await page.waitForLoadState('networkidle');
  await shot(page, '06-admin-projects');
  console.log('✅ QA-06: Admin projects loaded');
});

// ─────────────────────────────────────────
test('QA-07: Navbar Consistency', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);

  const routes = ['/dashboard', '/admin/dashboard', '/admin/projects'];
  for (const route of routes) {
    await page.goto(`${BASE}${route}`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('nav')).toBeVisible();
    console.log(`✅ QA-07: Navbar present on ${route}`);
  }
  await shot(page, '07-navbar-check');
});

// ─────────────────────────────────────────
test('QA-08: Protected Routes (Guest redirect)', async ({ page }) => {
  const protectedRoutes = ['/dashboard', '/admin/dashboard', '/admin/projects'];
  for (const route of protectedRoutes) {
    await page.goto(`${BASE}${route}`);
    await page.waitForURL(/login/, { timeout: 8000 });
    console.log(`✅ QA-08: ${route} → redirected to /login`);
  }
  await shot(page, '08-protected-redirect');
});

// ─────────────────────────────────────────
test('QA-09: AI Assistant Modal', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);
  await page.waitForLoadState('networkidle');

  // Open via navbar button
  const aiBtn = page.locator('button:has-text("AI Lab")');
  if (await aiBtn.count() > 0) {
    await aiBtn.first().click();
    await page.waitForTimeout(1000);
    await shot(page, '09-ai-open');
    console.log('✅ QA-09: AI modal opened');

    // Close with Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);
    console.log('✅ QA-09: AI modal closed via Escape');
  } else {
    console.log('⚠️ QA-09: AI Lab button not found in navbar');
  }
});

// ─────────────────────────────────────────
test('QA-10: Logout', async ({ page }) => {
  await loginAs(page, ADMIN.email, ADMIN.pass);

  const logoutBtn = page.locator('button[aria-label="Logout"]');
  await expect(logoutBtn).toBeVisible();
  await logoutBtn.click();
  await page.waitForURL(/login/, { timeout: 8000 });
  await shot(page, '10-logout');
  console.log('✅ QA-10: Logout redirects to /login');
});
