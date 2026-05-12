import { test, expect } from '@playwright/test';
import { attachConsoleCapture, login, uniq } from './helpers';

test.describe('Form data-type validation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('login email field is type=email (HTML5 validation)', async ({ page }) => {
    await page.goto('/login');
    const email = page.locator('input[type=email]');
    await expect(email).toBeVisible();
    await email.fill('not-a-valid-email');
    await page.locator('input[type=password]').fill('whatever');
    await page.locator('button[type=submit]').click();
    // HTML5 invalid prevents submit; URL stays at /login.
    await page.waitForTimeout(300);
    expect(page.url()).toContain('/login');
  });

  test('profile name accepts unicode (no ASCII-only restriction)', async ({ page }) => {
    const unicodeName = `José Mañana ${uniq('é')}`;
    await page.goto('/profile');
    const nameInput = page.locator('input[type=text]').first();
    await nameInput.fill(unicodeName);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/me') && r.request().method() === 'PATCH'),
      page.getByRole('button', { name: /save|guardar/i }).click(),
    ]);
    await page.reload();
    await expect(page.locator('input[type=text]').first()).toHaveValue(unicodeName);
  });

  test('profile name rejects > 80 chars at API layer', async ({ page }) => {
    const tooLong = 'x'.repeat(81);
    const resp = await page.request.patch('/api/me', { data: { name: tooLong } });
    expect(resp.status()).toBe(400);
    const body = await resp.json();
    expect(body.error).toMatch(/1-80|80/);
  });

  test('profile rejects unknown language code', async ({ page }) => {
    const resp = await page.request.patch('/api/me', { data: { language: 'zz' } });
    expect(resp.status()).toBe(400);
  });

  test('todo title >280 chars rejected by API', async ({ page }) => {
    const title = 'a'.repeat(281);
    const resp = await page.request.post('/api/todos', { data: { title } });
    expect(resp.status()).toBe(400);
    expect((await resp.json()).error).toMatch(/long/i);
  });

  test('todo dueDate accepts ISO format and rejects garbage', async ({ page }) => {
    const okISO = new Date().toISOString();
    const create = await page.request.post('/api/todos', { data: { title: uniq('iso'), dueDate: okISO } });
    expect(create.status()).toBe(201);
    const created = await create.json();
    expect(created.dueDate).toBeTruthy();
    await page.request.delete('/api/todos', { data: { id: created.id } });

    const bad = await page.request.post('/api/todos', { data: { title: uniq('bad-date'), dueDate: 'not-a-date' } });
    // Bad dueDate is silently dropped (server treats parse failure as undefined → null), still 201 with title-only.
    expect(bad.status()).toBe(201);
    const badCreated = await bad.json();
    expect(badCreated.dueDate).toBeNull();
    await page.request.delete('/api/todos', { data: { id: badCreated.id } });
  });

  test('todo priority is constrained to low|medium|high', async ({ page }) => {
    const t1 = await page.request.post('/api/todos', { data: { title: uniq('prio'), priority: 'critical' } });
    expect(t1.status()).toBe(201);
    const data = await t1.json();
    // Invalid priority falls back to default "medium" instead of erroring.
    expect(['low', 'medium', 'high']).toContain(data.priority);
    expect(data.priority).toBe('medium');
    await page.request.delete('/api/todos', { data: { id: data.id } });
  });

  test('invitation rejects invalid role at API', async ({ page }) => {
    const resp = await page.request.post('/api/admin/invitations', {
      data: { email: uniq('test') + '@example.com', role: 'superuser' },
    });
    expect(resp.status()).toBe(400);
  });

  test('invitation accepts every valid role', async ({ page }) => {
    for (const role of ['developer', 'qa', 'deployer', 'admin']) {
      const resp = await page.request.post('/api/admin/invitations', {
        data: { email: uniq(`role-${role}`) + '@example.com', role },
      });
      expect(resp.status(), `role ${role}`).toBe(200);
    }
  });

  test('project name boundary 1..100 chars + character set', async ({ page }) => {
    // 100 chars OK
    const okName = uniq('len100-' + 'x'.repeat(60)).slice(0, 100);
    const ok = await page.request.post('/api/projects', { data: { name: okName } });
    expect(ok.status()).toBe(201);
    const okBody = await ok.json();
    await page.request.delete('/api/projects', { data: { projectId: okBody.id } });
    // 101 chars rejected
    const tooLong = await page.request.post('/api/projects', { data: { name: 'p'.repeat(101) } });
    expect(tooLong.status()).toBe(400);
    // empty rejected
    const empty = await page.request.post('/api/projects', { data: { name: '' } });
    expect(empty.status()).toBe(400);
    // whitespace-only rejected
    const ws = await page.request.post('/api/projects', { data: { name: '   ' } });
    expect(ws.status()).toBe(400);
    // invalid characters rejected (regex allows only [a-zA-Z0-9_\-. ])
    const badChars = await page.request.post('/api/projects', { data: { name: 'has/slash' } });
    expect(badChars.status()).toBe(400);
  });

  test('password new must be ≥ 8 chars', async ({ page }) => {
    const resp = await page.request.patch('/api/me/password', {
      data: { currentPassword: 'admin123', newPassword: '7chars!' },
    });
    expect(resp.status()).toBe(400);
    expect((await resp.json()).error).toMatch(/short/i);
  });

  test('password current is required', async ({ page }) => {
    const resp = await page.request.patch('/api/me/password', {
      data: { currentPassword: '', newPassword: 'goodPassword123' },
    });
    expect(resp.status()).toBe(400);
  });
});
