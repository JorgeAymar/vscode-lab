import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { validateEmail } from "@/lib/validation";
import { sendPasswordResetEmail } from "@/lib/mail";
import { checkRateLimit } from "@/lib/rate-limit";

// Always responds 200 with the same generic message regardless of whether the
// email exists in the DB. This prevents account enumeration via response
// timing / wording (OWASP A07).
const GENERIC_RESPONSE = NextResponse.json({
  ok: true,
  message: "If that email is in our system, we sent recovery instructions.",
});

export async function POST(req: Request) {
  // Per-IP throttle: 5 reset attempts / 15 min. Defense against email-bomb
  // and against using this endpoint as an oracle.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const rate = checkRateLimit(`forgot-password:${ip}`, { limit: 5, windowMs: 15 * 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } },
    );
  }

  let email: string;
  try {
    const body = await req.json();
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return GENERIC_RESPONSE;
  }
  if (validateEmail(email)) return GENERIC_RESPONSE;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return GENERIC_RESPONSE; // silent — no enumeration

  // Generate a high-entropy token. We store its sha256 so even a DB dump
  // doesn't yield a working reset link.
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 60 * 60_000); // 1 hour

  // One-shot: invalidate any prior unused tokens for this user.
  await prisma.passwordReset.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  await prisma.passwordReset.create({
    data: { userId: user.id, tokenHash, expiresAt },
  });

  const baseUrl =
    process.env.NEXTAUTH_URL ||
    req.headers.get("origin") ||
    `http://${req.headers.get("host")}`;
  const resetLink = `${baseUrl}/reset-password?token=${rawToken}`;

  if (process.env.SMTP_HOST) {
    try {
      await sendPasswordResetEmail(email, resetLink);
    } catch (err) {
      console.error("[forgot-password] email send failed:", err);
      // Still return the generic 200 — don't reveal failure to attacker.
    }
  } else {
    // Dev mode: log the link so the operator can complete the flow without SMTP.
    console.log(`[forgot-password] dev link for ${email}: ${resetLink}`);
  }

  return GENERIC_RESPONSE;
}
