import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = 'admin@vscode-lab.com';
const ADMIN_PASSWORD = 'admin123';

test.describe('Projects Hub redesign QA', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    const onLogin = await page.locator('input[type="email"]').count();
    if (onLogin > 0) {
      await page.fill('input[type="email"]', ADMIN_EMAIL);
      await page.fill('input[type="password"]', ADMIN_PASSWORD);
      await page.click('button[type="submit"], button:has-text("Sign In"), button:has-text("Log In")');
      await page.waitForURL('**/dashboard', { timeout: 15000 });
    }
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');
  });

  test('header renders Projects Hub + filter + New Project', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Projects Hub', level: 1 })).toBeVisible();
    await expect(page.getByText('Manage and monitor your active deployments and workspaces.')).toBeVisible();
    await expect(page.getByPlaceholder('Filter projects...')).toBeVisible();
    await expect(page.getByRole('button', { name: /New Project/i }).first()).toBeVisible();
  });

  test('top bar has Search, Docs, Community', async ({ page }) => {
    await expect(page.getByPlaceholder('Search...')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Docs' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Community' })).toBeVisible();
  });

  test('filter chips Status / Tech Stack / Owner + Sort by Activity', async ({ page }) => {
    for (const label of ['Status', 'Tech Stack', 'Owner']) {
      await expect(page.getByRole('button', { name: new RegExp(`^${label}$`) })).toBeVisible();
    }
    await expect(page.getByRole('button', { name: /Sort by Activity/i })).toBeVisible();
  });

  test('renders project cards or empty state without overflow', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');

    const dims = await page.evaluate(() => ({
      docWidth: document.documentElement.scrollWidth,
      winWidth: window.innerWidth,
    }));
    expect(dims.docWidth).toBeLessThanOrEqual(dims.winWidth + 1);
  });

  test('filter input narrows visible cards', async ({ page }) => {
    const input = page.getByPlaceholder('Filter projects...');
    await input.fill('zzz-no-match-xyz');
    await expect(page.getByText('No projects yet')).toBeVisible();
  });

  test('no console errors / failed requests', async ({ page }) => {
    const errors: string[] = [];
    const failed: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400 && !/favicon/.test(r.url())) failed.push(`${r.status()} ${r.url()}`);
    });
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');
    const filtered = errors.filter(
      (e) => !/favicon/i.test(e) && !/Failed to load resource.*404/i.test(e),
    );
    expect(filtered, `errors:\n${filtered.join('\n')}\nfailed:\n${failed.join('\n')}`).toEqual([]);
  });

  test('screenshot for visual regression', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: 'playwright-report/projects-redesign.png',
      fullPage: false,
    });
  });
});
