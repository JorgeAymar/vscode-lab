import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Defensive HTTP headers applied to every gatekeeper response.
// CSP is restrictive but allows the in-app needs:
//   - 'unsafe-inline' for Next.js inline runtime + styled-jsx
//   - 'unsafe-eval' only in dev for the Fast Refresh harness
//   - connect-src allows the gatekeeper to talk to itself, Ollama, and Coder
const securityHeaders: { key: string; value: string }[] = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      // Allow XHR/WebSocket to: self, Coder control plane, Ollama gateway.
      "connect-src 'self' http://127.0.0.1:7080 ws://127.0.0.1:7080 https://ollama.labshub.cc",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
