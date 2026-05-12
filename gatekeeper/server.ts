// Load .env *before* anything else so process.env is populated when modules
// (incl. Prisma, next-auth) initialize.
require('dotenv').config();

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const httpProxy = require('http-proxy');
const { getToken } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');
const { vscodeManager } = require('./src/lib/vscode-manager');
const { resolveProxyTarget } = require('./src/lib/workspace-runner');

console.log(
  '[boot] NEXTAUTH_SECRET present:',
  !!process.env.NEXTAUTH_SECRET,
  'len:',
  (process.env.NEXTAUTH_SECRET || '').length,
);

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const proxy = httpProxy.createProxyServer({});

// When code-server emits a redirect, re-anchor the Location under our
// /instance/<id>/ mount so the browser stays inside the proxy. We DO keep
// the `?folder=<absolute-path>` query because code-server's client-side JS
// reads it from window.location.search to determine which workspace to open;
// stripping it would leave the editor on a "No Folder Opened" Welcome page.
proxy.on('proxyRes', (proxyRes: any, req: any) => {
  const loc = proxyRes.headers['location'];
  if (!loc || typeof loc !== 'string') return;
  const instanceId = req.__instanceProjectId as string | undefined;
  if (!instanceId) return;
  try {
    const u = new URL(loc, 'http://placeholder.local');
    let newPath = u.pathname;
    if (newPath.startsWith('/')) {
      newPath = `/instance/${instanceId}${newPath === '/' ? '/' : newPath}`;
    }
    const qs = u.searchParams.toString();
    proxyRes.headers['location'] = qs ? `${newPath}?${qs}` : newPath;
  } catch {
    // ignore malformed Location values
  }
});

const globalForPrisma = globalThis;
const prisma = globalForPrisma.__prisma || new PrismaClient();
if (dev) globalForPrisma.__prisma = prisma;

const PORT = process.env.PORT || 3000;

// Fast (~50 ms) TCP probe: returns true if something is listening on the port.
// Used to reap stale Instance rows whose code-server process died.
const net = require('net');
function portAlive(port: number, timeoutMs = 200): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;
    const finish = (alive: boolean) => {
      if (done) return;
      done = true;
      try { socket.destroy(); } catch { /* noop */ }
      resolve(alive);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, '127.0.0.1');
  });
}

