import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';

interface VSCodeInstance {
  process: ChildProcess;
  port: number;
  projectId: string;
}

class VSCodeManager {
  private static instance: VSCodeManager;
  private instances: Map<string, VSCodeInstance> = new Map();
  private nextPort: number = 3001;

  private constructor() {}

  public static getInstance(): VSCodeManager {
    if (!VSCodeManager.instance) {
      VSCodeManager.instance = new VSCodeManager();
    }
    return VSCodeManager.instance;
  }

  public async startInstance(projectId: string, projectPath: string): Promise<number> {
    if (this.instances.has(projectId)) {
      return this.instances.get(projectId)!.port;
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
      env: { ...process.env, HOME: projectPath }
    });

    child.stdout?.on('data', (data) => console.log(`[VSCode ${projectId}]: ${data}`));
    child.stderr?.on('data', (data) => console.error(`[VSCode ${projectId} ERR]: ${data}`));

    this.instances.set(projectId, { process: child, port, projectId });

    // Wait for the instance to start (could be improved with a health check)
    await new Promise(resolve => setTimeout(resolve, 3000));

    return port;
  }

  public stopInstance(projectId: string) {
    const instance = this.instances.get(projectId);
    if (instance) {
      instance.process.kill();
      this.instances.delete(projectId);
    }
  }

  public getPort(projectId: string): number | undefined {
    return this.instances.get(projectId)?.port;
  }
}

export const vscodeManager = VSCodeManager.getInstance();
