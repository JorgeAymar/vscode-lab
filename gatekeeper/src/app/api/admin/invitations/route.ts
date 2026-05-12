import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateEmail } from "@/lib/validation";
import { sendInvitationEmail } from "@/lib/mail";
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

  const validRoles = ["user", "developer", "qa", "deployer", "admin"];
  if (role && !validRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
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

    const baseUrl =
      process.env.NEXTAUTH_URL ||
      req.headers.get("origin") ||
      `http://${req.headers.get("host")}`;
    const inviteLink = `${baseUrl}/register?token=${token}`;

    let emailSent = false;
    let emailError: string | null = null;
    if (process.env.SMTP_HOST) {
      try {
        const inviter = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { name: true, email: true },
        });
        await sendInvitationEmail(email, inviteLink, {
          inviterName: inviter?.name || inviter?.email || "Your team",
          role: invitation.role,
          expiresAt: invitation.expiresAt,
        });
        emailSent = true;
      } catch (e) {
        emailError = e instanceof Error ? e.message : "Send failed";
        console.error("[INVITE] email send failed:", emailError);
      }
    } else {
      console.log(`[INVITE] SMTP not configured. Link for ${email}: ${inviteLink}`);
    }

    return NextResponse.json({ invitation, inviteLink, emailSent, emailError });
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
