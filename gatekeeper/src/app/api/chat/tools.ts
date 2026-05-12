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

export async function executeTool(name: string, args: ToolArgs): Promise<string> {
  try {
    switch (name) {
      case "list_users": {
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
        return JSON.stringify(user ?? { error: "User not found" });
      }

      case "list_projects": {
        const projects = await prisma.project.findMany({
          where: {
            ...(args.userId ? { userId: String(args.userId) } : {}),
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
              include: { user: { select: { name: true, email: true } } },
            },
          },
        });
        return JSON.stringify(project ?? { error: "Project not found" });
      }

      case "get_recent_activity": {
        const logs = await prisma.usageLog.findMany({
          where: args.userId ? { userId: String(args.userId) } : undefined,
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
