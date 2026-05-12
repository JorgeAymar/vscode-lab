import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateProjectName } from "@/lib/validation";
import { getUserDir, getProjectDir, ensureDir, LABS_BASE } from "@/lib/workspace";
import * as fs from "fs";
import * as path from "path";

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
  const { name, description } = await req.json();

  const nameError = validateProjectName(name);
  if (nameError) {
    return NextResponse.json({ error: nameError }, { status: 400 });
  }

  try {
    // Create row first to get the cuid, then use it as folder name
    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        description: typeof description === "string"
          ? description.trim().slice(0, 500) || null
          : null,
        path: "",
        userId,
        status: "stopped",
      },
    });

    const projectDir = getProjectDir(userEmail, project.id);
    ensureDir(getUserDir(userEmail));
    ensureDir(projectDir);

    // Persist the resolved path now that we know the id
    const updated = await prisma.project.update({
      where: { id: project.id },
      data: { path: projectDir },
    });

    await prisma.usageLog.create({
      data: {
        userId,
        projectId: project.id,
        action: "CREATE_PROJECT",
        details: `Created project "${name.trim()}" at ${projectDir}`,
      },
    });

    return NextResponse.json(updated, { status: 201 });
  } catch (err: any) {
    console.error("Create project error:", err);
    return NextResponse.json({ error: err.message || "Failed to create project" }, { status: 500 });
  }
}

// Returns true only if `target` is a real subdirectory of LABS_BASE — guards
// against path traversal (../../../etc) and any symlinked escape from the
// labs root. Without this check the recursive rm at the end of DELETE could
// nuke arbitrary filesystem locations.
function isInsideLabsBase(target: string): boolean {
  try {
    const resolvedBase = fs.realpathSync(LABS_BASE);
    // realpath the *target's parent* because the target itself may already be
    // deleted (or never existed). We just want the lexical containment check.
    const resolvedTarget = path.resolve(target);
    const rel = path.relative(resolvedBase, resolvedTarget);
    return !!rel && !rel.startsWith("..") && !path.isAbsolute(rel);
  } catch {
    return false;
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;
  const { projectId, keepFiles } = await req.json();

  const project = await prisma.project.findFirst({ where: { id: projectId, userId } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Cascade DB rows first so referential integrity is satisfied even if the
  // filesystem delete fails halfway through.
  await prisma.instance.deleteMany({ where: { projectId } });
  await prisma.sharedProject.deleteMany({ where: { projectId } });
  await prisma.usageLog.updateMany({
    where: { projectId },
    data: { projectId: null },
  });
  await prisma.project.delete({ where: { id: projectId } });

  let filesDeleted = false;
  let filesError: string | null = null;
  if (!keepFiles && project.path && fs.existsSync(project.path)) {
    if (isInsideLabsBase(project.path)) {
      try {
        fs.rmSync(project.path, { recursive: true, force: true });
        filesDeleted = true;
      } catch (err) {
        filesError = err instanceof Error ? err.message : "rm failed";
        console.error("[DELETE project] rm failed:", filesError);
      }
    } else {
      filesError = "Refused: project path is outside LABS_BASE";
      console.warn("[DELETE project] path traversal blocked:", project.path);
    }
  }

  await prisma.usageLog.create({
    data: {
      userId,
      action: "DELETE_PROJECT",
      details: `Deleted project "${project.name}"${filesDeleted ? " (files removed)" : keepFiles ? " (files kept)" : filesError ? ` (files NOT removed: ${filesError})` : ""}`,
    },
  });

  return NextResponse.json({ ok: true, filesDeleted, filesError });
}
