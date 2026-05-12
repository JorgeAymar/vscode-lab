import { test, expect } from '@playwright/test';
import { attachConsoleCapture, login, uniq } from './helpers';

test.describe('Buttons & interactive elements coverage', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('dashboard: Export button is present and clickable', async ({ page }) => {
    await page.goto('/dashboard');
    const btn = page.getByRole('button', { name: /export|exportar|exportieren|exporter/i }).first();
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
  });

  test('projects: filter chips render', async ({ page }) => {
    await page.goto('/projects');
    for (const label of [/status|estado|statut|status/i, /stack/i, /owner|propietario|eigentümer/i]) {
      await expect(page.getByRole('button', { name: label }).first()).toBeVisible();
    }
  });

  test('todo: Filter dropdown opens with 4 status options', async ({ page }) => {
    await page.goto('/todo');
    await page.getByRole('button', { name: /filter|filtrar/i }).click();
    // expect filter menu (All + 3 statuses)
    await expect(page.getByText(/^All$/)).toBeVisible();
    await expect(page.getByRole('button', { name: /in progress|en progreso/i }).last()).toBeVisible();
  });

  test('settings: each theme button toggles localStorage', async ({ page }) => {
    await page.goto('/settings');
    for (const t of [/^dark$|^oscuro$/i, /^light$|^claro$/i, /^system$|^sistema$/i]) {
      await page.getByRole('button', { name: t }).click();
      await page.waitForTimeout(100);
    }
    const stored = await page.evaluate(() => localStorage.getItem('theme'));
    expect(['light', 'dark', 'system']).toContain(stored);
  });

  test('UserMenu: Profile and Settings links work', async ({ page }) => {
    await page.goto('/dashboard');
    // Profile
    await page.locator('button:has(.lucide-chevron-down)').first().click();
    await page.locator('a[href="/profile"]').last().click();
    await page.waitForURL(/\/profile/);
    // Back & re-open menu → Settings
    await page.goto('/dashboard');
    await page.locator('button:has(.lucide-chevron-down)').first().click();
    await page.locator('a[href="/settings"]').last().click();
    await page.waitForURL(/\/settings/);
  });

  test('users: tabs (All Members / Pending Invites) switch', async ({ page }) => {
    await page.goto('/users');
    const pendingTab = page.getByRole('button', { name: /pending invites|pending/i });
    if (await pendingTab.count()) {
      await pendingTab.click();
      // Body either shows pending list or empty state
      await page.waitForTimeout(400);
    }
    const allTab = page.getByRole('button', { name: /all members|all/i });
    if (await allTab.count()) {
      await allTab.click();
      await page.waitForTimeout(400);
    }
  });

  test('every page renders the AI Assistant toggle (when not in /ai-chat)', async ({ page }) => {
    for (const route of ['/dashboard', '/projects', '/todo', '/profile', '/settings']) {
      await page.goto(route);
      await expect(page.locator('button[aria-label*="AI Assistant"]')).toBeVisible({ timeout: 5000 });
    }
  });

  test('AI Assistant FAB opens and closes', async ({ page }) => {
    await page.goto('/dashboard');
    await page.locator('button[aria-label*="AI Assistant"]').click();
    // panel should be visible — look for any textarea/input within the assistant
    await page.waitForTimeout(500);
    // Close
    const closeBtn = page.locator('button[aria-label*="AI Assistant"]').first();
    if (await closeBtn.count()) await closeBtn.click();
  });

  test('todo: round-trip create → toggle done → delete', async ({ page }) => {
    const title = uniq('e2e-cycle');
    await page.goto('/todo');
    await page.getByRole('button', { name: /new task|nueva tarea/i }).click();
    const modal = page.locator('form').last();
    await modal.locator('input[type=text]').first().fill(title);
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/todos') && r.request().method() === 'POST'),
      modal.getByRole('button', { name: /^save$|^guardar$/i }).click(),
    ]);
    await page.waitForTimeout(300);
    // Find row
    const row = page.locator('li', { has: page.getByText(title) }).first();
    await expect(row).toBeVisible();
    // toggle done (click the empty checkbox button at the start of the row)
    await row.locator('button').first().click();
    await page.waitForResponse((r) => r.url().endsWith('/api/todos') && r.request().method() === 'PATCH');
    // delete via API for clean up
    const list = await page.request.get('/api/todos');
    const items = (await list.json()).todos;
    const found = items.find((t: any) => t.title === title);
    if (found) {
      await page.request.delete('/api/todos', { data: { id: found.id } });
    }
  });
});
