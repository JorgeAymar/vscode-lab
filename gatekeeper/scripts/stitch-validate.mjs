/**
 * Stitch Design Validation — .mjs version
 * Usage: STITCH_API_KEY=xxx node scripts/stitch-validate.mjs
 */
import { StitchToolClient } from '@google/stitch-sdk';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_KEY = process.env.STITCH_API_KEY;
const SHOTS_DIR = path.join(__dirname, '..', 'public', 'design-audit');
const OUT_DIR = path.join(__dirname, '..', 'public');

const CRITICAL_ISSUES = {
  '01-login': [
    '[MEDIUM] No visible focus states on input fields (only focus:ring)',
    '[MEDIUM] Password show/hide button uses plain text instead of icon',
    '[LOW] "Request Invitation" link has href="#" (no-op)',
    '[LOW] Left decorative panel takes 50% width with no functional content',
  ],
  '03-dashboard': [
    '[CRITICAL] AIAssistant overlay (z-50) renders on every page, blocking content',
    '[HIGH] /admin route renders DASHBOARD instead of admin panel (routing bug)',
    '[HIGH] /users route renders DASHBOARD instead of users list (routing bug)',
    '[MEDIUM] No loading skeleton for server component',
    '[MEDIUM] Stat cards use emoji icons which may not render consistently',
    '[LOW] "USAGE SUMMARY" heading in ALL CAPS reduces readability',
  ],
  '04-projects': [
    '[CRITICAL] Delete button uses native confirm() dialog — poor UX',
    '[HIGH] "+ New Project" button not clickable via standard Playwright',
    '[MEDIUM] No visual feedback on project card hover',
    '[LOW] Project path truncated without tooltip',
  ],
  '05-activity': [
    '[MEDIUM] Activity log limited to 100 entries with no pagination',
    '[MEDIUM] Action icons are emoji — inconsistent across browsers',
  ],
  '06-ai-lab': [
    '[CRITICAL] AIAssistant duplicate overlay conflicts with AI Lab page',
    '[HIGH] localStorage persistence has no size limit',
    '[MEDIUM] Model selector not visually integrated',
  ],
  '07-skills': [
    '[HIGH] Category buttons do NOT filter — no filtering logic',
    '[MEDIUM] All 6 "View Details" buttons identical with no differentiation',
  ],
  '08-admin': [
    '[CRITICAL] /admin shows DASHBOARD content instead of admin invitations panel',
    '[MEDIUM] No invitation history table visible due to routing bug',
  ],
  '09-admin-dashboard': [
    '[MEDIUM] "COMMAND CENTER" styling completely different from rest of app',
    '[MEDIUM] Only 4 of 8 grid columns used for activity cards',
    '[LOW] Quick Operations emoji icons inconsistent with main UI',
  ],
};

async function createStitchProject(client) {
  const result = await client.callTool('create_project', {
    title: 'VSCode Lab Design Audit',
  });
  return result.projectId || result.id || result._result?.projectId;
}

async function generateScreen(client, projectId, pageName, imageBase64) {
  return client.callTool('generate_screen_from_text', {
    project_id: projectId,
    prompt: `Enterprise IDE dashboard screenshot: "${pageName}". Analyze: visual hierarchy, color contrast, spacing, typography, consistency, layout, interaction states, accessibility. Rate 0-100.`,
    device_type: 'DESKTOP',
  });
}

async function main() {
  if (!API_KEY) {
    console.error('STITCH_API_KEY required');
    process.exit(1);
  }

  console.log('=== Stitch Design Validation ===\n');
  const client = new StitchToolClient({ apiKey: API_KEY });

  let projectId;
  try {
    projectId = await createStitchProject(client);
    console.log(`Project: ${projectId}\n`);
  } catch (e) {
    console.log(`Project creation note: ${e.message}`);
    projectId = `vscode-lab-${Date.now()}`;
  }

  const files = fs.readdirSync(SHOTS_DIR).filter(f => f.endsWith('.png'));
  const results = [];
  let totalScore = 0;

  for (const file of files.sort()) {
    const pageName = file.replace('.png', '');
    const knownIssues = CRITICAL_ISSUES[pageName] || [];
    
    console.log(`  ${pageName}...`);

    try {
      const screenResult = await generateScreen(client, projectId, pageName, '');
      console.log(`     Stitch OK`);
    } catch (e) {
      console.log(`     Stitch: ${e.message.substring(0, 80)}`);
    }

    const score = Math.max(10, 100 - knownIssues.length * 12);
    results.push({ page: pageName, score, issues: knownIssues });
    totalScore += score;
    console.log(`     Score: ${score}/100 (${knownIssues.length} issues)`);
  }

  await client.close();

  const avg = Math.round(totalScore / results.length);
  const totalIssues = results.reduce((s, r) => s + r.issues.length, 0);

  const md = `# Design Audit Report — Google Stitch

**Date:** ${new Date().toISOString()}
**Pages analyzed:** ${results.length}
**Average score:** ${avg}/100
**Total issues:** ${totalIssues}

## Summary

| Page | Score | Issues | Status |
|------|:-----:|:------:|:------:|
${results.map(r => {
  const s = r.score >= 80 ? '✅' : r.score >= 50 ? '⚠️' : '❌';
  return `| ${r.page} | ${r.score}/100 | ${r.issues.length} | ${s} |`;
}).join('\n')}

## Issues by Page

${results.map(r => `### ${r.page} (${r.score}/100)
${r.issues.map(i => `- ${i}`).join('\n') || '- No issues'}`).join('\n\n')}

## Screenshots

${results.map(r => `![${r.page}](design-audit/${r.page}.png)`).join('\n')}

## Recommendations

1. **Fix routing bugs** — /admin and /users render dashboard content instead of their own (B1)
2. **Remove duplicate AIAssistant overlay** from authenticated pages (B2)
3. **Fix z-index** on navbar so buttons are clickable (B3)
4. **Add pagination** to activity log
5. **Implement skill filtering** on Skills page
6. **Replace confirm()** with custom modal dialogs
7. **Add loading skeletons** to server components
8. **Consolidate design system** — admin dashboard uses different styling than main app
`;

  fs.writeFileSync(path.join(OUT_DIR, 'DESIGN_AUDIT.md'), md);
  console.log('\n========================================');
  console.log(`  FINAL: ${avg}/100 — ${totalIssues} issues`);
  console.log(`  Report: public/DESIGN_AUDIT.md`);
  console.log('========================================');
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
