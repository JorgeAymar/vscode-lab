import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = 'admin@vscode-lab.com';
const ADMIN_PASSWORD = 'admin123';

test.describe('VSCode Lab — Executive Overview redesign QA', () => {
  test.beforeEach(async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(`PAGEERROR: ${err.message}`));
    (page as any).__consoleErrors = consoleErrors;

    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    const onLogin = await page.locator('input[type="email"]').count();
    if (onLogin > 0) {
      await page.fill('input[type="email"]', ADMIN_EMAIL);
      await page.fill('input[type="password"]', ADMIN_PASSWORD);
      await page.click('button[type="submit"], button:has-text("Sign In"), button:has-text("Log In")');
      await page.waitForURL('**/dashboard', { timeout: 15000 });
    } else {
      await page.goto('/dashboard');
    }
    await page.waitForLoadState('networkidle');
  });

  test('sidebar shows VSCode Lab branding and nav items', async ({ page }) => {
    const sidebar = page.locator('aside').first();
    await expect(sidebar).toBeVisible();
    await expect(sidebar.locator('h1', { hasText: 'VSCode Lab' })).toBeVisible();
    await expect(sidebar.getByText('Soft Professional IDE')).toBeVisible();

    for (const label of ['Dashboard', 'AI Chat', 'Projects', 'Activity', 'Users']) {
      await expect(sidebar.getByRole('link', { name: label })).toBeVisible();
    }
    await expect(sidebar.getByRole('link', { name: 'Settings' })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: 'Help' })).toBeVisible();
  });

  test('Executive Overview header + Export button render', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Executive Overview', level: 1 })).toBeVisible();
    await expect(page.getByText('Real-time system health and generation metrics.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Export/i })).toBeVisible();
    await expect(page.getByPlaceholder('Search...')).toBeVisible();
  });

  test('System Health card shows CPU/Memory/Network metrics', async ({ page }) => {
    const card = page.locator('section', { hasText: 'System Health' }).first();
    await expect(card).toBeVisible();
    await expect(card.getByText('All Systems Nominal')).toBeVisible();
    await expect(card.getByText('CPU Load')).toBeVisible();
    await expect(card.getByText('Memory')).toBeVisible();
    await expect(card.getByText('Network')).toBeVisible();
    await expect(card.getByText('42', { exact: false })).toBeVisible();
    await expect(card.getByText('68', { exact: false })).toBeVisible();
    await expect(card.getByText('1.2', { exact: false })).toBeVisible();
  });

  test('Active Users card renders 2,491 with regions', async ({ page }) => {
    const card = page.locator('section', { hasText: 'Active Users' }).first();
    await expect(card).toBeVisible();
    await expect(card.getByText('2,491')).toBeVisible();
    await expect(card.getByText('+12% from last hour')).toBeVisible();
    await expect(card.getByText('US-East')).toBeVisible();
    await expect(card.getByText('EU-West')).toBeVisible();
    await expect(card.getByText('AP-South')).toBeVisible();
  });

  test('API Requests card renders 14.2k with blue gradient', async ({ page }) => {
    const card = page.locator('section', { hasText: 'API Requests' }).first();
    await expect(card).toBeVisible();
    await expect(card.getByText('14.2k')).toBeVisible();
    await expect(card.getByText('99.9% Success Rate')).toBeVisible();

    const bg = await card.evaluate((el) => window.getComputedStyle(el).background);
    expect(bg).toMatch(/gradient/i);
  });

  test('Active AI Generation Tasks list shows 3 tasks with progress', async ({ page }) => {
    const section = page.locator('section', { hasText: 'Active AI Generation Tasks' }).first();
    await expect(section).toBeVisible();
    await expect(section.getByText('Refactoring Core Module')).toBeVisible();
    await expect(section.getByText('Generating i18n Locales')).toBeVisible();
    await expect(section.getByText('Compiling Usage Report')).toBeVisible();
    await expect(section.getByText('Project: Alpha')).toBeVisible();
    await expect(section.getByText('Project: Beta')).toBeVisible();
    await expect(section.getByText('75%')).toBeVisible();
    await expect(section.getByText('30%')).toBeVisible();
    await expect(section.getByText('95%')).toBeVisible();
    await expect(section.getByRole('link', { name: 'View All' })).toBeVisible();
  });

  test('no console errors on dashboard load', async ({ page }) => {
    const failedUrls: string[] = [];
    page.on('response', (res) => {
      if (res.status() >= 400) failedUrls.push(`${res.status()} ${res.url()}`);
    });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    const errors: string[] = (page as any).__consoleErrors || [];
    const filtered = errors.filter(
      (e) =>
        !/favicon/i.test(e) &&
        !/Download the React DevTools/i.test(e) &&
        !/scroll-behavior/i.test(e) &&
        !/Failed to load resource.*404/i.test(e),
    );
    const fail404 = failedUrls.filter((u) => !/favicon/i.test(u));
    expect(
      filtered,
      `Console errors:\n${filtered.join('\n')}\n\nFailed requests:\n${fail404.join('\n')}`,
    ).toEqual([]);
  });

  test('full-page screenshot for visual regression', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: 'playwright-report/dashboard-redesign.png',
      fullPage: false,
    });
  });

  test('no horizontal overflow on 1440x900 viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    const dims = await page.evaluate(() => ({
      docWidth: document.documentElement.scrollWidth,
      docHeight: document.documentElement.scrollHeight,
      winWidth: window.innerWidth,
    }));
    expect(dims.docWidth, `docWidth ${dims.docWidth} > viewport ${dims.winWidth}`).toBeLessThanOrEqual(dims.winWidth + 1);

    // Verify top metric cards all fit within the main content area
    const main = page.locator('main').first();
    const mainBox = await main.boundingBox();
    const cards = await page.locator('main > div.flex.gap-5 > section').all();
    expect(cards.length).toBe(3);
    for (const card of cards) {
      const box = await card.boundingBox();
      expect(box, 'card missing').not.toBeNull();
      if (box && mainBox) {
        expect(box.x + box.width, 'card overflows right edge').toBeLessThanOrEqual(mainBox.x + mainBox.width + 1);
      }
    }
  });
});
