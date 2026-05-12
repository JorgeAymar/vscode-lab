/**
 * Thin client over the Coder OSS REST API (Coder-Session-Token auth).
 *
 * Used by vscode-manager when CODE_SERVER_MODE=coder to mirror gatekeeper
 * Users/Projects into Coder Users/Workspaces and to control workspace
 * lifecycle (start/stop/delete).
 *
 * Coder is the source of truth for *isolation* (the Docker container that
 * runs code-server). The gatekeeper DB still owns identity, auth, projects,
 * todos, usage logs — Coder rows are referenced via the optional FK columns
 * `User.coderUserId` and `Project.coderWorkspaceId`.
 */

import crypto from "crypto";
import { prisma } from "@/lib/prisma";

function coderUrl(): string {
  return (process.env.CODER_URL || "http://127.0.0.1:7080").replace(/\/$/, "");
}
function coderToken(): string {
  return process.env.CODER_SESSION_TOKEN || "";
}
function templateName(): string {
  return process.env.CODER_TEMPLATE_NAME || "docker-local";
}

export class CoderError extends Error {
  constructor(public status: number, public path: string, public body: string) {
    super(`Coder ${path}: ${status} ${body}`);
    this.name = "CoderError";
  }
}

async function coderFetch<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = coderToken();
  if (!token) {
    throw new Error("CODER_SESSION_TOKEN not set");
  }
  const res = await fetch(`${coderUrl()}${path}`, {
    ...init,
    headers: {
      "Coder-Session-Token": token,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new CoderError(res.status, path, body.slice(0, 500));
  }
  // 204 No Content for some endpoints
  if (res.status === 204) return undefined as unknown as T;
  return (await res.json()) as T;
}

// ─── Types ─────────────────────────────────────────────────────────────────

export type CoderUser = {
  id: string;
  username: string;
  email: string;
  organization_ids: string[];
};

export type CoderTemplate = {
  id: string;
  name: string;
  organization_id: string;
};

type WorkspaceBuildStatus =
  | "pending"
  | "starting"
  | "running"
  | "stopping"
  | "stopped"
  | "failed"
  | "canceled"
  | "canceling"
  | "deleting"
  | "deleted";

export type CoderWorkspace = {
  id: string;
  name: string;
  owner_id: string;
  template_id: string;
  latest_build: {
    id: string;
    status: WorkspaceBuildStatus;
    transition: "start" | "stop" | "delete";
  };
};

// ─── Helpers ───────────────────────────────────────────────────────────────

// Coder usernames: lowercase a-z, 0-9, dash. Max 32. Cannot start/end with dash.
function toCoderUsername(seed: string): string {
  const cleaned = seed
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return cleaned || `user-${crypto.randomBytes(4).toString("hex")}`;
}

function toCoderWorkspaceName(seed: string, fallbackId: string): string {
  const cleaned = seed
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return cleaned || `ws-${fallbackId.slice(-8)}`;
}

// ─── User mirroring ────────────────────────────────────────────────────────

/**
 * Returns the Coder user id corresponding to a gatekeeper user, creating it
 * in Coder if needed. Idempotent — safe to call on every workspace open.
 * Persists the link on User.coderUserId.
 */
export async function getOrCreateUser(gatekeeperUserId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: gatekeeperUserId },
    select: { id: true, email: true, name: true, coderUserId: true },
  });
  if (!user) throw new Error(`Gatekeeper user ${gatekeeperUserId} not found`);

  // 1. Try cached link
  if (user.coderUserId) {
    try {
      await coderFetch<CoderUser>(`/api/v2/users/${user.coderUserId}`);
      return user.coderUserId;
    } catch (err) {
      if (!(err instanceof CoderError) || err.status !== 404) throw err;
      // 404 → stale id, fall through to recreate
    }
  }

  // 2. Find the org via /users/me (the service token's user belongs to one)
  const me = await coderFetch<CoderUser>("/api/v2/users/me");
  const orgId = me.organization_ids[0];
  if (!orgId) throw new Error("Service token user has no organization");

  // 3. Search by username (idempotent: someone else may have created it)
  const username = toCoderUsername(user.email.split("@")[0] || user.email);
  try {
    const existing = await coderFetch<CoderUser>(`/api/v2/users/${username}`);
    if (existing.email === user.email) {
      await prisma.user.update({
        where: { id: gatekeeperUserId },
        data: { coderUserId: existing.id },
      });
      return existing.id;
    }
  } catch (err) {
    if (!(err instanceof CoderError) || err.status !== 404) throw err;
  }

  // 4. Create
  const created = await coderFetch<CoderUser>("/api/v2/users", {
    method: "POST",
    body: JSON.stringify({
      email: user.email,
      username,
      name: user.name || username,
      // Random password — the user never logs into Coder directly; the
      // gatekeeper acts on their behalf via the service token.
      password: crypto.randomBytes(24).toString("base64").replace(/[+/=]/g, ""),
      organization_ids: [orgId],
    }),
  });
  await prisma.user.update({
    where: { id: gatekeeperUserId },
    data: { coderUserId: created.id },
  });
  return created.id;
}

