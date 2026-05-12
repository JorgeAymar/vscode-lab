// Email-safe HTML for invitations.
// Constraints we respect for major email clients (Gmail, Outlook, Apple Mail):
// - Table-based layout
// - Inline CSS only
// - Web-safe fonts with sans-serif fallback
// - Single-column, 600px max width
// - Plain-text fallback also returned

export type InvitationTemplateInput = {
  inviteLink: string;
  recipientEmail: string;
  inviterName?: string | null;
  role?: string | null;
  expiresAt?: Date | null;
  appName?: string;
  appUrl?: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatExpiry(date: Date | null | undefined): string {
  if (!date) return "7 days";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function prettyRole(role?: string | null): string {
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function renderInvitationEmail(input: InvitationTemplateInput): {
  subject: string;
  html: string;
  text: string;
} {
  const appName = escapeHtml(input.appName || "VSCode Lab");
  const appUrl = escapeHtml(input.appUrl || "");
  const link = escapeHtml(input.inviteLink);
  const recipient = escapeHtml(input.recipientEmail);
  const inviter = escapeHtml(input.inviterName || "Your team");
  const role = escapeHtml(prettyRole(input.role));
  const expires = escapeHtml(formatExpiry(input.expiresAt ?? null));

  const subject = `You're invited to ${input.appName || "VSCode Lab"}`;

  const text = [
    `Hi,`,
    ``,
    `${inviter} has invited you (${recipient}) to join ${appName} as ${role}.`,
    ``,
    `Accept the invitation here:`,
    `${input.inviteLink}`,
    ``,
    `This link expires on ${expires}. If you didn't expect this email you can ignore it safely.`,
    ``,
    `— ${appName} team`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>${subject}</title>
    <style>
      @media (max-width: 600px) {
        .container { width: 100% !important; padding: 24px !important; }
        .h1 { font-size: 22px !important; }
        .cta { display: block !important; width: 100% !important; box-sizing: border-box !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f5fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <!-- Preheader (hidden) -->
    <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">
      ${inviter} invited you to join ${appName}. Link expires on ${expires}.
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f5fb;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" class="container" width="600" cellspacing="0" cellpadding="0" border="0" style="background-color:#ffffff;border-radius:16px;border:1px solid #e2e8f0;box-shadow:0 1px 2px rgba(15,23,42,0.04);max-width:600px;width:100%;">
            <!-- Brand bar -->
            <tr>
              <td style="padding:28px 36px 0 36px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="left" style="vertical-align:middle;">
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                        <tr>
                          <td style="width:36px;height:36px;border-radius:10px;background-color:#2563eb;text-align:center;vertical-align:middle;color:#ffffff;font-weight:800;font-size:16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
                            V
                          </td>
                          <td style="padding-left:12px;font-size:15px;font-weight:700;color:#0f172a;">
                            ${appName}
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="right" style="vertical-align:middle;font-size:11px;font-weight:600;color:#64748b;letter-spacing:0.06em;text-transform:uppercase;">
                      Workspace invitation
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Title -->
            <tr>
              <td style="padding:32px 36px 8px 36px;">
                <h1 class="h1" style="margin:0;font-size:26px;line-height:1.25;font-weight:800;color:#0f172a;letter-spacing:-0.01em;">
                  You're invited to join ${appName}
                </h1>
              </td>
            </tr>

            <!-- Lead copy -->
            <tr>
              <td style="padding:0 36px 8px 36px;">
                <p style="margin:12px 0 0 0;font-size:15px;line-height:1.55;color:#475569;">
                  <strong style="color:#0f172a;">${inviter}</strong> has invited you to a private development workspace.
                  Accept the invitation to set up your account and start collaborating.
                </p>
              </td>
            </tr>

            <!-- Meta card -->
            <tr>
              <td style="padding:24px 36px 0 36px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
                  <tr>
                    <td style="padding:14px 18px;font-size:12px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;border-bottom:1px solid #e2e8f0;">
                      Invitation details
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 18px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;color:#0f172a;">
                        <tr>
                          <td style="padding:6px 0;color:#64748b;width:120px;">Email</td>
                          <td style="padding:6px 0;font-weight:600;">${recipient}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#64748b;">Role</td>
                          <td style="padding:6px 0;">
                            <span style="display:inline-block;padding:2px 10px;background-color:#e0e7ff;color:#3730a3;border-radius:999px;font-size:12px;font-weight:700;">
                              ${role}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#64748b;">Expires</td>
                          <td style="padding:6px 0;font-weight:500;color:#0f172a;">${expires}</td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA -->
            <tr>
              <td align="center" style="padding:28px 36px 8px 36px;">
                <!--[if mso]>
                <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${link}" style="height:48px;v-text-anchor:middle;width:280px;" arcsize="20%" stroke="f" fillcolor="#2563eb">
                  <w:anchorlock/>
                  <center style="color:#ffffff;font-family:Helvetica,Arial,sans-serif;font-size:15px;font-weight:bold;">Accept invitation</center>
                </v:roundrect>
                <![endif]-->
                <!--[if !mso]><!-- -->
                <a href="${link}" class="cta"
                   style="display:inline-block;background-color:#2563eb;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;line-height:1;letter-spacing:0.01em;">
                  Accept invitation
                </a>
                <!--<![endif]-->
              </td>
            </tr>

            <!-- Fallback link -->
            <tr>
              <td style="padding:8px 36px 0 36px;">
                <p style="margin:8px 0 0 0;font-size:12px;line-height:1.5;color:#64748b;text-align:center;">
                  Button not working? Paste this URL into your browser:<br />
                  <a href="${link}" style="color:#2563eb;text-decoration:underline;word-break:break-all;">${link}</a>
                </p>
              </td>
            </tr>

            <!-- Divider -->
            <tr>
              <td style="padding:24px 36px 0 36px;">
                <hr style="border:none;border-top:1px solid #e2e8f0;margin:0;" />
              </td>
            </tr>

            <!-- Security note -->
            <tr>
              <td style="padding:18px 36px 28px 36px;">
                <p style="margin:0;font-size:12px;line-height:1.6;color:#94a3b8;">
                  If you didn't expect this email, you can safely ignore it. The invitation link will expire automatically and cannot be reused.
                </p>
              </td>
            </tr>
          </table>

          <!-- Outer footer -->
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;margin-top:16px;">
            <tr>
              <td align="center" style="padding:0 16px;font-size:11px;color:#94a3b8;line-height:1.5;">
                © ${new Date().getFullYear()} ${appName}${appUrl ? ` &middot; <a href="${appUrl}" style="color:#94a3b8;text-decoration:underline;">${appUrl.replace(/^https?:\/\//, "")}</a>` : ""}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}
