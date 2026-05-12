import { test, expect } from '@playwright/test';
import { attachConsoleCapture, login, uniq } from './helpers';

test.describe('Profile + Settings', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('profile shows email (read-only) and role (read-only)', async ({ page }) => {
    await page.goto('/profile');
    const emailInput = page.locator('input[type=email]');
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toBeDisabled();
    // Role input also disabled
    const inputs = page.locator('input[type=text][disabled]');
    await expect(inputs.first()).toBeVisible();
  });

  test('updating the name persists and refreshes session', async ({ page }) => {
    const newName = uniq('QA-Bot');
    await page.goto('/profile');
    const nameInput = page.locator('input[type=text]').first();
    await nameInput.fill(newName);
    await page.getByRole('button', { name: /save|guardar/i }).click();
    await page.waitForResponse((r) => r.url().includes('/api/me') && r.request().method() === 'PATCH', { timeout: 5000 });
    // No locale change → no reload. Reload manually to assert persistence.
    await page.reload();
    await expect(page.locator('input[type=text]').first()).toHaveValue(newName);
  });

  test('changing language to ES applies translation app-wide', async ({ page }) => {
    await page.goto('/profile');
    await page.locator('select').selectOption('es');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/me') && r.request().method() === 'PATCH'),
      page.getByRole('button', { name: /save|guardar/i }).click(),
    ]);
    // Wait for the forced reload triggered by profile/page.tsx
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2500);
    // Hit /dashboard fresh
    await page.goto('/dashboard');
    await expect(page.locator('h1', { hasText: 'Panel Ejecutivo' }).first()).toBeVisible({ timeout: 8000 });
    // Restore EN so later tests aren't affected.
    await page.goto('/profile');
    await page.locator('select').selectOption('en');
    await page.getByRole('button', { name: /save|guardar/i }).click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2500);
  });

  test('password change validates current/new/confirm rules', async ({ page }) => {
    const errors = attachConsoleCapture(page);
    await page.goto('/settings');
    const inputs = page.locator('input[type=password]');
    // 1) too-short new password
    await inputs.nth(0).fill('admin123');
    await inputs.nth(1).fill('short');
    await inputs.nth(2).fill('short');
    await page.getByRole('button', { name: /change password|cambiar contraseña/i }).click();
    await expect(page.getByText(/at least 8|al menos 8/i)).toBeVisible();
    // 2) mismatch
    await inputs.nth(0).fill('admin123');
    await inputs.nth(1).fill('newPassword123!');
    await inputs.nth(2).fill('different456!');
    await page.getByRole('button', { name: /change password|cambiar contraseña/i }).click();
    await expect(page.getByText(/do not match|no coinciden/i)).toBeVisible();
    // 3) wrong current
    await inputs.nth(0).fill('totallywrong-' + Date.now());
    await inputs.nth(1).fill('SomeValidPass1!');
    await inputs.nth(2).fill('SomeValidPass1!');
    await page.getByRole('button', { name: /change password|cambiar contraseña/i }).click();
    await expect(page.getByText(/incorrect|incorrecta/i)).toBeVisible({ timeout: 5000 });
    expect(errors).toEqual([]);
  });

  test('theme picker writes to localStorage and toggles <html> class', async ({ page }) => {
    await page.goto('/settings');
    await page.getByRole('button', { name: /^dark$|^oscuro$/i }).click();
    const stored = await page.evaluate(() => localStorage.getItem('theme'));
    expect(stored).toBe('dark');
    const htmlClass = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(htmlClass).toBe(true);
    // Reset
    await page.getByRole('button', { name: /^light$|^claro$/i }).click();
  });
});
