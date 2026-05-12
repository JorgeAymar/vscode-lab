/**
 * Stitch UI Generator — Generate improved designs for VSCode Lab
 * STITCH_API_KEY=xxx node scripts/stitch-generate.mjs
 */
import { stitch } from '@google/stitch-sdk';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '..', 'public', 'stitch-redesign');

const PAGES = [
  {
    name: 'login',
    prompt: `Design a dark-theme enterprise login page for "VSCode Lab".
Background: #020617. Left half: animated gradient brand showcase with logo "V" monogram, "VSCode Lab" heading, "Premium IDE." tagline in indigo gradient, description text in slate-400. Right half: glassmorphism card (backdrop-blur) with "Welcome back" heading, "Sign in to your private workspace" subtitle. Email input with label "EMAIL ADDRESS", placeholder "name@agency.com". Password input with label "PASSWORD", eye-icon toggle (SVG not text), "RECOVER" link. "Sign In" button full-width white bg with gradient overlay on hover. Error state with red dot indicator. "Request Invitation" link below divider. Version "v1.0.0 Stable" and copyright footer. All inputs have focus:ring-2 ring-indigo-500/20. Responsive: hides left panel on mobile.`,
    device: 'DESKTOP',
  },
  {
    name: 'dashboard',
    prompt: `Design a dark-theme enterprise dashboard for "VSCode Lab".
Background: #020617. Fixed top navbar (h-14, glassmorphism bg with border): logo "VSCode Lab" with bolt icon, nav links (Dashboard, Projects, Activity, AI Lab), user avatar+name on right with "Sign out" button.
Content area with pt-16 padding. Welcome header with user name and "+ New Project" CTA.
4 stat cards in a row: "My Projects" (folder icon, count), "Active Instances" (bolt icon, count), "Sessions" (monitor icon, count), "Last Active" (clock icon, "Today" or "Xd ago"). Each card: glassmorphism bg, icon+label row, large bold count number in accent color, subtext below.
Below: two-column layout. Left (2/3): "My Projects" section with cards in 2-column grid, each card has icon, name, status badge (green "active" or slate "stopped"), path in monospace, "Open in VS Code" button, delete button (X). "Recent Activity" timeline with emoji per action type, description, timestamp. "Team" section with avatar circles, name, role.
Right (1/3): "My Tasks" with add input, filter tabs (All/Pending/Done), task list with checkboxes.`,
    device: 'DESKTOP',
  },
  {
    name: 'projects',
    prompt: `Design a dark-theme projects page for "VSCode Lab".
Background: #020617. Fixed top navbar consistent with rest of app.
Page title "Projects" with "Your development environments on this server" subtitle. "+ New Project" button top-right that toggles an inline create form: input with placeholder "Project name (e.g. my-api, frontend-v2)", "Create" and "Cancel" buttons, shows path preview "/home/labs/{user}/{name}".
Project cards in responsive grid (1 col mobile, 2 tablet, 3 desktop). Each card: project icon (🚀 owned, 🤝 shared), name in bold, status badge (colored), shared-by text if applicable, path in monospace with truncation, "Open in VS Code →" button full-width, delete button (X icon) with confirmation dialog. Cards have glassmorphism bg, subtle border, hover glow effect.
Separate "Shared with me" section if shared projects exist.
Loading skeleton with pulse animation while fetching.
Empty state with rocket illustration and "Create your first one →" CTA.`,
    device: 'DESKTOP',
  },
  {
    name: 'admin',
    prompt: `Design a dark-theme admin invitations page for "VSCode Lab".
Background: #020617. Consistent navbar.
Page "System Administration" with subtitle "Manage invitations and user access".
Card: "Invite New User" with email input, role dropdown (User/Admin), "Generate Invite" button. On success: invitation link in styled banner with "Copy" button and green accent.
Card: "Pending & Used Invitations" table with columns Email, Role (badge), Status (Pending=green, Used=accent, Expired=red), Date. Clean table with subtle dividers.
Error state shown inline in red below the form.
Loading skeleton while fetching invitations.
CONSISTENT with main app design.`,
    device: 'DESKTOP',
  },
  {
    name: 'activity',
    prompt: `Design a dark-theme activity log page for "VSCode Lab".
Background: #020617. Page "Activity" with "{count} events recorded for your account" subtitle.
Events grouped by date headings (e.g. "Monday, May 11, 2026"). Each event row: icon per action type (🖥️ OPEN_VSCODE, 🚀 CREATE_PROJECT, 🗑️ DELETE_PROJECT, 🤝 SHARE_PROJECT, ⚡ INITIAL_BOOT, 🔑 LOGIN), description, project name if applicable, timestamp on right.
"Load more" button at bottom for pagination instead of fixed 100 limit.
Empty state: clipboard icon with "No activity recorded yet." text.
Glassmorphism card container, clean spacing between events.`,
    device: 'DESKTOP',
  },
];

async function main() {
  if (!process.env.STITCH_API_KEY) {
    console.error('STITCH_API_KEY required');
    process.exit(1);
  }

  fs.mkdirSync(OUT, { recursive: true });
  console.log('=== Stitch UI Generator ===\n');

  // Find the redesign project or create new one
  const projects = await stitch.projects();
  let project = projects.find(p => p.data.title === 'VSCode Lab Redesign v2');
  
  if (!project) {
    const proj = await stitch.callTool('create_project', { title: 'VSCode Lab Redesign v2' });
    const pid = proj.projectId || proj.id;
    project = stitch.project(pid);
    console.log(`Project created: ${pid}\n`);
  } else {
    console.log(`Using project: ${project.projectId}\n`);
  }

  for (const page of PAGES) {
    console.log(`🎨 ${page.name}...`);
    try {
      const screen = await project.generate(page.prompt, page.device);
      const htmlUrl = await screen.getHtml();
      const imgUrl = await screen.getImage();
      
      console.log(`  ✅ HTML: ${htmlUrl}`);
      console.log(`  ✅ Screenshot: ${imgUrl}`);

      // Save reference
      const data = {
        page: page.name,
        screenId: screen.screenId,
        htmlUrl,
        imgUrl,
        generatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(path.join(OUT, `${page.name}.json`), JSON.stringify(data, null, 2));
    } catch (e) {
      console.log(`  ❌ ${e.message}`);
    }
  }

  // Generate final report
  const files = fs.readdirSync(OUT).filter(f => f.endsWith('.json'));
  const designs = files.map(f => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf-8')));

  const md = `# Stitch UI Redesign — VSCode Lab

**Date:** ${new Date().toISOString()}
**Screens generated:** ${designs.length}

## Results

${designs.map(d => `
### ${d.page}
| Property | Value |
|----------|-------|
| Screen ID | \`${d.screenId}\` |
| HTML | [View](${d.htmlUrl}) |
| Screenshot | ![Screenshot](${d.imgUrl}) |
`).join('\n')}

## Design System

- Background: \`#020617\`
- Accent: indigo-500 palette
- Cards: glassmorphism with \`backdrop-blur\`
- Typography: Inter font
- Focus states: \`ring-2 ring-indigo-500/20\`
- Responsive: mobile-first grid
`;

  fs.writeFileSync(path.join(OUT, '..', 'STITCH_REDESIGN.md'), md);
  console.log(`\nReport: public/STITCH_REDESIGN.md`);
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
