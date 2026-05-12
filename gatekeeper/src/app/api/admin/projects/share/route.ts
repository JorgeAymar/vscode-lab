import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId, userEmail, role } = await req.json();

  try {
    const targetUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const shared = await prisma.sharedProject.upsert({
      where: { projectId_userId: { projectId, userId: targetUser.id } },
      update: { role: role || "viewer" },
      create: { projectId, userId: targetUser.id, role: role || "viewer" },
    });

    await prisma.usageLog.create({
      data: {
        userId: session.user.id,
        projectId,
        action: "SHARE_PROJECT",
        details: `Shared with ${userEmail} as ${role || "viewer"}`,
      },
    });

    return NextResponse.json(shared);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to share project" }, { status: 500 });
  }
}
