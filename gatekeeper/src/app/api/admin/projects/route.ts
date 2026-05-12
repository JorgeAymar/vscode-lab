import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await prisma.project.findMany({
    include: {
      user: {
        select: { name: true, email: true }
      },
      sharedWith: {
        include: {
          user: {
            select: { name: true, email: true }
          }
        }
      },
      instances: true
    },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, path, userId } = await req.json();

  try {
    const project = await prisma.project.create({
      data: {
        name,
        path,
        userId: userId || session.user.id,
      }
    });

    // Log the action
    await prisma.usageLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE_PROJECT",
        details: `Admin created project ${name} for user ${userId || 'self'}`
      }
    });

    // Log the creation
    await prisma.usageLog.create({
      data: {
        userId: session.user.id,
        projectId: project.id,
        action: "CREATE_PROJECT",
        details: `Project '${project.name}' created and assigned to user ${userId || session.user.id}`
      }
    });

    return NextResponse.json(project);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
