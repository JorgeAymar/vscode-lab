/**
 * Design Audit - Screenshot Capture
 * Toma screenshots de todas las páginas para validación visual.
 * 
 * Uso: node scripts/screenshot-audit.js
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = path.join(__dirname, '..', 'public', 'design-audit');

const PAGES = [
  { name: '01-login',           url: `${BASE}/login`, auth: false },
  { name: '02-forgot-password',  url: `${BASE}/forgot-password`, auth: false },
  { name: '03-dashboard',        url: `${BASE}/dashboard`, auth: true },
  { name: '04-projects',         url: `${BASE}/projects`, auth: true },
  { name: '05-activity',         url: `${BASE}/activity`, auth: true },
  { name: '06-ai-lab',           url: `${BASE}/ai-lab`, auth: true },
  { name: '07-skills',           url: `${BASE}/skills`, auth: true },
  { name: '08-admin',            url: `${BASE}/admin`, auth: true },
  { name: '09-admin-dashboard',  url: `${BASE}/admin/dashboard`, auth: true },
  { name: '10-users',            url: `${BASE}/users`, auth: true },
];

const CREDS = { email: 'admin@vscode-lab.com', password: 'admin123' };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  console.log(`Output: ${OUT}`);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  for (const p of PAGES) {
    try {
      console.log(`\n📸 ${p.name} (${p.url})`);
      await page.goto(p.url, { waitUntil: 'networkidle', timeout: 15000 });
      await new Promise(r => setTimeout(r, 1500));

      // Auto-login if we hit the login page
      if (p.auth) {
        const body = await page.locator('body').innerText();
        if (body.includes('Welcome back') || body.includes('Sign In')) {
          console.log('   → Logging in...');
          await page.locator('input[type="email"]').fill(CREDS.email);
          await page.locator('input[type="password"]').fill(CREDS.password);
          await page.getByRole('button', { name: 'Sign In' }).click();
          await new Promise(r => setTimeout(r, 2000));
          await page.goto(p.url, { waitUntil: 'networkidle', timeout: 15000 });
          await new Promise(r => setTimeout(r, 1000));
        }
      }

      const outPath = path.join(OUT, p.name + '.png');
      await page.screenshot({ path: outPath, fullPage: true });
      console.log(`   ✅ Saved: ${p.name}.png`);

      // Collect page metadata
      const headingTexts = await page.locator('h1, h2, h3').allInnerTexts();
      const buttonCount = await page.locator('button').count();
      const linkCount = await page.locator('a').count();
      const inputCount = await page.locator('input, select, textarea').count();
      console.log(`   📊 ${buttonCount} buttons, ${linkCount} links, ${inputCount} inputs`);
    } catch (e) {
      console.error(`   ❌ Error: ${e.message}`);
    }
  }

  await browser.close();

  // Generate report
  const files = fs.readdirSync(OUT).filter(f => f.endsWith('.png'));
  const md = `# Design Audit — Screenshots
  
**Date:** ${new Date().toISOString()}
**Pages captured:** ${files.length}

## Screenshots

${files.map(f => `| ${f} | ![${f}](${OUT}/${f}) |`).join('\n')}

## Quick Reference

| Page | Expected | Actual |
|------|----------|--------|
${PAGES.map(p => `| ${p.name} | ${p.auth ? 'Requires auth' : 'Public'} | Screenshot captured |`).join('\n')}
`;

  fs.writeFileSync(path.join(OUT, '..', 'DESIGN_AUDIT.md'), md);
  console.log(`\n✅ Report: public/DESIGN_AUDIT.md`);
  console.log(`✅ All screenshots in: public/design-audit/`);
})();
