import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { renderInvitationEmail } from "@/lib/emails/invitation";

// Renders the invitation email HTML for visual QA.
// Admin-only. Optional query params:
//   ?email=foo@bar.com&role=developer&inviter=Jorge&app=Custom%20Workspace
//   &expires=2026-06-01T12:00:00Z&format=html|json|text

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const baseUrl =
    process.env.NEXTAUTH_URL ||
    req.headers.get("origin") ||
    `http://${req.headers.get("host")}`;

  const expiresParam = sp.get("expires");
  const expiresAt = expiresParam
    ? new Date(expiresParam)
    : new Date(Date.now() + 7 * 86_400_000);

  const { subject, html, text } = renderInvitationEmail({
    inviteLink: `${baseUrl}/register?token=preview-token-1234567890abcdef`,
    recipientEmail: sp.get("email") || "alex.rivera@example.com",
    inviterName: sp.get("inviter") || "Elite Admin",
    role: sp.get("role") || "developer",
    expiresAt,
    appName: sp.get("app") || "VSCode Lab",
    appUrl: baseUrl,
  });

  const format = sp.get("format") || "html";
  if (format === "json") {
    return NextResponse.json({ subject, html, text });
  }
  if (format === "text") {
    return new NextResponse(text, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
