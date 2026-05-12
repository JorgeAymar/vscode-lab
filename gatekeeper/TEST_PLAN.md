# VSCode Lab — Test Plan

**Scope**: `gatekeeper/` Next.js application (App Router) + the custom `server.ts` proxy that mounts code-server at `/instance/<projectId>/`.
**Tools**:
- **Unit/Integration**: Jest + ts-jest + `@testing-library/react` + `@testing-library/jest-dom`.
- **API integration**: Jest + supertest against the Next.js handlers (or `next-test-api-route-handler`).
- **End-to-end / Functional**: Playwright (headed in dev, headless in CI).
- **DB fixtures**: Postgres test schema reset between suites via `prisma migrate reset --force --skip-seed` + a focused seed.

**Test environment**:
- `DATABASE_URL=postgresql://agency_user:agency_password@localhost:5444/vscode_lab_test?schema=public`
- `NEXTAUTH_URL=http://localhost:3001` (separate port so e2e doesn't collide with dev)
- `NEXTAUTH_SECRET=test-secret-fixed-32chars-min`
- `ADMIN_PASSWORD=admin123`
- `CODE_SERVER_BIN=/opt/homebrew/bin/code-server`

---

## 1. Inventory (from headed Playwright walkthrough)

### Routes
| Route | Auth | Role | Renders | Notes |
|---|---|---|---|---|
| `/` | optional | any | redirects to `/dashboard` if session, else `/login` | |
| `/login` | guest | — | email+password form, "Recover" link, "Request Invitation" stub | |
| `/register?token=<t>` | guest | — | redemption of `Invitation` row | |
| `/forgot-password` | guest | — | email form | |
| `/dashboard` | required | any | metric cards (CPU/Mem/Net mock), Active Tasks (mock), Export button | SSR via `getDict()` for i18n |
| `/projects` | required | any | grid of project cards, filters, New Project modal | Client component |
| `/projects [modal New Project]` | required | any | name + description fields, Create/Cancel | |
| `/todo` | required | any | task list grouped by status, Filter + New Task modal | |
| `/todo [modal New Task]` | required | any | title, description, priority, status, dueDate | |
| `/profile` | required | any | name (edit), email (read-only), role (read-only), language picker | Forces reload on locale change |
| `/settings` | required | any | theme picker (light/dark/system), password change form | |
| `/activity` | required | **admin** | filterable usage log + CSV export | Sidebar hides for non-admin |
| `/users` | required | **admin** | members table, pagination, role chip, Invite by Email + Invite User modals | Header still in English (i18n pending) |
| `/ai-chat` | required | any | conversation list, model picker, prompt input + quick-actions | Still in English |
| `/instance/<projectId>/*` | required | owner or admin | server.ts proxy to local code-server, HTTP + WS | Auth via `/api/auth/session` fetch |

### Sidebar (logged in)
- Brand: "VSCode Lab" / "IDE Profesional"
- `Dashboard`, `AI Chat`, `Projects`, `Todo` — all users
- `Activity`, `Users` — admin only
- Footer: `Settings` → `/settings`, `Help` → `/profile`
- Bottom-right user pill: avatar initials + name + role + caret → dropdown (Profile, Settings, Sign out)

### Forms — selectors per page
| Page | Field | Type | Validation rule |
|---|---|---|---|
| `/login` | email | email, required | RFC email |
| `/login` | password | password, required | non-empty |
| `/register` | name, email, password, token (hidden) | text/email/password | password ≥ 8, token must be unused + unexpired |
| `/profile` | name | text | 1–80 chars |
| `/profile` | language | select | one of `en/es/pt/fr/de` |
| `/settings` | currentPassword | password | non-empty |
| `/settings` | newPassword | password | ≥ 8 |
| `/settings` | confirmPassword | password | matches new |
| `/projects [modal]` | name | text | 1–80, kebab-friendly (no `/`) |
| `/projects [modal]` | description | textarea | 0–500 |
| `/todo [modal]` | title | text | 1–280 |
| `/todo [modal]` | description | textarea | 0–1000 |
| `/todo [modal]` | priority | select | `low\|medium\|high` |
| `/todo [modal]` | status | select | `in_progress\|scheduled\|completed` |
| `/todo [modal]` | dueDate | date | optional |
| `/users [Invite by Email]` | email | email, required | RFC email |
| `/users [Invite by Email]` | role | select | `developer/qa/deployer/admin` (`user` removed) |
| `/users [Invite User]` | name, email, password, role | various | same as registration |
| `/ai-chat` | prompt | textarea | non-empty before Send enables |

### Role matrix
| Capability | user | developer | qa | deployer | admin |
|---|---|---|---|---|---|
| `ACCESS_AI` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `CREATE_PROJECT` | ❌ | ✅ | ❌ | ✅ | ✅ |
| `DELETE_PROJECT` | ❌ | ❌ | ❌ | ❌ | ✅ |
| `VIEW_LOGS` (Activity) | ❌ | ❌ | ✅ | ❌ | ✅ |
| `MANAGE_USERS` | ❌ | ❌ | ❌ | ❌ | ✅ |
| `/instance/<id>` for own project | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/instance/<id>` for foreign project | ❌ | ❌ | ❌ | ❌ | ✅ |

> Note: `user` is being phased out in favor of `developer`. Both roles still resolve in `permissions.ts` for backwards compat with legacy seed rows.

---

## 2. Unit Tests

### 2.1 `src/lib/i18n/dictionaries.ts`
- `SUPPORTED_LOCALES` contains exactly `["en","es","pt","fr","de"]` (regression for the Chinese-removal).
- `dictionaries[locale]` exists for every locale.
- Every locale has the same key set as `en` (use deep-key comparator; protects against future drift).
- `isLocale("zz")` returns `false`; `isLocale("es")` returns `true`; `isLocale(123)` returns `false`.

### 2.2 `src/context/LanguageContext.tsx`
- `useT()` outside provider returns `dictionaries.en` (graceful fallback).
- Provider derives locale from `session.user.language`; unknown values fall back to `en`.
- `document.documentElement.lang` updates to the chosen locale.

### 2.3 `src/lib/permissions.ts`
- `canPerform("admin", "MANAGE_USERS")` → `true`.
- `canPerform("developer", "CREATE_PROJECT")` → `true`.
- `canPerform("developer", "DELETE_PROJECT")` → `false`.
- `canPerform("user", "DELETE_PROJECT")` → `false`.
- `canPerform("qa", "VIEW_LOGS")` → `true`.
- Parameterised test asserts the full matrix in §1.

### 2.4 `src/lib/validation.ts`
- `validateEmail("foo@bar.com")` → null; `validateEmail("nope")` → error string.
- `validateProjectName("")` → error; `validateProjectName("ok-name")` → null; length boundary at 80.

### 2.5 `src/lib/workspace.ts`
- `getUserDir("alice@x.com")` → `<LABS_BASE>/alice`.
- `getProjectDir(email, cuid)` → joins correctly without traversal (`..` in cuid is rejected by Prisma, no need to re-validate).
- `ensureDir` creates a fresh dir idempotently (use `mkdtempSync` for the test root).

### 2.6 `src/lib/vscode-manager.ts`
- `isPortFree` returns `false` when a stub server occupies the port; `true` otherwise (spin up `net.createServer().listen(0)` to grab a port).
- `findFreePort` returns the next available when `start` is occupied.
- `startInstance` reuses an existing healthy instance (mock `spawn` + health check).
- `cleanup` evicts entries older than 60 min.

### 2.7 `src/lib/emails/invitation.ts`
- `renderInvitationEmail` HTML contains the recipient email, role label, expiry, invite link.
- Every dynamic value passes through `escapeHtml` (assert no `<script>` survives when given malicious inviter name).
- `text` plain-text version contains the same link.
- Subject defaults to `"You're invited to <appName>"`.

### 2.8 `src/components/Sidebar.tsx`
- Renders nothing when `status === "loading"` or session is null.
- Renders `Activity` and `Users` links only when `session.user.role === "admin"`.
- Active link gets the `bg-[#e0e7ff]` style class.

### 2.9 `src/components/UserMenu.tsx`
- Closed by default; opens on button click; closes on outside click (overlay).
- `Profile` link points to `/profile`; `Settings` to `/settings`.
- `Sign out` triggers `signOut({ callbackUrl: "/login" })` (mock and assert).

### 2.10 `src/app/profile/page.tsx`
- Disables save while a request is in flight.
- On 200 from PATCH, calls `update()` and `window.location.reload()` only when language changed.
- Shows `t.profile.saveError` on non-200.

### 2.11 `src/app/settings/page.tsx`
- Validates: empty current → `currentRequired`; new ≠ confirm → `passwordMismatch`; new < 8 → `passwordTooShort`.
- Theme picker writes to `localStorage.theme` and toggles `data-theme` + `dark` class on `<html>`.

### 2.12 `src/app/todo/page.tsx`
- Empty state shown when API returns `{ todos: [] }`.
- `Section` only renders when its `items.length > 0`.
- Optimistic toggle reverts on fetch failure.

### 2.13 Snapshot drift guard
- Render Dashboard, Projects, Todo, Profile, Settings in `en` and `es`; snapshot the visible text. Any unintended fallback to English fails.

---

## 3. API Route Integration Tests

> Each test seeds a known user via a per-test transaction (or `beforeEach` truncate) and uses next-auth's `encode` to mint a cookie.

### 3.1 `POST /api/projects`
- 401 without session.
- 400 when `name` missing or > 80 chars.
- 201 creates row, returns `{ id, path }`; the `path` directory exists on disk; a `UsageLog` row is written with `action: "CREATE_PROJECT"`.

### 3.2 `GET /api/projects`
- Returns `{ owned, shared }` arrays; the `shared` list only contains rows where `SharedProject.userId === session.user.id`.

### 3.3 `DELETE /api/projects`
- 404 when project belongs to another user.
- 200 deletes the row + linked instances; usage log written.

### 3.4 `POST /api/vscode/open`
- 401 without session.
- 404 for unknown projectId.
- 403 when project is neither owned nor shared with the session user.
- 200: spawns code-server (mock `vscodeManager`), upserts `Instance` row with the chosen port, returns `{ url: "/instance/<id>/", port }`.
- Re-call before instance shuts down reuses the same port (idempotent).

### 3.5 `GET /api/me`, `PATCH /api/me`
- 401 without session.
- PATCH validates: name length 1–80; language ∈ supported locales.
- Returns updated user.

### 3.6 `PATCH /api/me/password`
- 400 missing fields.
- 403 incorrect current password (must NOT update DB or write log).
- 200 success: writes a `PASSWORD_CHANGED` `UsageLog` entry; the new hash verifies bcrypt.

### 3.7 `GET/POST/PATCH/DELETE /api/todos`
- 401 without session.
- POST: 400 empty title; 400 title > 280; 201 happy path.
- PATCH: enforces `done <-> status` coupling (`done=true` ⇒ `status='completed'`).
- DELETE: 404 when id belongs to another user; 200 happy path.

### 3.8 `POST /api/admin/users`
- 403 for non-admin sessions.
- 201 creates user with bcrypt-hashed password.
- 400 when email already exists (Prisma unique conflict surfaces as 400, not 500).

### 3.9 `POST /api/admin/invitations`
- 403 for non-admin.
- 400 for invalid email / invalid role (only `developer/qa/deployer/admin/user` accepted).
- 201 creates `Invitation` row with 7-day expiry.
- When `SMTP_HOST` set, calls `sendInvitationEmail` (mock SMTP transport, assert it was called with correct args).
- When `SMTP_HOST` unset, returns `{ inviteLink }` and does NOT attempt to send.

### 3.10 `GET /api/preview/invitation`
- 403 for non-admin.
- `?format=html` returns text/html with valid `<!DOCTYPE html>`.
- `?format=text` returns text/plain.
- `?format=json` returns `{ subject, html, text }`.

### 3.11 `GET /api/auth/session`
- Returns `{ user: { id, role, language, ... } }` when JWT valid.
- Returns `{}` when no cookie or expired.

### 3.12 Negative — CSRF / method safety
- `GET /api/vscode/open` (browser navigation) also redirects to `/instance/<id>/`; verify no state mutation beyond intended (instance start + log).
- `DELETE` without JSON body returns 400, not 500.

---

## 4. End-to-End (Playwright)

### 4.1 Auth flows
- **Happy login**: visit `/login`, fill admin credentials, expect URL becomes `/dashboard` and Sidebar shows `Activity`/`Users` (admin-only).
- **Invalid credentials**: error message, URL stays at `/login`.
- **Sign out** from UserMenu → URL `/login`, cookie cleared.
- **Authenticated route guard**: hit `/dashboard` without cookies → redirect to `/login`.
- **Admin-only guard**: log in as `coder@vscode-lab.com` (role `user`), visit `/users` → redirect to `/dashboard`.

### 4.2 Projects CRUD
- Open `/projects` → click `Nuevo Proyecto` → modal opens.
- Submit empty name → button stays disabled.
- Submit valid name → modal closes, new card appears in grid.
- Filter input narrows the grid case-insensitively.
- Click trash icon on a card → confirm dialog → confirm → card disappears, refresh shows it's gone.
- Click `Abrir en VSCode` → new tab opens at `/instance/<id>/`; the editor's title bar shows the project folder.

### 4.3 Todo CRUD
- `/todo` → empty state visible for a fresh user.
- Add task with title only → appears in `In Progress`.
- Toggle done checkbox → moves to `Completed`.
- Edit via API or refresh → state persists.
- Delete (hover trash) → row removed; refresh confirms.
- Filter chip `Completed` shows only completed items.

### 4.4 Profile + Settings
- Change language to `pt` → page reloads → Sidebar labels become Portuguese.
- Edit name → save → header avatar text updates.
- `/settings` → change password with wrong current → toast `incorrectPassword`.
- Change password with valid input → toast `passwordChanged`; sign out + sign in with new password succeeds.
- Theme picker → click `Dark` → `html.dataset.theme === 'dark'`, refresh keeps it.

### 4.5 Users / Invitations (admin)
- `/users` → click `Invite by Email` → modal opens.
- Submit invalid email → server returns 400, modal shows error.
- Submit valid email (SMTP unset) → modal shows the inviteLink string.
- Open inviteLink in a fresh incognito context → `/register?token=...` form → submit name+password → redirected to `/dashboard` logged in.
- Reuse the same token → 400 "already used".
- `Invite User` modal: change role select to `Admin` → submit → row appears with `Admin` chip and only `developer/qa/deployer/admin` are visible in any role dropdown (no `User` option).

### 4.6 i18n smoke
- For each locale `en/es/pt/fr/de`: switch in `/profile`, then verify the Dashboard `<h1>` matches the locale's `dashboard.title` value.

### 4.7 VS Code proxy (`/instance/<projectId>/`)
- Without session → 401 body `Unauthorized: Please login first`.
- With session but project owned by another user → 403.
- Happy path: `POST /api/vscode/open` first, then GET `/instance/<id>/` → returns 200, page title contains `code-server`, the URL bar shows no `?folder=...` (regression for the absolute-path leak).
- WebSocket: open the editor, observe a `wss://` (or `ws://` in dev) request to `/instance/<id>/...` that completes 101; closing the page does not crash the proxy.
- Restart `server.ts`, re-visit `/instance/<id>/` without first calling POST: server resolves the port from the `Instance` DB row (regression for the dual-singleton bug).

### 4.8 Email template
- Visit `/api/preview/invitation?format=html` → renders correctly in headed browser, no CSP block, button is clickable.

### 4.9 Mobile breakpoints
- 375 × 812 viewport on `/dashboard`, `/projects`, `/users` — no horizontal scroll, sidebar collapses if implemented (currently fixed-width; add a TODO to test once a mobile layout exists).

---

## 5. Non-functional checks

### 5.1 Security (manual + scripted)
- `git ls-files | grep "\.env$"` returns empty (regression for the `.env` leak).
- `grep -r "antigravity" .` returns no hits (rotated secret check).
- `npm audit --omit=dev --audit-level=high` exits 0.
- Every API route either calls `getServerSession` or is in an allowlist (`/api/auth/*`, `/api/preview/invitation` is admin-gated).

### 5.2 Performance smoke
- `curl -w '%{time_total}'` on `/dashboard`, `/projects`, `/users` warm cache: each < 500 ms locally.
- Bundle size — `next build` output `< 300 KB` first-load JS per page (track per page).

### 5.3 Accessibility (Playwright + `@axe-core/playwright`)
- `/login`, `/dashboard`, `/projects`, `/todo`, `/profile`, `/settings`, `/users` — zero `serious` or `critical` violations.
- All buttons have either visible text, `aria-label`, or `title`.

### 5.4 i18n parity
- Programmatic: every `t.xxx.yyy` referenced in `src/app/**/*.tsx` exists in every dictionary (use a small AST script).

---

## 6. Suggested test repository layout

```
gatekeeper/
  __tests__/
    unit/
      dictionaries.test.ts
      permissions.test.ts
      validation.test.ts
      vscode-manager.test.ts
      invitation-email.test.ts
      Sidebar.test.tsx
      UserMenu.test.tsx
      profile-page.test.tsx
      settings-page.test.tsx
      todo-page.test.tsx
    api/
      projects.test.ts
      vscode-open.test.ts
      me.test.ts
      me-password.test.ts
      todos.test.ts
      admin-users.test.ts
      admin-invitations.test.ts
      preview-invitation.test.ts
    e2e/
      auth.spec.ts
      projects.spec.ts
      todo.spec.ts
      profile-settings.spec.ts
      users-invitations.spec.ts
      i18n.spec.ts
      vscode-proxy.spec.ts
      accessibility.spec.ts
    fixtures/
      seed-test.ts       # creates admin + 1 dev + 1 qa + 1 deployer
      session.ts         # helpers to mint next-auth JWT cookies
      smtp-mock.ts       # nodemailer transport stub that records sends
```

### CI matrix
| Stage | Command | Gates |
|---|---|---|
| typecheck | `npx tsc --noEmit` | exit 0 |
| unit | `jest __tests__/unit` | 100 % pass, ≥ 80 % line coverage on `src/lib/*` |
| api | `jest __tests__/api` | 100 % pass |
| e2e (chromium) | `playwright test --project=chromium` | 100 % pass |
| e2e (webkit, firefox) | `playwright test --project=webkit --project=firefox` | non-blocking; visible in report |
| a11y | `playwright test e2e/accessibility.spec.ts` | 0 serious/critical |
| security | `npm audit --omit=dev` + secret scan | exit 0 |

---

## 7. Known gaps / TODOs uncovered while exploring

| Where | Issue | Priority |
|---|---|---|
| `/ai-chat` | Still English-only (no `t.aiChat.*` keys) | Medium |
| `/users` header | "Team Management" / "All Members" / "Pending Invites" not translated | Medium |
| `/users` "Pending Invites" tab | Body says "No pending invitations." even when there are rows in `Invitation` table; tab fetches but renders empty | High (functional bug) |
| Sidebar footer `Help` | Currently points to `/profile`, no dedicated help page | Low |
| Mobile layout | Sidebar fixed 260 px; viewports < 768 px get cut off | Medium |
| `Send` button on `/ai-chat` | `disabled` even with text (verify) | Triage |
| `/instance/*` | Closing the tab leaves the code-server process running; cleanup only on TTL (60 min) | Low |
| `register` token | No 400-on-reuse handler verified end-to-end | High |
| `npm audit` | 3 moderate, 3 low vulns in deps | Medium |
| `.env` history | Old plaintext secret still in `bae534f` commit; `git filter-repo` not yet executed | High (security) |

---

**End of plan.** Suggest starting with §2.1–§2.7 (pure unit, no DB) to wire up Jest, then §3.1–§3.4 (project + open routes — the most user-facing API surface), then §4.1–§4.2 e2e (auth + projects). That sequence catches the highest-blast-radius regressions first.
