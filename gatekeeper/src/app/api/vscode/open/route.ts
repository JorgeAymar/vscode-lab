import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vscodeManager } from "@/lib/vscode-manager";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projectId = req.nextUrl.searchParams.get("projectId");
  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project || project.userId !== session.user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  try {
    const port = await vscodeManager.startInstance(project.id, project.path);
    
    // Update project status in DB
    await prisma.project.update({
      where: { id: project.id },
      data: { status: "running" }
    });

    // Record instance in DB
    await prisma.instance.upsert({
      where: { port: port },
      update: { lastActive: new Date() },
      create: {
        projectId: project.id,
        port: port,
      }
    });

    // Record usage log
    await prisma.usageLog.create({
      data: {
        userId: session.user.id,
        projectId: project.id,
        action: "OPEN_PROJECT",
        details: `Started VSCode instance for project ${project.name} at port ${port}`
      }
    });

    // Redirect to the proxied instance path
    return NextResponse.redirect(new URL(`/instance/${project.id}/`, req.url));
  } catch (error) {
    console.error("Error launching VS Code:", error);
    return NextResponse.json({ error: "Failed to launch VS Code" }, { status: 500 });
  }
}
