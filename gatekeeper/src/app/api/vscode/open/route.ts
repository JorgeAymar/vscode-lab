import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDir } from "@/lib/workspace";
import { openWorkspace } from "@/lib/workspace-runner";

async function recordOpen(req: NextRequest, projectId: string) {
  const session = await getServerSession(authOptions);
  if (!session) return { status: 401 as const, error: "Unauthorized" };

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { sharedWith: { where: { userId: session.user.id } } },
  });
  if (!project) return { status: 404 as const, error: "Project not found" };

  const isOwner = project.userId === session.user.id;
  const isShared = project.sharedWith.length > 0;
  if (!isOwner && !isShared) {
    return { status: 403 as const, error: "Forbidden" };
  }

  try {
    ensureDir(project.path);
  } catch (err) {
    console.error("Failed to ensure project directory:", err);
    return { status: 500 as const, error: "Could not create project directory" };
  }

  await prisma.usageLog.create({
    data: {
      userId: session.user.id,
      projectId: project.id,
      action: "OPEN_PROJECT",
      details: `Launched VS Code for ${project.name} at ${project.path}`,
    },
  });

  return { status: 200 as const, project };
}

// Persist the port mapping so server.ts (which lives in a separate module
// graph and has its own vscodeManager singleton) can resolve which
// code-server port belongs to this project.
async function persistInstance(projectId: string, port: number) {
  await prisma.instance.deleteMany({ where: { projectId } });
  await prisma.instance.deleteMany({ where: { port } });
  await prisma.instance.create({
    data: { projectId, port, lastActive: new Date() },
  });
}

export async function HEAD(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("projectId");
  if (!projectId) return new NextResponse(null, { status: 400 });
  const result = await recordOpen(req, projectId);
  return new NextResponse(null, { status: result.status });
}

// POST starts (or reuses) a code-server instance for the project
// and returns the same-origin URL the client should navigate to.
export async function POST(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("projectId");
  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
  }

  const result = await recordOpen(req, projectId);
  if (result.status !== 200 || !result.project) {
    return NextResponse.json(
      { error: result.error || "Failed" },
      { status: result.status },
    );
  }

  try {
    const session = await getServerSession(authOptions);
    const target = await openWorkspace(session!.user.id, result.project.id, result.project.path);
    if (target.kind === "local") {
      await persistInstance(result.project.id, target.port);
    }
    const url = `/instance/${result.project.id}/`;
    return NextResponse.json({ url, mode: target.kind });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to start VS Code";
    console.error("Start VS Code error:", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("projectId");
  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
  }

  const result = await recordOpen(req, projectId);
  if (result.status !== 200 || !result.project) {
    return NextResponse.json(
      { error: result.error || "Failed" },
      { status: result.status },
    );
  }

  try {
    const session = await getServerSession(authOptions);
    const target = await openWorkspace(session!.user.id, result.project.id, result.project.path);
    if (target.kind === "local") {
      await persistInstance(result.project.id, target.port);
    }
    return NextResponse.redirect(new URL(`/instance/${result.project.id}/`, req.url));
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to start VS Code";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
