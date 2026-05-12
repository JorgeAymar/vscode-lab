const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const httpProxy = require('http-proxy');
const { getToken } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');
const { vscodeManager } = require('./src/lib/vscode-manager');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const proxy = httpProxy.createProxyServer({});

const globalForPrisma = globalThis;
const prisma = globalForPrisma.__prisma || new PrismaClient();
if (dev) globalForPrisma.__prisma = prisma;

const PORT = process.env.PORT || 3000;

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    const parsedUrl = parse(req.url, true);
    const { pathname } = parsedUrl;

    // Security Check for VS Code instances
    const instanceMatch = pathname?.match(/^\/instance\/([^\/]+)/);
    if (instanceMatch) {
      const projectId = instanceMatch[1];
      
      // 1. Get Session Token
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      
      if (!token) {
        res.statusCode = 401;
        return res.end('Unauthorized: Please login first');
      }

      // 2. Validate Ownership in DB
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId: token.id
        }
      });

      if (!project && token.role !== 'admin') {
        res.statusCode = 403;
        return res.end('Forbidden: You do not have access to this project');
      }

      // 3. Get actual port from manager
      const targetPort = vscodeManager.getPort(projectId);
      if (!targetPort) {
        res.statusCode = 404;
        return res.end('Instance not running. Please start it from the dashboard.');
      }

      const target = `http://127.0.0.1:${targetPort}`;
      req.url = req.url.replace(/^\/instance\/[^\/]+/, '');
      if (req.url === '') req.url = '/';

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
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

      if (!token) {
        socket.destroy();
        return;
      }

      // Validation check (same as web proxy)
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId: token.id }
      });

      if (!project && token.role !== 'admin') {
        socket.destroy();
        return;
      }

      const targetPort = vscodeManager.getPort(projectId);
      if (targetPort) {
        req.url = req.url.replace(/^\/instance\/[^\/]+/, '');
        proxy.ws(req, socket, head, { target: `http://127.0.0.1:${targetPort}` });
      } else {
        socket.destroy();
      }
    }
  });

  server.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
