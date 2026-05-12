import { test, expect } from '@playwright/test';
import { ADMIN, attachConsoleCapture, login } from './helpers';

test.describe('Authentication', () => {
  test('login page renders required fields', async ({ page }) => {
    const errors = attachConsoleCapture(page);
    await page.goto('/login');
    await expect(page.locator('input[type=email]')).toBeVisible();
    await expect(page.locator('input[type=password]')).toBeVisible();
    await expect(page.locator('button[type=submit]')).toBeEnabled();
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('rejects bad credentials and stays at /login', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[type=email]').fill('admin@vscode-lab.com');
    await page.locator('input[type=password]').fill('definitely-wrong-pw-' + Date.now());
    await page.locator('button[type=submit]').click();
    await page.waitForTimeout(1500);
    expect(page.url()).toContain('/login');
  });

  test('accepts admin credentials and lands on a logged-in route', async ({ page }) => {
    await login(page);
    expect(page.url()).toMatch(/\/dashboard|\/$/);
    await expect(page.locator('aside').first()).toBeVisible();
  });

  test('unauthenticated dashboard access redirects to login', async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/login');
    await ctx.close();
  });

  test('sign out from UserMenu clears the session', async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    // Open user menu (button containing the chevron next to avatar)
    await page.locator('button:has(.lucide-chevron-down)').first().click();
    await page.locator('button:has-text("Sign out"), button:has-text("Cerrar sesión")').first().click();
    await page.waitForURL(/\/login/, { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });
});
