import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import http from 'http';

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

  private async healthCheck(port: number, timeoutMs = 10_000): Promise<boolean> {
    return new Promise((resolve) => {
      const req = http.get(`http://127.0.0.1:${port}/health`, (res) => {
        resolve(res.statusCode === 200);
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

    const port = this.nextPort++;
    const vscodePath = path.join(process.cwd(), '../scripts/code-server.sh');

    console.log(`Starting VS Code instance for project ${projectId} on port ${port}`);

    const child = spawn(vscodePath, [
      '--port', port.toString(),
      '--without-connection-token',
      '--host', '127.0.0.1',
      '--default-folder', projectPath
    ], {
      cwd: path.join(process.cwd(), '..'),
      env: { ...process.env, HOME: projectPath },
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
