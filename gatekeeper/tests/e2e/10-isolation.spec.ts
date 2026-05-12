/**
 * FASE 4 — Tests de aislamiento de workspaces.
 *
 * Esta suite valida que CODE_SERVER_MODE=coder produce containers Docker
 * realmente aislados. Como crear un workspace nuevo en Coder tarda ~30-60s
 * (download/install de code-server inside the container), estos tests son
 * los más lentos del repo. Por eso se gatean con CODER_LIVE_TESTS=1.
 *
 *   CODER_LIVE_TESTS=1 npx playwright test tests/e2e/10-isolation.spec.ts
 *
 * Requirements (auto-checked in beforeAll):
 *   - Coder server arriba en CODER_URL (env de .env)
 *   - Docker daemon accesible
 *   - Template 'docker-local' registrado
 */

import { test, expect, request } from '@playwright/test';
import { execSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';

const LIVE = process.env.CODER_LIVE_TESTS === '1';

// Read Coder credentials from the same .env the app uses, so we exercise
// exactly the same configuration the gatekeeper would.
function loadEnv() {
  const envPath = path.resolve(__dirname, '..', '..', '.env');
  const text = fs.readFileSync(envPath, 'utf8');
  for (const line of text.split('\n')) {
    const m = line.match(/^([A-Z_]+)="?([^"\n]*)"?$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

test.describe('Coder workspace isolation', () => {
  test.skip(!LIVE, 'set CODER_LIVE_TESTS=1 to run; takes ~60s per test');
  test.setTimeout(180_000);

  let CODER_URL: string;
  let TOKEN: string;
  let testWorkspaceId: string | null = null;

  test.beforeAll(async () => {
    loadEnv();
    CODER_URL = (process.env.CODER_URL || 'http://127.0.0.1:7080').replace(/\/$/, '');
    TOKEN = process.env.CODER_SESSION_TOKEN || '';
    expect(TOKEN, 'CODER_SESSION_TOKEN must be set').not.toEqual('');

    // confirm Coder is reachable
    const ctx = await request.newContext({ baseURL: CODER_URL });
    const resp = await ctx.get('/api/v2/buildinfo');
    expect(resp.status(), 'Coder server unreachable').toBe(200);
    await ctx.dispose();
  });

  test.afterAll(async () => {
    // Best-effort cleanup of any workspace we minted in this run.
    if (testWorkspaceId) {
      try {
        const ctx = await request.newContext({ baseURL: CODER_URL });
        await ctx.post(`/api/v2/workspaces/${testWorkspaceId}/builds`, {
          headers: { 'Coder-Session-Token': TOKEN },
          data: { transition: 'delete' },
        });
        await ctx.dispose();
      } catch { /* ignore */ }
    }
  });

  test('end-to-end: mint a workspace, container is created, /Users is invisible', async () => {
    const ctx = await request.newContext({ baseURL: CODER_URL });
    const auth = { 'Coder-Session-Token': TOKEN };

    // owner + template
    const meResp = await ctx.get('/api/v2/users/me', { headers: auth });
    expect(meResp.ok()).toBeTruthy();
    const me = await meResp.json();

    const tplResp = await ctx.get('/api/v2/templates', { headers: auth });
    const tpls: any[] = await tplResp.json();
    const docker = tpls.find((t) => t.name === 'docker-local');
    expect(docker, 'docker-local template must exist').toBeDefined();

    // create workspace with a unique name (avoid Coder dedupe collisions)
    const wsName = `iso-${Date.now().toString(36)}`.slice(0, 32);
    const createResp = await ctx.post(`/api/v2/users/${me.id}/workspaces`, {
      headers: auth,
      data: { template_id: docker.id, name: wsName, rich_parameter_values: [] },
    });
    expect(createResp.status(), 'workspace create').toBe(201);
    const ws = await createResp.json();
    testWorkspaceId = ws.id;

    // poll until running
    let status = ws.latest_build?.status;
    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline && status !== 'running' && status !== 'failed') {
      await new Promise((r) => setTimeout(r, 2000));
      const r = await ctx.get(`/api/v2/workspaces/${ws.id}`, { headers: auth });
      status = (await r.json()).latest_build?.status;
    }
    expect(status, `workspace did not reach running, ended at ${status}`).toBe('running');

    // proof 1: Docker container exists with the expected name pattern
    const dockerNames = execSync(`docker ps --format "{{.Names}}"`).toString();
    const expectedContainer = `coder-${me.username}-${wsName}`;
    expect(dockerNames, `container ${expectedContainer} missing`).toContain(expectedContainer);

    // proof 2: /Users is invisible from inside the container
    function runIn(container: string, cmd: string): string {
      try {
        return execSync(`docker exec ${container} ${cmd} 2>&1`, { encoding: 'utf8' });
      } catch (err: any) {
        // Non-zero exit (expected for ls of missing path). 2>&1 routes stderr
        // through stdout, so check stdout first.
        return [err.stdout?.toString(), err.stderr?.toString(), err.message]
          .filter(Boolean)
          .join('\n');
      }
    }
    const usersResult = runIn(expectedContainer, 'ls /Users');
    expect(usersResult, `/Users should NOT exist in the container`).toMatch(/No such file|cannot access/i);

    // proof 3: the host's /etc/passwd is not the container's
    const hostPasswd = fs.readFileSync('/etc/passwd', 'utf8').split('\n').slice(0, 1).join('');
    const containerPasswd = execSync(`docker exec ${expectedContainer} head -1 /etc/passwd`, { encoding: 'utf8' });
    expect(containerPasswd.trim()).not.toEqual(hostPasswd.trim());
    expect(containerPasswd).toMatch(/^root:/);

    // proof 4: ~/vscode-labs (host workspace root) is invisible
    const labsResult = runIn(expectedContainer, 'ls /Users/jorgesaymar/vscode-labs');
    expect(labsResult).toMatch(/No such file|cannot access/i);

    // proof 5: container has its own /etc/hostname (not the Mac's)
    const hostname = runIn(expectedContainer, 'cat /etc/hostname').trim();
    expect(hostname).not.toEqual(execSync('hostname').toString().trim());

    // proof 6: container cannot see host processes (PID namespace isolation)
    const psResult = runIn(expectedContainer, 'ps -e');
    // The Coder agent + code-server are inside this container. Even with many
    // processes on the host, the container should see only a handful.
    const containerProcCount = psResult.split('\n').filter((l) => /^\s*\d+/.test(l)).length;
    expect(containerProcCount).toBeLessThan(50);

    await ctx.dispose();
  });

  test('workspace count quota: same name twice is rejected', async () => {
    const ctx = await request.newContext({ baseURL: CODER_URL });
    const auth = { 'Coder-Session-Token': TOKEN };
    const me = await (await ctx.get('/api/v2/users/me', { headers: auth })).json();
    const tpls: any[] = await (await ctx.get('/api/v2/templates', { headers: auth })).json();
    const docker = tpls.find((t) => t.name === 'docker-local');

    // try to create another workspace with the SAME name as our running one
    if (!testWorkspaceId) test.skip(true, 'first test did not mint a workspace');
    const myWs = await (await ctx.get(`/api/v2/workspaces/${testWorkspaceId}`, { headers: auth })).json();

    const dupResp = await ctx.post(`/api/v2/users/${me.id}/workspaces`, {
      headers: auth,
      data: { template_id: docker.id, name: myWs.name, rich_parameter_values: [] },
    });
    expect([400, 409], 'duplicate name should be rejected').toContain(dupResp.status());

    await ctx.dispose();
  });
});
