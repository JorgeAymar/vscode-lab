import { renderInvitationEmail } from "./invitation";

describe("renderInvitationEmail", () => {
  const baseInput = {
    inviteLink: "https://example.com/register?token=abc",
    recipientEmail: "alex@example.com",
    inviterName: "Elite Admin",
    role: "developer",
    expiresAt: new Date("2027-01-01T12:00:00Z"),
    appName: "VSCode Lab",
    appUrl: "https://lab.example.com",
  };

  it("returns subject, html and text", () => {
    const r = renderInvitationEmail(baseInput);
    expect(r.subject).toBe("You're invited to VSCode Lab");
    expect(r.html).toContain("<!DOCTYPE html>");
    expect(r.text).toContain("https://example.com/register?token=abc");
  });

  it("escapes HTML in dynamic values (XSS hardening)", () => {
    const r = renderInvitationEmail({
      ...baseInput,
      inviterName: `<script>alert(1)</script>`,
      recipientEmail: `evil"<img src=x>`,
    });
    expect(r.html).not.toContain("<script>alert(1)</script>");
    expect(r.html).toContain("&lt;script&gt;");
    expect(r.html).not.toContain(`evil"<img`);
  });

  it("renders recipient email, inviter name, role and expiry", () => {
    const r = renderInvitationEmail(baseInput);
    expect(r.html).toContain("alex@example.com");
    expect(r.html).toContain("Elite Admin");
    expect(r.html).toMatch(/Developer/);
    expect(r.html).toMatch(/Jan/);
    expect(r.html).toMatch(/2027/);
  });

  it("text version contains plain-text invite link", () => {
    const r = renderInvitationEmail(baseInput);
    expect(r.text).toContain("Elite Admin");
    expect(r.text).toContain("alex@example.com");
    expect(r.text).toContain(baseInput.inviteLink);
  });

  it("falls back gracefully for missing optional fields", () => {
    const r = renderInvitationEmail({
      inviteLink: "https://x.com/r",
      recipientEmail: "u@x.com",
    });
    expect(r.subject).toContain("VSCode Lab");
    expect(r.html).toContain("u@x.com");
    expect(r.html).toContain("Member"); // default role label
  });

  it("includes both VML (Outlook) and standard CTA fallbacks", () => {
    const r = renderInvitationEmail(baseInput);
    expect(r.html).toMatch(/<v:roundrect/);
    expect(r.html).toMatch(/<a[^>]+href="https:\/\/example\.com\/register/);
  });
});
