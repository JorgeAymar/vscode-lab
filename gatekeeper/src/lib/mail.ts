import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendInvitationEmail = async (to: string, inviteLink: string) => {
  const mailOptions = {
    from: `"VSCode Lab" <${process.env.SMTP_FROM || "no-reply@vscode-lab.com"}>`,
    to,
    subject: "You're invited to join VSCode Lab",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #020617; color: white; border-radius: 24px;">
        <div style="text-align: center; margin-bottom: 40px;">
          <div style="display: inline-block; width: 60px; height: 60px; background-color: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; line-height: 60px; font-size: 32px; font-weight: 900;">V</div>
        </div>
        <h1 style="font-size: 24px; font-weight: 800; margin-bottom: 16px; text-align: center;">Welcome to VSCode Lab</h1>
        <p style="color: #94a3b8; font-size: 16px; line-height: 1.6; text-align: center; margin-bottom: 32px;">
          You have been invited to join a premium, isolated development workspace. Click the button below to set up your account and start coding.
        </p>
        <div style="text-align: center;">
          <a href="${inviteLink}" style="display: inline-block; background-color: #2563eb; color: white; padding: 16px 32px; border-radius: 12px; font-weight: 700; text-decoration: none; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.3);">
            Join Workspace
          </a>
        </div>
        <p style="color: #475569; font-size: 12px; text-align: center; margin-top: 48px;">
          This link will expire in 7 days. If you didn't expect this invitation, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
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
