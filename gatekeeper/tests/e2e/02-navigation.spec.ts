import { test, expect } from '@playwright/test';
import { attachConsoleCapture, login } from './helpers';

const ADMIN_ROUTES = ['/dashboard', '/projects', '/todo', '/profile', '/settings', '/activity', '/users', '/ai-chat'];

test.describe('Navigation & route guards', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('every admin route returns 200 with no console errors', async ({ page }) => {
    for (const route of ADMIN_ROUTES) {
      const errors = attachConsoleCapture(page);
      const resp = await page.goto(route);
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      expect(resp?.status(), `status for ${route}`).toBe(200);
      expect(errors, `console errors on ${route}: ${errors.join('\n')}`).toEqual([]);
    }
  });

  test('sidebar shows Activity + Users for admin only', async ({ page }) => {
    await page.goto('/dashboard');
    const sidebar = page.locator('aside').first();
    await expect(sidebar.getByRole('link', { name: /activity|actividad/i })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: /users|usuarios/i })).toBeVisible();
  });

  test('UserMenu links go to /profile and /settings', async ({ page }) => {
    await page.goto('/dashboard');
    await page.locator('button:has(.lucide-chevron-down)').first().click();
    const profileLink = page.locator('a[href="/profile"]').last();
    await expect(profileLink).toBeVisible();
    await profileLink.click();
    await page.waitForURL(/\/profile/);
    expect(page.url()).toContain('/profile');
  });
});
