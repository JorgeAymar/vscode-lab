import { test, expect, request } from '@playwright/test';
import { login } from './helpers';

test.describe('VSCode proxy', () => {
  test('unauthenticated /instance/* returns 401', async () => {
    const ctx = await request.newContext({ baseURL: 'http://localhost:3000' });
    const resp = await ctx.get('/instance/some-fake-id/');
    expect(resp.status()).toBe(401);
    const body = await resp.text();
    expect(body.toLowerCase()).toContain('unauthorized');
    await ctx.dispose();
  });

  test('POST /api/vscode/open without session is 401', async () => {
    const ctx = await request.newContext({ baseURL: 'http://localhost:3000' });
    const resp = await ctx.post('/api/vscode/open?projectId=anything');
    expect([401, 404]).toContain(resp.status());
    await ctx.dispose();
  });

  test('logged-in user can request /api/vscode/open for own project', async ({ page }) => {
    await login(page);
    await page.goto('/projects');
    // Pick the first project card; if none, skip.
    const card = page.locator('article').first();
    if (await card.count() === 0) test.skip(true, 'no projects available');
    // Find data via the API instead — robust against UI changes.
    const projectsResp = await page.request.get('/api/projects');
    const projects = await projectsResp.json();
    const list = [...(projects.owned || []), ...(projects.shared || []).map((s: any) => s.project)];
    if (list.length === 0) test.skip(true, 'no projects available');
    const target = list[0];
    const resp = await page.request.post(`/api/vscode/open?projectId=${target.id}`);
    expect(resp.status()).toBe(200);
    const body = await resp.json();
    expect(body.url).toBe(`/instance/${target.id}/`);
    expect(typeof body.port).toBe('number');
  });
});
