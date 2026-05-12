/**
 * High-level orchestrator that the API route (`/api/vscode/open`) calls.
 *
 * Hides the two backends behind a single `openWorkspace()` function:
 *
 *   CODE_SERVER_MODE=local   → spawn a `code-server` process on the host
 *                              (uses VSCodeManager, the legacy path).
 *   CODE_SERVER_MODE=coder   → ask Coder OSS to materialise the workspace
 *                              as an isolated Docker container, then ask
 *                              the server.ts proxy to forward via the Coder
 *                              app URL.
 *
 * Returns a `WorkspaceTarget` discriminated union that the API route turns
 * into the redirect URL, and that `server.ts` consumes when proxying.
 */

import { prisma } from "@/lib/prisma";
import { vscodeManager } from "@/lib/vscode-manager";
import {
  getOrCreateWorkspace,
  startWorkspace,
  getWorkspace,
  type CoderWorkspace,
} from "@/lib/coder/client";

export type WorkspaceMode = "local" | "coder";

export function getMode(): WorkspaceMode {
  const raw = (process.env.CODE_SERVER_MODE || "local").toLowerCase();
  return raw === "coder" ? "coder" : "local";
}

export type LocalTarget = {
  kind: "local";
  /** Port where the local code-server process is listening on 127.0.0.1. */
  port: number;
};

export type CoderTarget = {
  kind: "coder";
  /** Coder workspace UUID. server.ts maps this → Coder app URL on each request. */
  workspaceId: string;
  /** Coder username that owns the workspace (used to build the app URL). */
  ownerUsername: string;
  /** Workspace name (sanitised). */
  workspaceName: string;
};

export type WorkspaceTarget = LocalTarget | CoderTarget;

/**
 * Idempotent: opens (or reuses) a workspace for `projectId` belonging to the
 * gatekeeper user `gatekeeperUserId`. Returns the proxy target.
 *
 * The caller is responsible for auth + ownership checks BEFORE invoking this.
 */
export async function openWorkspace(
  gatekeeperUserId: string,
  projectId: string,
  projectPath: string,
): Promise<WorkspaceTarget> {
  const mode = getMode();

  if (mode === "coder") {
    return openCoder(gatekeeperUserId, projectId);
  }
  return openLocal(projectId, projectPath);
}

// ─── Local (legacy) ──────────────────────────────────────────────────────────

async function openLocal(projectId: string, projectPath: string): Promise<LocalTarget> {
  const port = await vscodeManager.startInstance(projectId, projectPath);
  return { kind: "local", port };
}

// ─── Coder ───────────────────────────────────────────────────────────────────

async function openCoder(
  gatekeeperUserId: string,
  projectId: string,
): Promise<CoderTarget> {
  const wsId = await getOrCreateWorkspace(gatekeeperUserId, projectId);

  // Resolve owner + name (needed to build the Coder app URL)
  let ws = await getWorkspace(wsId);

  // Start if not already running
  const buildStatus = ws.latest_build?.status;
  if (buildStatus === "stopped" || buildStatus === "failed" || buildStatus === "canceled") {
    await startWorkspace(wsId);
  }

  // Wait until the workspace is RUNNING (with a sane ceiling so we don't hang
  // the request forever). Coder usually takes 5-15s on cold Docker start.
  ws = await waitForRunning(wsId, 30_000);

  // Resolve owner username — Coder gives it via /api/v2/users/{owner_id}
  const ownerUsername = await fetchOwnerUsername(ws.owner_id);

  return {
    kind: "coder",
    workspaceId: ws.id,
    ownerUsername,
    workspaceName: ws.name,
  };
}

async function waitForRunning(
  wsId: string,
  timeoutMs: number,
): Promise<CoderWorkspace> {
  const deadline = Date.now() + timeoutMs;
  let ws = await getWorkspace(wsId);
  while (Date.now() < deadline) {
    const s = ws.latest_build?.status;
    if (s === "running") return ws;
    if (s === "failed" || s === "canceled") {
      throw new Error(`Coder workspace ${wsId} ended in status=${s}`);
    }
    await new Promise((r) => setTimeout(r, 1500));
    ws = await getWorkspace(wsId);
  }
  throw new Error(`Coder workspace ${wsId} did not reach RUNNING within ${timeoutMs}ms (last status=${ws.latest_build?.status})`);
}

async function fetchOwnerUsername(ownerId: string): Promise<string> {
  const token = process.env.CODER_SESSION_TOKEN || "";
  const url = (process.env.CODER_URL || "http://127.0.0.1:7080").replace(/\/$/, "");
  const res = await fetch(`${url}/api/v2/users/${ownerId}`, {
    headers: { "Coder-Session-Token": token },
  });
  if (!res.ok) throw new Error(`coder /users/${ownerId}: ${res.status}`);
  const data = (await res.json()) as { username: string };
  return data.username;
}

// ─── Resolution used by server.ts to find the proxy target on each hit ───────

/**
 * Resolves where /instance/<projectId>/* should be proxied to. Reads the
 * mapping from DB (Instance row for local, Project.coderWorkspaceId for coder).
 *
 * Returns null if the project is not currently running.
 */
export async function resolveProxyTarget(
  projectId: string,
): Promise<WorkspaceTarget | null> {
  const mode = getMode();

  if (mode === "local") {
    const row = await prisma.instance.findFirst({
      where: { projectId },
      orderBy: { lastActive: "desc" },
    });
    if (!row) return null;
    return { kind: "local", port: row.port };
  }

  // mode === "coder"
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { coderWorkspaceId: true },
  });
  if (!project?.coderWorkspaceId) return null;

  try {
    const ws = await getWorkspace(project.coderWorkspaceId);
    if (ws.latest_build?.status !== "running") return null;
    const ownerUsername = await fetchOwnerUsername(ws.owner_id);
    return {
      kind: "coder",
      workspaceId: ws.id,
      ownerUsername,
      workspaceName: ws.name,
    };
  } catch {
    return null;
  }
}
