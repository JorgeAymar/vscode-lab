import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateProjectName } from "@/lib/validation";
import { getUserDir, getProjectDir, ensureDir } from "@/lib/workspace";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;

  const [owned, shared] = await Promise.all([
    prisma.project.findMany({
      where: { userId },
      include: { instances: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.sharedProject.findMany({
      where: { userId },
      include: { project: { include: { user: { select: { name: true, email: true } }, instances: true } } },
    }),
  ]);

  return NextResponse.json({ owned, shared });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;
  const userEmail = session.user?.email || "unknown";
  const { name } = await req.json();

  const nameError = validateProjectName(name);
  if (nameError) {
    return NextResponse.json({ error: nameError }, { status: 400 });
  }

  const projectDir = getProjectDir(userEmail, name);

  try {
    // Ensure workspace root and project directory exist
    ensureDir(getUserDir(userEmail));
    ensureDir(projectDir);

    // Persist to DB
    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        path: projectDir,
        userId,
        status: "stopped",
      },
    });

    await prisma.usageLog.create({
      data: {
        userId,
        projectId: project.id,
        action: "CREATE_PROJECT",
        details: `Created project "${name.trim()}" at ${projectDir}`,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (err: any) {
    console.error("Create project error:", err);
    return NextResponse.json({ error: err.message || "Failed to create project" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;
  const { projectId } = await req.json();

  const project = await prisma.project.findFirst({ where: { id: projectId, userId } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.project.delete({ where: { id: projectId } });

  await prisma.usageLog.create({
    data: { userId, action: "DELETE_PROJECT", details: `Deleted project "${project.name}"` },
  });

  return NextResponse.json({ ok: true });
}
