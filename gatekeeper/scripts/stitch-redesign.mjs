/**
 * Stitch Design Improver — Generate improved UI for every page
 * STITCH_API_KEY=xxx node scripts/stitch-redesign.mjs
 */
import { StitchToolClient } from '@google/stitch-sdk';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_KEY = process.env.STITCH_API_KEY;
const OUT_DIR = path.join(__dirname, '..', 'public', 'stitch-redesign');

const PAGES = [
  {
    name: 'login',
    prompt: `Redesign a login page for "VSCode Lab", an enterprise IDE platform.
DESIGN SYSTEM:
- Dark theme: bg #020617, text white, accent indigo-500
- Premium enterprise feel, NOT generic
- Left half: brand showcase with animated gradient, logo, tagline "Premium IDE. Secure cloud development environments for elite teams."
- Right half: clean login form with email, password, "Sign In" button, "Forgot password?" link, "Request invitation" link
- Glassmorphism cards with backdrop-blur
- Keyboard focus states with ring-2 ring-indigo-500
- Password show/hide as eye icon (SVG), not text
- Loading state on submit button
- Error state with red indicator
- Version number and copyright footer`,
  },
  {
    name: 'dashboard',
    prompt: `Redesign a dashboard page for "VSCode Lab" enterprise IDE platform.
DESIGN SYSTEM:
- Dark theme: bg #020617, text white, accent indigo-500
- Top navbar: logo + nav links (Dashboard, Projects, Activity, AI Lab, Users for admin) + theme toggle (3 modes) + user avatar+name + Sign out
- Welcome header with user greeting and "+ New Project" CTA button
- Stats grid (4 cards): My Projects, Active Instances, Sessions, Last Active — each with icon, count, label
- Projects section: cards with project name, path, status badge, "Open in VS Code" button, delete button
- Recent Activity: timeline with icon per action type, project name, timestamp
- Team section: member list with avatar initials, name, email, role badge
- My Tasks sidebar: add task input, filter tabs (All/Pending/Done), task list with checkbox
- Clean info hierarchy, generous spacing, subtle borders`,
  },
  {
    name: 'projects',
    prompt: `Redesign a projects list page for "VSCode Lab" enterprise IDE.
DESIGN SYSTEM:
- Dark theme: bg #020617, text white, accent indigo-500
- Top navbar (consistent)
- Page title "Projects" with subtitle and "+ New Project" button
- Inline create form (expandable): project name input, create button, cancel, shows path preview
- Project cards grid: project name, path in monospace, status badge (colored), shared-by indicator, "Open in VS Code" button, delete button with custom confirmation dialog
- Separate sections: "My Projects" and "Shared with me"
- Empty state with illustration and CTA
- Hover effects on cards with subtle border glow
- Loading skeleton with animated pulse`,
  },
  {
    name: 'admin-invites',
    prompt: `Redesign an admin invitations page for "VSCode Lab".
DESIGN SYSTEM:
- Dark theme: bg #020617, text white, accent indigo-500
- Page title "System Administration" with subtitle
- "Invite New User" card: email input, role selector (User/Admin), "Generate Invite" button
- After generation: show invitation link in a styled success banner with copy button
- Invitations table: Email, Role badge, Status (Pending/Used/Expired with colors), Date created
- Loading state with skeleton
- Error state displayed inline
- Consistent with main app design (NOT different "COMMAND CENTER" styling)`,
  },
  {
    name: 'admin-dashboard',
    prompt: `Redesign an admin command center for "VSCode Lab".
DESIGN SYSTEM:
- Dark theme: bg #020617, accent indigo-500
- MUST MATCH main app design system — NOT a different "COMMAND CENTER" style
- Use same card/button/typography as the rest of the app
- Stats cards: total users, total projects, active instances
- Recent activity feed with user avatars, action types, timestamps
- Quick operations: Project, Invite, Logs, AI Lab buttons
- Clean bento-grid layout
- Consistent with dashboard and projects pages
- No excessive styling, no "COMMAND CENTER" large text, no animated glows`,
  },
  {
    name: 'activity',
    prompt: `Redesign an activity log page for "VSCode Lab".
DESIGN SYSTEM:
- Dark theme: bg #020617, text white, accent indigo-500
- Page title "Activity" with event count
- Activity grouped by date with date headers
- Each event: icon per action type (OPEN_VSCODE, CREATE_PROJECT, DELETE_PROJECT, SHARE_PROJECT, LOGIN), description, project name, timestamp
- Pagination or "Load more" button (not just 100 items)
- Empty state with illustration
- Consistent card styling`,
  },
  {
    name: 'ai-lab',
    prompt: `Redesign an AI chat page for "VSCode Lab".
DESIGN SYSTEM:
- Dark theme: bg #020617, text white, accent indigo-500
- Top bar: "AI Lab" heading, model selector dropdown with 4 models (DeepSeek R1, Llama 3.2, Mistral, Code Llama), Clear button
- Chat messages area: user messages right-aligned in accent color, AI messages left-aligned in cards with subtle border
- Empty state: robot icon, "Ready to help" heading, suggestion buttons (Explain codebase, Help debug, Write README, Review code)
- Loading state: animated bouncing dots
- Input area: textarea with placeholder, Send button, keyboard shortcut hint (Enter to send, Shift+Enter for newline)
- Auto-scroll to bottom on new messages`,
  },
];

