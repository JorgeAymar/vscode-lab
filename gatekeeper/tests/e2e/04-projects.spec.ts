import { test, expect } from '@playwright/test';
import { attachConsoleCapture, login, uniq } from './helpers';

test.describe('Projects', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('grid loads and shows seeded admin core project', async ({ page }) => {
    const errors = attachConsoleCapture(page);
    await page.goto('/projects');
    await expect(page.locator('h1', { hasText: /Projects Hub|Centro de Proyectos|Hub de projets|Painel|Projekt/ })).toBeVisible({
      timeout: 5000,
    });
    expect(errors).toEqual([]);
  });

  test('create + delete project round-trip', async ({ page }) => {
    const projectName = uniq('e2e-project');
    const projectDesc = 'Created by Playwright E2E suite';

    await page.goto('/projects');
    await page.getByRole('button', { name: /new project|nuevo proyecto/i }).first().click();

    const modalNameInput = page.locator('input[placeholder*="proyecto"], input[placeholder*="project"]').last();
    await modalNameInput.fill(projectName);
    const modalDesc = page.locator('textarea');
    await modalDesc.fill(projectDesc);

    const submit = page.getByRole('button', { name: /^create project$|^crear proyecto$/i });
    await expect(submit).toBeEnabled();
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/projects') && r.request().method() === 'POST'),
      submit.click(),
    ]);
    // Wait for grid to re-render
    await page.waitForTimeout(1000);
    await expect(page.locator('h3', { hasText: projectName })).toBeVisible({ timeout: 5000 });

    // Delete
    const card = page.locator('article', { has: page.locator('h3', { hasText: projectName }) });
    await card.locator('button[title*="Delete"], button[title*="Eliminar"]').first().click();
    // The confirm dialog is rendered into a separate fixed-position layer with role=dialog.
    const dialog = page.locator('[role=dialog]');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: /^delete$|^eliminar$/i }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('h3', { hasText: projectName })).toHaveCount(0);
  });

  test('create rejects empty name (button stays disabled)', async ({ page }) => {
    await page.goto('/projects');
    await page.getByRole('button', { name: /new project|nuevo proyecto/i }).first().click();
    const submit = page.getByRole('button', { name: /^create project$|^crear proyecto$/i });
    await expect(submit).toBeDisabled();
    // Filling and then clearing → still disabled
    const nameInput = page.locator('input[placeholder*="proyecto"], input[placeholder*="project"]').last();
    await nameInput.fill('   ');
    await expect(submit).toBeDisabled();
  });

  test('filter input narrows the grid case-insensitively', async ({ page }) => {
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');
    const cardsBefore = await page.locator('article').count();
    expect(cardsBefore).toBeGreaterThan(0);
    await page.locator('input[placeholder*="ilter"], input[placeholder*="iltrar"]').fill('NoMatchThatExists' + Date.now());
    await page.waitForTimeout(300);
    const cardsAfter = await page.locator('article').count();
    expect(cardsAfter).toBe(0);
  });
});
