import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateEmail } from "@/lib/validation";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  // Only admins can invite
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { email, role } = await req.json();

  const emailError = validateEmail(email);
  if (emailError) {
    return NextResponse.json({ error: emailError }, { status: 400 });
  }

  const validRoles = ["user", "admin"];
  if (role && !validRoles.includes(role)) {
    return NextResponse.json({ error: "Role must be 'user' or 'admin'" }, { status: 400 });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

  try {
    const invitation = await prisma.invitation.create({
      data: {
        email,
        token,
        role: role || "user",
        invitedById: session.user.id,
        expiresAt,
      }
    });

    // In a real app, send email here
    const inviteLink = `${process.env.NEXTAUTH_URL}/register?token=${token}`;
    console.log(`[INVITE] Link generated for ${email}: ${inviteLink}`);

    return NextResponse.json({ invitation, inviteLink });
  } catch (error) {
    console.error("Error creating invitation:", error);
    return NextResponse.json({ error: "Invitation already exists or invalid data" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invitations = await prisma.invitation.findMany({
    orderBy: { createdAt: "desc" },
    include: { invitedBy: { select: { name: true, email: true } } }
  });

  return NextResponse.json(invitations);
}
