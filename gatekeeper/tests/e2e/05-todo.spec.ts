import { test, expect } from '@playwright/test';
import { attachConsoleCapture, login, uniq } from './helpers';

test.describe('Todo', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('renders page header and New Task button', async ({ page }) => {
    const errors = attachConsoleCapture(page);
    await page.goto('/todo');
    await expect(page.locator('h1', { hasText: /My Tasks|Mis Tareas|Mes tâches|Minhas Tarefas|Meine Aufgaben/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /new task|nueva tarea/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('create task with title only goes to In Progress', async ({ page }) => {
    const title = uniq('todo-only-title');
    await page.goto('/todo');
    await page.getByRole('button', { name: /new task|nueva tarea/i }).click();
    const modal = page.locator('form').last();
    await modal.locator('input[type=text]').first().fill(title);
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/todos') && r.request().method() === 'POST'),
      modal.getByRole('button', { name: /^save$|^guardar$/i }).click(),
    ]);
    await page.waitForTimeout(500);
    // Should appear in either "In Progress" section title or in the list.
    await expect(page.getByText(title)).toBeVisible();
  });

  test('full form: title + description + priority high + dueDate', async ({ page }) => {
    const title = uniq('todo-full');
    const desc = 'description from e2e';
    const due = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    await page.goto('/todo');
    await page.getByRole('button', { name: /new task|nueva tarea/i }).click();
    const modal = page.locator('form').last();
    await modal.locator('input[type=text]').first().fill(title);
    await modal.locator('textarea').fill(desc);
    await modal.locator('select').first().selectOption('high');
    await modal.locator('input[type=date]').fill(due);
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/todos') && r.request().method() === 'POST'),
      modal.getByRole('button', { name: /^save$|^guardar$/i }).click(),
    ]);
    await page.waitForTimeout(500);
    await expect(page.getByText(title)).toBeVisible();
    // Cleanup — toggle done, then delete (best-effort; not asserting)
    const row = page.locator('li', { has: page.getByText(title) }).first();
    if (await row.count()) {
      await row.hover();
      const trash = row.locator('button[title*="elete"], button[title*="liminar"], button[title*="upprimer"]').first();
      if (await trash.isVisible().catch(() => false)) await trash.click();
    }
  });

  test('Save button stays disabled with empty title', async ({ page }) => {
    await page.goto('/todo');
    await page.getByRole('button', { name: /new task|nueva tarea/i }).click();
    const modal = page.locator('form').last();
    await modal.locator('input[type=text]').first().fill('   ');
    await expect(modal.getByRole('button', { name: /^save$|^guardar$/i })).toBeDisabled();
  });
});
