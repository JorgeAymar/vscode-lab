import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const conversations = await prisma.conversation.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, model: true, updatedAt: true, createdAt: true },
  });
  return NextResponse.json({ conversations });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, model } = (await req.json()) as { title?: string; model?: string };
  const conversation = await prisma.conversation.create({
    data: {
      userId: session.user.id,
      title: title?.slice(0, 80) || "New conversation",
      model: model || null,
    },
  });
  return NextResponse.json({ conversation });
}
