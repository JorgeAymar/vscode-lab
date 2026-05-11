const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const httpProxy = require('http-proxy');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const proxy = httpProxy.createProxyServer({});

const PORT = process.env.PORT || 8080;

app.prepare().then(() => {
  const server = createServer((req: any, res: any) => {
    const parsedUrl = parse(req.url, true);
    const { pathname } = parsedUrl;

    // Proxy logic for VS Code instances
    const instanceMatch = pathname?.match(/^\/instance\/([^\/]+)/);
    if (instanceMatch) {
      const projectId = instanceMatch[1];
      
      // Placeholder: in production this should query active instances
      const targetPort = 3001; 
      const target = `http://127.0.0.1:${targetPort}`;
      
      req.url = req.url.replace(/^\/instance\/[^\/]+/, '');
      if (req.url === '') req.url = '/';

      proxy.web(req, res, { target }, (err: Error) => {
        console.error('Proxy error:', err);
        res.statusCode = 502;
        res.end('Error proxying to VS Code');
      });
      return;
    }

    handle(req, res, parsedUrl);
  });

  // Handle WebSockets for VS Code
  server.on('upgrade', (req: any, socket: any, head: any) => {
    const parsedUrl = parse(req.url, true);
    const { pathname } = parsedUrl;
    const instanceMatch = pathname?.match(/^\/instance\/([^\/]+)/);
    
    if (instanceMatch) {
      const targetPort = 3001; 
      req.url = req.url.replace(/^\/instance\/[^\/]+/, '');
      proxy.ws(req, socket, head, { target: `http://127.0.0.1:${targetPort}` });
    }
  });

  server.listen(PORT, (err?: Error) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