// Validate a session by forwarding the request's cookies to the app's own
// /api/auth/session endpoint. Returns the user (with id/role) on success.
async function validateSession(req: any): Promise<{ id: string; role: string } | null> {
  try {
    const cookie = req.headers.cookie || '';
    if (!cookie) return null;
    const r = await fetch(`http://127.0.0.1:${PORT}/api/auth/session`, {
      headers: { cookie },
    });
    if (!r.ok) return null;
    const data = await r.json();
    if (!data || !data.user || !data.user.id) return null;
    return { id: data.user.id, role: data.user.role || 'user' };
  } catch (err) {
    console.error('[validateSession] error:', err);
    return null;
  }
}

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    const parsedUrl = parse(req.url, true);
    const { pathname } = parsedUrl;

    // Security Check for VS Code instances
    const instanceMatch = pathname?.match(/^\/instance\/([^\/]+)/);
    if (instanceMatch) {
      const projectId = instanceMatch[1];

      // 1. Validate session by calling the app's own /api/auth/session
      //    endpoint. This reuses the working getServerSession path and avoids
      //    next-auth/jwt cookie-decoding edge cases in raw-http context.
      const sessionUser = await validateSession(req);

      if (!sessionUser) {
        const cookieHeader = req.headers.cookie || '(none)';
        console.error(
          '[instance proxy] no session.',
          'cookies:',
          cookieHeader.replace(/=[^;]+/g, '=<redacted>'),
        );
        res.statusCode = 401;
        return res.end('Unauthorized: Please login first');
      }

      // 2. Validate Ownership in DB
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId: sessionUser.id,
        },
      });

      if (!project && sessionUser.role !== 'admin') {
        res.statusCode = 403;
        return res.end('Forbidden: You do not have access to this project');
      }

      // 3. Resolve where to proxy. The workspace-runner picks the right backend
      //    (local code-server process vs Coder OSS workspace) based on
      //    CODE_SERVER_MODE.
      const proxyTarget = await resolveProxyTarget(projectId);
      if (!proxyTarget) {
        res.statusCode = 404;
        return res.end('Instance not running. Please start it from the dashboard.');
      }

      let target: string;
      if (proxyTarget.kind === 'local') {
        // Local: auto-reap dead Instance rows whose code-server died.
        if (!(await portAlive(proxyTarget.port))) {
          console.warn(`[instance proxy] port ${proxyTarget.port} is dead, reaping Instance for project ${projectId}`);
          await prisma.instance.deleteMany({ where: { projectId } });
          res.statusCode = 404;
          return res.end('Instance not running. Please start it from the dashboard.');
        }
        target = `http://127.0.0.1:${proxyTarget.port}`;
        req.url = req.url.replace(/^\/instance\/[^\/]+/, '');
        if (req.url === '') req.url = '/';
      } else {
        // Coder: rewrite to /@<owner>/<workspace>/apps/code-server/* and add
        // the service token cookie so Coder authorises the request.
        const coderUrl = (process.env.CODER_URL || 'http://127.0.0.1:7080').replace(/\/$/, '');
        const coderToken = process.env.CODER_SESSION_TOKEN || '';
        target = coderUrl;
        const rest = req.url.replace(/^\/instance\/[^\/]+/, '') || '/';
        req.url = `/@${proxyTarget.ownerUsername}/${proxyTarget.workspaceName}/apps/code-server${rest === '/' ? '/' : rest}`;
        const incomingCookie = req.headers.cookie || '';
        req.headers.cookie = incomingCookie
          ? `${incomingCookie}; coder_session_token=${coderToken}`
          : `coder_session_token=${coderToken}`;
      }

      // IMPORTANT: do NOT inject `?folder=` server-side here. code-server's
      // client-side JS reads `window.location.search` in the BROWSER to pick
      // the workspace. If we forward a request that already has `?folder=` set,
      // code-server returns 200 directly — the browser never sees a 302 and
      // the URL bar stays without the folder param, leaving the editor at the
      // "No Folder Opened" Welcome page.
      //
      // Instead, let code-server emit its native 302 → /?folder=<configured>
      // The `proxyRes` hook (above) re-anchors that Location under our
      // /instance/<id>/ mount so the browser ends up at
      //   /instance/<id>/?folder=<abs-path>
      // and the JS picks up the workspace correctly.

      // Tag the req so the proxyRes Location rewriter knows the original mount.
      (req as any).__instanceProjectId = projectId;

      proxy.web(req, res, { target }, (err) => {
        console.error('Proxy error:', err);
        res.statusCode = 502;
        res.end('Error proxying to VS Code');
      });
      return;
    }

    handle(req, res, parsedUrl);
  });

  // Handle WebSockets with security check
  server.on('upgrade', async (req, socket, head) => {
    const parsedUrl = parse(req.url, true);
    const { pathname } = parsedUrl;
    const instanceMatch = pathname?.match(/^\/instance\/([^\/]+)/);

    if (instanceMatch) {
      const projectId = instanceMatch[1];
      const sessionUser = await validateSession(req);

      if (!sessionUser) {
        socket.destroy();
        return;
      }

      // Validation check (same as web proxy)
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId: sessionUser.id },
      });

      if (!project && sessionUser.role !== 'admin') {
        socket.destroy();
        return;
      }

      const proxyTarget = await resolveProxyTarget(projectId);
      if (!proxyTarget) {
        socket.destroy();
        return;
      }
      if (proxyTarget.kind === 'local') {
        req.url = req.url.replace(/^\/instance\/[^\/]+/, '');
        proxy.ws(req, socket, head, { target: `http://127.0.0.1:${proxyTarget.port}` });
      } else {
        const coderUrl = (process.env.CODER_URL || 'http://127.0.0.1:7080').replace(/\/$/, '');
        const coderToken = process.env.CODER_SESSION_TOKEN || '';
        const rest = req.url.replace(/^\/instance\/[^\/]+/, '') || '/';
        req.url = `/@${proxyTarget.ownerUsername}/${proxyTarget.workspaceName}/apps/code-server${rest === '/' ? '/' : rest}`;
        const incomingCookie = req.headers.cookie || '';
        req.headers.cookie = incomingCookie
          ? `${incomingCookie}; coder_session_token=${coderToken}`
          : `coder_session_token=${coderToken}`;
        proxy.ws(req, socket, head, { target: coderUrl });
      }
    }
  });

  server.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
