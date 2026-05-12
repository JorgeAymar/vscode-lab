import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { validateEmail, validatePassword, stripHtml } from "@/lib/validation";
import { getUserDir, ensureDir, getProjectDir } from "@/lib/workspace";

export async function POST(req: NextRequest) {
  const { name, password, token } = await req.json();

  if (!token || !password || !name) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }

  const cleanName = stripHtml(name).trim();
  if (!cleanName) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const invitation = await prisma.invitation.findUnique({
    where: { token },
  });

  if (!invitation || invitation.usedAt || invitation.expiresAt < new Date()) {
    return NextResponse.json({ error: "Invalid or expired invitation" }, { status: 400 });
  }

  const emailError = validateEmail(invitation.email);
  if (emailError) {
    return NextResponse.json({ error: emailError }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.$transaction(async (tx) => {
      // Create user
      const newUser = await tx.user.create({
        data: {
          email: invitation.email,
          name: cleanName,
          password: hashedPassword,
          role: invitation.role,
        },
      });

      // Mark invitation as used
      await tx.invitation.update({
        where: { id: invitation.id },
        data: { usedAt: new Date() },
      });

      // Create workspace directory and default project
      const userDir = getUserDir(newUser.email);
      ensureDir(userDir);

      const projectPath = getProjectDir(newUser.email, "My First Project");
      ensureDir(projectPath);

      await tx.project.create({
        data: {
          name: "My First Project",
          path: projectPath,
          userId: newUser.id,
        }
      });

      return newUser;
    });

    return NextResponse.json({ success: true, userId: user.id });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "User already exists or database error" }, { status: 500 });
  }
}
