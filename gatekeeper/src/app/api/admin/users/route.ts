import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

async function guard(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN")
    throw new Error("Unauthorized");
  return session;
}

export async function GET() {
  try {
    await guard({} as Request);
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    return NextResponse.json(users);
  } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
}

export async function POST(req: Request) {
  try {
    const session = await guard(req);
    const { name, email, password, role } = await req.json();
    if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role: role || "USER" },
      select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { projects: true, usageLogs: true } } },
    });

    await prisma.usageLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE_USER",
        details: `Created user ${email} with role ${role || "USER"}`,
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (err: any) {
    if (err.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.code === "P2002") return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await guard(req);
    const { userId, role } = await req.json();
    const user = await prisma.user.update({ where: { id: userId }, data: { role } });
    await prisma.usageLog.create({
      data: {
        userId: session.user.id,
        action: "UPDATE_USER_ROLE",
        details: `Changed ${user.email} role to ${role}`,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await guard(req);
    const { userId } = await req.json();
    const selfId = session.user.id;
    if (userId === selfId) return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
    const user = await prisma.user.delete({ where: { id: userId } });
    await prisma.usageLog.create({
      data: {
        userId: selfId,
        action: "DELETE_USER",
        details: `Deleted user ${user.email}`,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
