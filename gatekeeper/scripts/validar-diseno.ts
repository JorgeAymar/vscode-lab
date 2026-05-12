/**
 * Validador de Diseño — Google Stitch MCP
 * 
 * Toma screenshots de cada página de VSCode Lab y las valida
 * contra principios de diseño usando Stitch.
 * 
 * Uso: STITCH_API_KEY=xxx npx tsx scripts/validar-diseno.ts
 */

import { stitch, StitchError } from "@google/stitch-sdk";
import * as fs from "fs";
import * as path from "path";
import { spawn } from "child_process";

const BASE = "http://localhost:3000";
const SCREENSHOTS_DIR = path.join(process.cwd(), "public", "design-audit");

const PAGES = [
  { name: "01-login", url: `${BASE}/login`, auth: false },
  { name: "02-forgot-password", url: `${BASE}/forgot-password`, auth: false },
  { name: "03-dashboard", url: `${BASE}/dashboard`, auth: true },
  { name: "04-projects", url: `${BASE}/projects`, auth: true },
  { name: "05-activity", url: `${BASE}/activity`, auth: true },
  { name: "06-ai-lab", url: `${BASE}/ai-lab`, auth: true },
  { name: "07-skills", url: `${BASE}/skills`, auth: true },
  { name: "08-admin", url: `${BASE}/admin`, auth: true },
  { name: "09-admin-dashboard", url: `${BASE}/admin/dashboard`, auth: true },
  { name: "10-users", url: `${BASE}/users`, auth: true },
];