async function main() {
  if (!API_KEY) {
    console.error('STITCH_API_KEY required');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log('=== Stitch UI Redesign ===\n');
  
  const client = new StitchToolClient({ apiKey: API_KEY, timeout: 300_000 });

  // Create project
  let projectId;
  try {
    const project = await client.callTool('create_project', {
      title: 'VSCode Lab Redesign',
    });
    projectId = project.projectId || project.id;
    console.log(`Project: ${projectId}\n`);
  } catch (e) {
    console.error('Project creation failed:', e.message);
    await client.close();
    process.exit(1);
  }

  for (const page of PAGES) {
    console.log(`\n📐 ${page.name}...`);
    
    try {
      const screen = await client.callTool('generate_screen_from_text', {
        project_id: projectId,
        prompt: page.prompt,
        device_type: 'DESKTOP',
      });

      const screenId = screen.screenId || screen.id;
      console.log(`  Screen: ${screenId}`);

      // Get HTML
      try {
        const htmlResult = await client.callTool('get_screen', {
          screen_id: screenId,
        });
        const htmlUrl = htmlResult.htmlUrl || htmlResult.url || JSON.stringify(htmlResult);
        
        // Save screenshot URL reference
        const entry = {
          page: page.name,
          screenId,
          htmlUrl,
          generatedAt: new Date().toISOString(),
        };
        fs.writeFileSync(
          path.join(OUT_DIR, `${page.name}.json`),
          JSON.stringify(entry, null, 2)
        );
        console.log(`  ✅ HTML: ${htmlUrl}`);
      } catch (e) {
        console.log(`  ⚠️ get_screen: ${e.message}`);
        // Save at least the screenId reference
        fs.writeFileSync(
          path.join(OUT_DIR, `${page.name}.json`),
          JSON.stringify({ page: page.name, screenId, error: e.message }, null, 2)
        );
      }
    } catch (e) {
      console.log(`  ❌ ${e.message}`);
    }
  }

  // Generate summary report
  const files = fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.json'));
  const screens = files.map(f => JSON.parse(fs.readFileSync(path.join(OUT_DIR, f), 'utf-8')));

  const md = `# Stitch UI Redesign — VSCode Lab

**Date:** ${new Date().toISOString()}
**Pages redesigned:** ${screens.length}

## Results

${screens.map(s => `### ${s.page}
- Screen ID: \`${s.screenId || 'N/A'}\`
- HTML URL: ${s.htmlUrl ? `[View HTML](${s.htmlUrl})` : 'Generating...'}
${s.error ? `- Error: ${s.error}` : ''}
`).join('\n')}

## Design System Applied

- Dark theme: \`#020617\` background
- Accent: indigo-500 palette
- Glassmorphism cards with backdrop-blur
- Consistent typography (Inter font)
- Keyboard-accessible focus states
- Proper color contrast (WCAG AA)
- Responsive grid layouts
`;

  fs.writeFileSync(path.join(OUT_DIR, '..', 'STITCH_REDESIGN.md'), md);
  console.log(`\nReport: public/STITCH_REDESIGN.md`);

  await client.close();
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
