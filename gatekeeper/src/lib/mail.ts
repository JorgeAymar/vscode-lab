import nodemailer from "nodemailer";
import { renderInvitationEmail, type InvitationTemplateInput } from "./emails/invitation";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendInvitationEmail = async (
  to: string,
  inviteLink: string,
  meta: Omit<InvitationTemplateInput, "inviteLink" | "recipientEmail"> = {},
) => {
  const appName = meta.appName || "VSCode Lab";
  const { subject, html, text } = renderInvitationEmail({
    inviteLink,
    recipientEmail: to,
    appName,
    appUrl: meta.appUrl || process.env.NEXTAUTH_URL || "",
    inviterName: meta.inviterName ?? null,
    role: meta.role ?? null,
    expiresAt: meta.expiresAt ?? null,
  });

  return transporter.sendMail({
    from: `"${appName}" <${process.env.SMTP_FROM || "no-reply@vscode-lab.com"}>`,
    to,
    subject,
    html,
    text,
  });
};

export const sendPasswordResetEmail = async (to: string, resetLink: string) => {
  const mailOptions = {
    from: `"VSCode Lab" <${process.env.SMTP_FROM || "no-reply@vscode-lab.com"}>`,
    to,
    subject: "Reset your VSCode Lab password",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #020617; color: white; border-radius: 24px;">
        <h1 style="font-size: 24px; font-weight: 800; margin-bottom: 16px;">Password Reset</h1>
        <p style="color: #94a3b8; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
          We received a request to reset your password. Click the button below to choose a new one.
        </p>
        <a href="${resetLink}" style="display: inline-block; background-color: #2563eb; color: white; padding: 16px 32px; border-radius: 12px; font-weight: 700; text-decoration: none;">
          Reset Password
        </a>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};
