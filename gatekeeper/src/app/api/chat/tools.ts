import { prisma } from "@/lib/prisma";

export const TOOLS = [
  {
    type: "function",
    function: {
      name: "list_users",
      description:
        "List users registered in VSCode Lab. Optionally filter by role.",
      parameters: {
        type: "object",
        properties: {
          role: {
            type: "string",
            description: "Filter by role: admin, user, qa, deployer",
          },
          limit: {
            type: "number",
            description: "Max users to return (default 20, max 100)",
          },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_user",
      description: "Get a single user by id or email.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          email: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_projects",
      description:
        "List projects, optionally filtered by owner userId or status.",
      parameters: {
        type: "object",
        properties: {
          userId: { type: "string" },
          status: {
            type: "string",
            description: "Filter by status (stopped, running, etc.)",
          },
          limit: { type: "number" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_project",
      description:
        "Get full details of a project: owner, instances, shared users.",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_recent_activity",
      description: "Get recent usage activity logs (read-only).",
      parameters: {
        type: "object",
        properties: {
          userId: { type: "string" },
          limit: { type: "number" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_platform_stats",
      description:
        "Get overall platform counts (users, projects, instances, shares).",
      parameters: { type: "object", properties: {} },
    },
  },
];

type ToolArgs = Record<string, unknown>;

function clampLimit(v: unknown, def = 20, max = 100): number {
  const n = typeof v === "number" ? v : parseInt(String(v ?? def), 10);
  if (Number.isNaN(n)) return def;
  return Math.max(1, Math.min(max, n));
}

// Caller identity injected by /api/chat/route.ts. The LLM never sees this —
// it's the gatekeeper's enforcement of "scope my queries to my own data".
export type ToolCaller = {
  userId: string;
  role: string;
};

function isAdmin(caller: ToolCaller): boolean {
  return caller.role === "admin";
}

export async function executeTool(
  name: string,
  args: ToolArgs,
  caller: ToolCaller,
): Promise<string> {
  try {
    switch (name) {
      case "list_users": {
        // Non-admins only ever see themselves listed (no enumeration of
        // other users' emails / roles via the AI). Admins see everyone.
        if (!isAdmin(caller)) {
          const self = await prisma.user.findUnique({
            where: { id: caller.userId },
            select: { id: true, name: true, email: true, role: true, createdAt: true },
          });
          return JSON.stringify({ count: self ? 1 : 0, users: self ? [self] : [] });
        }
        const users = await prisma.user.findMany({
          where: args.role ? { role: String(args.role) } : undefined,
          take: clampLimit(args.limit),
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        });
        return JSON.stringify({ count: users.length, users });
      }

      case "get_user": {
        const where = args.id
          ? { id: String(args.id) }
          : args.email
            ? { email: String(args.email) }
            : null;
        if (!where) {
          return JSON.stringify({ error: "Provide id or email" });
        }
        const user = await prisma.user.findFirst({
          where,
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            projects: {
              select: { id: true, name: true, status: true, createdAt: true },
            },
          },
        });
        if (!user) return JSON.stringify({ error: "User not found" });
        // Non-admins can only fetch their own record.
        if (!isAdmin(caller) && user.id !== caller.userId) {
          return JSON.stringify({ error: "Forbidden" });
        }
        return JSON.stringify(user);
      }

      case "list_projects": {
        // Non-admins always see only their own projects, regardless of what
        // userId arg the LLM passed.
        const ownerFilter = isAdmin(caller)
          ? args.userId
            ? { userId: String(args.userId) }
            : {}
          : { userId: caller.userId };
        const projects = await prisma.project.findMany({
          where: {
            ...ownerFilter,
            ...(args.status ? { status: String(args.status) } : {}),
          },
          take: clampLimit(args.limit),
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { name: true, email: true } },
          },
        });
        return JSON.stringify({ count: projects.length, projects });
      }

      case "get_project": {
        if (!args.id) return JSON.stringify({ error: "id is required" });
        const project = await prisma.project.findUnique({
          where: { id: String(args.id) },
          include: {
            user: { select: { id: true, name: true, email: true } },
            instances: true,
            sharedWith: {
              include: { user: { select: { id: true, name: true, email: true } } },
            },
          },
        });
        if (!project) return JSON.stringify({ error: "Project not found" });
        if (!isAdmin(caller)) {
          const isOwner = project.userId === caller.userId;
          const isSharedWith = project.sharedWith.some(
            (s) => s.user.id === caller.userId,
          );
          if (!isOwner && !isSharedWith) {
            return JSON.stringify({ error: "Forbidden" });
          }
        }
        return JSON.stringify(project);
      }

      case "get_recent_activity": {
        // Non-admins only see their own activity. Admins can pass userId arg
        // to look at anyone (or pass nothing to see global activity).
        const where = isAdmin(caller)
          ? args.userId
            ? { userId: String(args.userId) }
            : undefined
          : { userId: caller.userId };
        const logs = await prisma.usageLog.findMany({
          where,
          take: clampLimit(args.limit),
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { name: true, email: true } },
            project: { select: { name: true } },
          },
        });
        return JSON.stringify({ count: logs.length, logs });
      }

      case "get_platform_stats": {
        // Aggregate counts only. Reveal nothing PII. Allow all callers
        // (no per-user data exposed, just totals).
        const [users, projects, instances, shares] = await Promise.all([
          prisma.user.count(),
          prisma.project.count(),
          prisma.instance.count(),
          prisma.sharedProject.count(),
        ]);
        return JSON.stringify({ users, projects, instances, shares });
      }

      default:
        return JSON.stringify({ error: `Unknown tool: ${name}` });
    }
  } catch (e) {
    return JSON.stringify({
      error: e instanceof Error ? e.message : String(e),
    });
  }
}
