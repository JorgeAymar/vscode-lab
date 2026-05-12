import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { validatePassword } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

// GET /api/auth/reset-password?token=...  →  validity check (used by the page
// to pre-flight before showing the form).
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";
  if (!token) return NextResponse.json({ valid: false }, { status: 400 });

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const row = await prisma.passwordReset.findUnique({ where: { tokenHash } });
  if (!row || row.usedAt || row.expiresAt < new Date()) {
    return NextResponse.json({ valid: false });
  }
  return NextResponse.json({ valid: true });
}

// POST { token, newPassword }  →  actually reset.
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  // Tight throttle here: 10 attempts / 15 min / IP (token guessing protection,
  // though the entropy is 256 bits so this is belt-and-suspenders).
  const rate = checkRateLimit(`reset-password:${ip}`, { limit: 10, windowMs: 15 * 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } },
    );
  }

  let token = "";
  let newPassword = "";
  try {
    const body = await req.json();
    token = typeof body.token === "string" ? body.token : "";
    newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  } catch { /* fall through to validation */ }

  if (!token) return NextResponse.json({ error: "Missing token" }, { status: 400 });
  const pwErr = validatePassword(newPassword);
  if (pwErr) return NextResponse.json({ error: pwErr }, { status: 400 });

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const row = await prisma.passwordReset.findUnique({
    where: { tokenHash },
    include: { user: { select: { id: true, email: true } } },
  });
  if (!row || row.usedAt || row.expiresAt < new Date()) {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: row.userId },
      data: { password: hashed },
    }),
    prisma.passwordReset.update({
      where: { id: row.id },
      data: { usedAt: new Date() },
    }),
    prisma.usageLog.create({
      data: {
        userId: row.userId,
        action: "PASSWORD_RESET",
        details: `Password reset via email link from ip ${ip}`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
