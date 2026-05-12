import { spawn, ChildProcess } from 'child_process';
import net from 'net';
import path from 'path';
import http from 'http';
import * as fs from 'fs';

function fsMkdir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

interface VSCodeInstance {
  process: ChildProcess;
  port: number;
  projectId: string;
  startedAt: number;
}

class VSCodeManager {
  private static instance: VSCodeManager;
  private instances: Map<string, VSCodeInstance> = new Map();
  private nextPort: number = 3001;
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  private constructor() {
    this.cleanupInterval = setInterval(() => this.cleanup(), 30_000);
  }

  public static getInstance(): VSCodeManager {
    if (!VSCodeManager.instance) {
      VSCodeManager.instance = new VSCodeManager();
    }
    return VSCodeManager.instance;
  }

  private async isPortFree(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const tester = net.createServer()
        .once('error', () => resolve(false))
        .once('listening', () => tester.close(() => resolve(true)))
        .listen(port, '127.0.0.1');
    });
  }

  private async findFreePort(start: number, maxTries = 100): Promise<number> {
    let port = start;
    for (let i = 0; i < maxTries; i++) {
      if (await this.isPortFree(port)) return port;
      port++;
    }
    throw new Error(`No free port found starting at ${start}`);
  }

  private async healthCheck(port: number, timeoutMs = 10_000): Promise<boolean> {
    // code-server serves any of /, /healthz, /favicon.ico once ready.
    // Accept any HTTP response (even 302/401) as "alive" — that means the
    // listener is up. We only treat connection errors as "not alive".
    return new Promise((resolve) => {
      const req = http.get(`http://127.0.0.1:${port}/healthz`, (res) => {
        resolve(typeof res.statusCode === 'number' && res.statusCode > 0);
      });
      req.on('error', () => resolve(false));
      req.setTimeout(timeoutMs, () => { req.destroy(); resolve(false); });
    });
  }

  private async waitForHealth(port: number, maxRetries = 15, intervalMs = 500): Promise<boolean> {
    for (let i = 0; i < maxRetries; i++) {
      const alive = await this.healthCheck(port);
      if (alive) return true;
      await new Promise(r => setTimeout(r, intervalMs));
    }
    return false;
  }

  public async startInstance(projectId: string, projectPath: string): Promise<number> {
    const existing = this.instances.get(projectId);
    if (existing) {
      const alive = await this.healthCheck(existing.port, 2000);
      if (alive) return existing.port;
      this.killProcess(existing);
    }

    // Find the next actually-free port (avoid collisions with old/stale
    // processes that bound the previous candidate).
    const port = await this.findFreePort(this.nextPort);
    this.nextPort = port + 1;
    // Use the Coder code-server binary (brew-installed) so we don't need the
    // in-repo VS Code build chain. Override via CODE_SERVER_BIN if your binary
    // lives elsewhere.
    const codeServerBin = process.env.CODE_SERVER_BIN || 'code-server';
    // Mount the proxy under /instance/<projectId> so all asset/WS paths the
    // editor emits stay scoped to the gatekeeper URL.
    const proxyBase = `/instance/${projectId}`;

    // Per-project sandbox for code-server's own settings, extensions cache,
    // and history. Lives OUTSIDE the workspace so it never pollutes the
    // user's file tree or shows up in the editor's explorer.
    const sessionsRoot =
      process.env.CODE_SERVER_SESSIONS_ROOT ||
      path.join(require('os').homedir(), '.vscode-lab', 'sessions');
    const sandboxBase = path.join(sessionsRoot, projectId);
    fsMkdir(sandboxBase);

    // Seed user settings so the editor skips the "Get Started" welcome page
    // and feels like a workspace continuation rather than a fresh VS Code
    // install. We write the file once; if the user later edits it from inside
    // the editor, those changes are preserved.
    const userSettingsDir = path.join(sandboxBase, 'user-data', 'User');
    const userSettingsFile = path.join(userSettingsDir, 'settings.json');
    if (!fs.existsSync(userSettingsFile)) {
      fsMkdir(userSettingsDir);
      fs.writeFileSync(
        userSettingsFile,
        JSON.stringify(
          {
            "workbench.startupEditor": "none",
            "workbench.colorTheme": "Default Dark Modern",
            "telemetry.telemetryLevel": "off",
            "update.mode": "none",
            "extensions.autoUpdate": false,
          },
          null,
          2,
        ),
      );
    }

    console.log(`Starting code-server for project ${projectId} on port ${port}`);

    const child = spawn(codeServerBin, [
      '--bind-addr', `127.0.0.1:${port}`,
      '--auth', 'none',
      '--disable-telemetry',
      '--disable-update-check',
      '--user-data-dir', path.join(sandboxBase, 'user-data'),
      '--extensions-dir', path.join(sandboxBase, 'extensions'),
      projectPath,
    ], {
      env: {
        ...process.env,
        // code-server reads these to emit correct asset URLs when behind a path proxy.
        BASE_PATH: proxyBase,
        XDG_DATA_HOME: path.join(sandboxBase, 'xdg-data'),
        XDG_CONFIG_HOME: path.join(sandboxBase, 'xdg-config'),
        XDG_CACHE_HOME: path.join(sandboxBase, 'xdg-cache'),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    child.stdout?.on('data', (data) => process.stdout.write(`[VSCode ${projectId}]: ${data}`));
    child.stderr?.on('data', (data) => process.stderr.write(`[VSCode ${projectId} ERR]: ${data}`));
    child.on('exit', (code) => {
      console.log(`[VSCode ${projectId}] exited with code ${code}`);
      this.instances.delete(projectId);
    });

    this.instances.set(projectId, { process: child, port, projectId, startedAt: Date.now() });

    const healthy = await this.waitForHealth(port);
    if (!healthy) {
      this.killProcess(this.instances.get(projectId));
      this.instances.delete(projectId);
      throw new Error(`VS Code instance for project ${projectId} failed to start on port ${port}`);
    }

    console.log(`[VSCode ${projectId}] ready on port ${port}`);
    return port;
  }

  public stopInstance(projectId: string) {
    const instance = this.instances.get(projectId);
    if (instance) {
      this.killProcess(instance);
      this.instances.delete(projectId);
    }
  }

  public getPort(projectId: string): number | undefined {
    return this.instances.get(projectId)?.port;
  }

  private killProcess(instance?: VSCodeInstance) {
    if (!instance) return;
    try {
      instance.process.kill('SIGTERM');
      setTimeout(() => {
        try { instance.process.kill('SIGKILL'); } catch { /* already dead */ }
      }, 5000);
    } catch { /* already dead */ }
  }

  private cleanup() {
    const now = Date.now();
    for (const [id, instance] of this.instances) {
      if (now - instance.startedAt > 3_600_000) {
        this.killProcess(instance);
        this.instances.delete(id);
      }
    }
  }

  public destroy() {
    if (this.cleanupInterval) clearInterval(this.cleanupInterval);
    for (const [id] of this.instances) this.stopInstance(id);
  }
}

export const vscodeManager = VSCodeManager.getInstance();