// ─── Template lookup ───────────────────────────────────────────────────────

let templateIdCache: string | null = null;

export async function getTemplateId(): Promise<string> {
  if (templateIdCache) return templateIdCache;
  const templates = await coderFetch<CoderTemplate[]>("/api/v2/templates");
  const name = templateName();
  const tpl = templates.find((t) => t.name === name);
  if (!tpl) {
    throw new Error(`Coder template "${name}" not found. Did FASE 1 push it?`);
  }
  templateIdCache = tpl.id;
  return tpl.id;
}

// ─── Workspace lifecycle ───────────────────────────────────────────────────

export async function getWorkspace(coderWorkspaceId: string): Promise<CoderWorkspace> {
  return coderFetch<CoderWorkspace>(`/api/v2/workspaces/${coderWorkspaceId}`);
}

/**
 * Returns the Coder workspace id for the project, creating it on first call.
 * Idempotent. Persists the link on Project.coderWorkspaceId.
 */
export async function getOrCreateWorkspace(
  gatekeeperUserId: string,
  projectId: string,
): Promise<string> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, name: true, path: true, coderWorkspaceId: true },
  });
  if (!project) throw new Error(`Project ${projectId} not found`);

  // 1. Try cached link
  if (project.coderWorkspaceId) {
    try {
      await getWorkspace(project.coderWorkspaceId);
      return project.coderWorkspaceId;
    } catch (err) {
      if (!(err instanceof CoderError) || err.status !== 404) throw err;
    }
  }

  const coderUserId = await getOrCreateUser(gatekeeperUserId);
  const templateId = await getTemplateId();
  const name = toCoderWorkspaceName(project.name, project.id);

  const ws = await coderFetch<CoderWorkspace>(
    `/api/v2/users/${coderUserId}/workspaces`,
    {
      method: "POST",
      body: JSON.stringify({
        template_id: templateId,
        name,
        rich_parameter_values: [],
      }),
    },
  );

  await prisma.project.update({
    where: { id: projectId },
    data: { coderWorkspaceId: ws.id },
  });
  return ws.id;
}

async function transition(
  coderWorkspaceId: string,
  t: "start" | "stop" | "delete",
) {
  return coderFetch(`/api/v2/workspaces/${coderWorkspaceId}/builds`, {
    method: "POST",
    body: JSON.stringify({ transition: t }),
  });
}

export const startWorkspace = (id: string) => transition(id, "start");
export const stopWorkspace = (id: string) => transition(id, "stop");
export const deleteWorkspace = (id: string) => transition(id, "delete");

// Reset internal caches — useful for tests.
export function _resetCaches() {
  templateIdCache = null;
}
