import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { currentPassword, newPassword } = await req.json();

  if (typeof currentPassword !== "string" || !currentPassword) {
    return NextResponse.json({ error: "currentRequired" }, { status: 400 });
  }
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    return NextResponse.json({ error: "tooShort" }, { status: 400 });
  }
  if (newPassword.length > 200) {
    return NextResponse.json({ error: "tooLong" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, password: true },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (!bcrypt.compareSync(currentPassword, user.password)) {
    return NextResponse.json({ error: "incorrect" }, { status: 403 });
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });

  await prisma.usageLog.create({
    data: { userId: user.id, action: "PASSWORD_CHANGED", details: "User changed password" },
  });

  return NextResponse.json({ ok: true });
}