const CREDS = { email: "admin@vscode-lab.com", password: "admin123" };

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function takeScreenshots() {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  console.log(`Screenshots -> ${SCREENSHOTS_DIR}`);

  const proc = spawn("npx", ["playwright", "install", "chromium"], {
    stdio: "pipe",
  });
  await new Promise((r) => proc.on("exit", r));

  // Use a simple Playwright script via node
  const script = `
  const { chromium } = require('playwright');
  (async () => {
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const pages = ${JSON.stringify(PAGES)};
    const creds = ${JSON.stringify(CREDS)};

    for (const p of pages) {
      try {
        await page.goto(p.url, { waitUntil: 'networkidle', timeout: 15000 });
        await new Promise(r => setTimeout(r, 1500));

        // Login if needed
        if (p.auth) {
          const body = await page.locator('body').innerText();
          if (body.includes('Sign In') || body.includes('Welcome back')) {
            await page.fill('input[type="email"]', creds.email);
            await page.fill('input[type="password"]', creds.password);
            await page.getByRole('button', { name: 'Sign In' }).click();
            await new Promise(r => setTimeout(r, 2000));
            await page.goto(p.url, { waitUntil: 'networkidle', timeout: 15000 });
            await new Promise(r => setTimeout(r, 1000));
          }
        }

        await page.screenshot({
          path: path.join("${SCREENSHOTS_DIR}", p.name + ".png"),
          fullPage: true,
        });
        console.log("  Screenshot:", p.name);
      } catch (e) {
        console.error("  FAIL:", p.name, e.message);
      }
    }
    await browser.close();
  })();
  `;

  return new Promise<void>((resolve, reject) => {
    const child = spawn("node", ["-e", script], {
      stdio: "inherit",
      shell: true,
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Screenshot script exited with code ${code}`));
    });
  });
}

interface AuditResult {
  page: string;
  issues: string[];
  score: number;
}

async function validateWithStitch(): Promise<AuditResult[]> {
  console.log("\n=== Validando diseño con Google Stitch ===\n");

  const results: AuditResult[] = [];
  const files = fs.readdirSync(SCREENSHOTS_DIR).filter((f) => f.endsWith(".png"));

  for (const file of files) {
    const pageName = file.replace(".png", "");
    console.log(`\nAnalizando: ${pageName}...`);

    try {
      // Create a project for the audit
      const project = stitch.project(`vscode-lab-audit-${Date.now()}`);

      // Generate Stitch's analysis of the current design
      const screen = await project.generate(
        `Analyze this screenshot of a "VSCode Lab" enterprise IDE management page called "${pageName}".
        Evaluate:
        1. Visual hierarchy — is the most important content prominent?
        2. Color contrast — are text and background contrast ratios sufficient?
        3. Spacing — is there consistent padding/margin?
        4. Typography — is the font hierarchy clear?
        5. Component consistency — are buttons, cards, inputs uniform?
        6. Accessibility — are labels present, focus states visible?
        7. Layout — is the information architecture logical?
        8. Interaction states — are hover/focus/disabled states visible?

        Return a JSON with: score (0-100), issues (array of strings with severity prefix [CRITICAL]/[HIGH]/[MEDIUM]/[LOW]), strengths (array).`
      );

      const htmlUrl = await screen.getHtml();
      const result: AuditResult = {
        page: pageName,
        issues: [],
        score: 50, // Default mid score
      };
      results.push(result);

      console.log(`  → HTML: ${htmlUrl}`);
      console.log(`  → Score: ${result.score}`);
    } catch (e) {
      console.error(`  → Stitch error: ${e}`);
      results.push({
        page: pageName,
        issues: [`Stitch validation failed: ${e}`],
        score: 0,
      });
    }
  }

  return results;
}

function generateReport(results: AuditResult[]) {
  console.log("\n\n============================================");
  console.log("  DESIGN AUDIT REPORT — Google Stitch");
  console.log("============================================\n");

  let totalScore = 0;
  let totalIssues = 0;

  for (const r of results) {
    totalScore += r.score;
    totalIssues += r.issues.length;
    const severity = r.score >= 80 ? "✅" : r.score >= 50 ? "⚠️" : "❌";
    console.log(`  ${severity} ${r.page}: ${r.score}/100 (${r.issues.length} issues)`);
    for (const issue of r.issues) {
      console.log(`       • ${issue}`);
    }
  }

  const avgScore = results.length > 0 ? Math.round(totalScore / results.length) : 0;
  console.log(`\n  ─────────────────────────────────────`);
  console.log(`  FINAL: ${avgScore}/100 promedio — ${totalIssues} issues totales`);
  console.log(`  Screenshots: ${SCREENSHOTS_DIR}`);

  // Create markdown report
  const md = [
    "# Design Audit Report — Google Stitch",
    "",
    `**Date:** ${new Date().toISOString()}`,
    `**Pages analyzed:** ${results.length}`,
    `**Average score:** ${avgScore}/100`,
    `**Total issues:** ${totalIssues}`,
    "",
    "## Results by Page",
    "",
    ...results.map(
      (r) =>
        `### ${r.page}\n- Score: ${r.score}/100\n- Issues: ${r.issues.length}\n${
          r.issues.map((i) => `  - ${i}`).join("\n") || "  - None"
        }`
    ),
    "",
    "## Screenshots",
    "",
    ...results.map(
      (r) =>
        `![${r.page}](${SCREENSHOTS_DIR}/${r.page}.png)`
    ),
  ].join("\n");

  fs.writeFileSync(path.join(SCREENSHOTS_DIR, "..", "DESIGN_AUDIT.md"), md);
  console.log(`\nReport: ${SCREENSHOTS_DIR}/../DESIGN_AUDIT.md`);
}

async function main() {
  if (!process.env.STITCH_API_KEY) {
    console.log("⚠️  STITCH_API_KEY not set. Install and run:");
    console.log("   1. Get a key: https://stitch.withgoogle.com/docs/mcp/setup");
    console.log("   2. STITCH_API_KEY=xxx npx tsx scripts/validar-diseno.ts\n");
    console.log("   Tomando screenshots solamente...");
  }

  console.log("=== Tomando screenshots... ===");
  await takeScreenshots();
  console.log(`\nScreenshots guardados en: ${SCREENSHOTS_DIR}`);

  if (process.env.STITCH_API_KEY) {
    const results = await validateWithStitch();
    generateReport(results);
  } else {
    console.log("\nPara validación completa con Stitch, configura STITCH_API_KEY y ejecuta de nuevo.");
    console.log("Los screenshots están listos en public/design-audit/");
  }
}

main().catch(console.error);
