# Graph Report - gatekeeper  (2026-05-11)

## Corpus Check
- 77 files · ~64,900 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 289 nodes · 308 edges · 52 communities (29 shown, 23 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_UI Components|UI Components]]
- [[_COMMUNITY_VSCode Server Proxy|VSCode Server Proxy]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_UI Components|UI Components]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Tests & Screenshots|Tests & Screenshots]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Tests & Screenshots|Tests & Screenshots]]
- [[_COMMUNITY_Module src, users|Module: src, users]]
- [[_COMMUNITY_Database & Prisma Schema|Database & Prisma Schema]]
- [[_COMMUNITY_Tests & Screenshots|Tests & Screenshots]]
- [[_COMMUNITY_Module ai, src|Module: ai, src]]
- [[_COMMUNITY_UI Components|UI Components]]
- [[_COMMUNITY_Module lib, src|Module: lib, src]]
- [[_COMMUNITY_Module gatekeeper, jest|Module: gatekeeper, jest]]
- [[_COMMUNITY_Project & Instance Management|Project & Instance Management]]
- [[_COMMUNITY_Module src, users|Module: src, users]]
- [[_COMMUNITY_Module lib, src|Module: lib, src]]
- [[_COMMUNITY_Tests & Screenshots|Tests & Screenshots]]
- [[_COMMUNITY_Module register, src|Module: register, src]]
- [[_COMMUNITY_Module invitation, src|Module: invitation, src]]
- [[_COMMUNITY_Module skills, src|Module: skills, src]]
- [[_COMMUNITY_Module gatekeeper, postcss|Module: gatekeeper, postcss]]
- [[_COMMUNITY_Module eslint, gatekeeper|Module: eslint, gatekeeper]]
- [[_COMMUNITY_Module gatekeeper, next|Module: gatekeeper, next]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]
- [[_COMMUNITY_Module gatekeeper|Module: gatekeeper]]

## God Nodes (most connected - your core abstractions)
1. `authOptions` - 15 edges
2. `User Model` - 11 edges
3. `Gatekeeper (VSCode Lab)` - 9 edges
4. `Navbar Component` - 9 edges
5. `VSCodeManager` - 8 edges
6. `Prisma ORM` - 8 edges
7. `Changelog v2.0 Industrialization` - 8 edges
8. `Project Model` - 7 edges
9. `AI Lab Page` - 7 edges
10. `Platform Documentation` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Gatekeeper (VSCode Lab)` --integrates_ai_via--> `Ollama AI Proxy (ollama.labshub.cc)`  [EXTRACTED]
  /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/package.json → /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/src/app/api/chat/route.ts
- `Login Error Screenshot` --depicts--> `Login Page`  [INFERRED]
  /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/login_error.png → /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/src/app/login/page.tsx
- `Login Fixed Screenshot` --depicts--> `Login Page`  [INFERRED]
  /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/login_fixed.png → /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/src/app/login/page.tsx
- `Login Forensic Screenshot` --depicts--> `Login Page`  [INFERRED]
  /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/login_forensic.png → /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/src/app/login/page.tsx
- `Visual Test: Login Page` --depicts--> `Login Page`  [INFERRED]
  /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/test-results/visual-now/01-login.png → /Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/src/app/login/page.tsx

## Communities (52 total, 23 thin omitted)

### Community 0 - "UI Components"
Cohesion: 0.06
Nodes (16): ACTION_ICON, prisma, ops, prisma, prisma, authOptions, prisma, prisma (+8 more)

### Community 1 - "VSCode Server Proxy"
Cohesion: 0.09
Nodes (17): app, { createServer }, { getToken }, handle, httpProxy, instanceMatch, next, { parse } (+9 more)

### Community 2 - "Module: gatekeeper"
Cohesion: 0.16
Nodes (21): API /api/admin/invitations, API /api/admin/users, API /api/auth/invitation, API /api/projects, API /api/vscode/open, Email Service (Nodemailer), Instance Model, Invitation Model (+13 more)

### Community 3 - "UI Components"
Cohesion: 0.11
Nodes (9): inter, metadata, Providers(), Theme, THEMES, Theme, ThemeContext, ThemeContextType (+1 more)

### Community 4 - "Module: gatekeeper"
Cohesion: 0.12
Nodes (19): Ollama AI Proxy (ollama.labshub.cc), API /api/chat (AI Proxy), AdminQuickOps Component, AIAssistant Component (Floating AI), Providers Component (Session+Theme+Navbar+AI), Admin Command Center Dashboard, Admin Projects Page, Login Page (+11 more)

### Community 5 - "Module: gatekeeper"
Cohesion: 0.14
Nodes (18): Code Llama AI Model, DeepSeek R1 AI Model, Llama 3.2 AI Model, Mistral AI Model, Changelog v2.0, Changelog v2.0 Industrialization, Navbar Component, PersonalTodo Component (+10 more)

### Community 6 - "Tests & Screenshots"
Cohesion: 0.12
Nodes (14): ADMIN, aiBtn, checkbox, devStat, el, input, logoutBtn, prioritySelect (+6 more)

### Community 7 - "Module: gatekeeper"
Cohesion: 0.2
Nodes (14): AGENTS.md (Next.js 16 warnings), Credentials Auth Provider, JWT Session Strategy, NextAuth.js v4, PostgreSQL Database, Platform Documentation, Next.js 16 (App Router), Gatekeeper (VSCode Lab) (+6 more)

### Community 8 - "Tests & Screenshots"
Cohesion: 0.22
Nodes (8): aiInput, createBtn, developerMetric, floatBtn, nameInput, overlay, projectMetric, USERS

### Community 9 - "Module: src, users"
Cohesion: 0.48
Nodes (6): DELETE(), GET(), guard(), PATCH(), POST(), prisma

### Community 10 - "Database & Prisma Schema"
Cohesion: 0.4
Nodes (3): bcrypt, prisma, { PrismaClient }

### Community 11 - "Tests & Screenshots"
Cohesion: 0.4
Nodes (4): quickActions, roleSelect, skipLink, themeSwitcher

### Community 12 - "Module: ai, src"
Cohesion: 0.4
Nodes (3): Message, MODELS, SUGGESTIONS

### Community 13 - "UI Components"
Cohesion: 0.4
Nodes (3): Priority, PRIORITY_CONFIG, TodoItem

### Community 14 - "Module: lib, src"
Cohesion: 0.6
Nodes (3): canPerform(), PERMISSIONS, Role

### Community 15 - "Module: gatekeeper, jest"
Cohesion: 0.5
Nodes (3): createJestConfig, customJestConfig, nextJest

## Knowledge Gaps
- **124 isolated node(s):** `config`, `nextJest`, `createJestConfig`, `customJestConfig`, `{ createServer }` (+119 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `authOptions` connect `UI Components` to `Module: src, users`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Why does `VSCodeManager` connect `VSCode Server Proxy` to `UI Components`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Why does `Industrial E2E Test Suite` connect `Module: gatekeeper` to `Module: gatekeeper`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **What connects `config`, `nextJest`, `createJestConfig` to the rest of the system?**
  _124 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.06 - nodes in this community are weakly interconnected._
- **Should `VSCode Server Proxy` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._
- **Should `UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._