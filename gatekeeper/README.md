# VSCode Lab — gatekeeper

Next.js (App Router) front-end + auth + project management for **VSCode Lab**.

Brings together:
- 🔐 NextAuth (JWT sessions, role-based access)
- 🗂️ Projects + workspace lifecycle
- ✅ Per-user Todo list
- 💬 AI Chat (Ollama gateway)
- 📨 Email invitations + signed registration tokens
- 🌍 i18n (en / es / pt / fr / de)
- 🐳 Isolated workspaces via [Coder OSS](https://github.com/coder/coder) backend

## Quick start

```bash
# 1. Postgres must be running (port 5444 by default)
# 2. Configure secrets — copy the relevant section of root .env.example
cp ../.env.example .env && $EDITOR .env

# 3. Migrate + seed
npx prisma db push
npx prisma db seed

# 4. Dev server
npm run dev
```

Open <http://localhost:3000> → login with `admin@vscode-lab.com` / `$ADMIN_PASSWORD`.

## Architecture

See **[RUNBOOK.md](./RUNBOOK.md)** for the runtime topology, daily ops, backups,
upgrades, and common failure modes.

Migration history that brought the project to its current shape:
**[MIGRATION_PLAN.md](./MIGRATION_PLAN.md)**.

Full test plan covering every page, field, and button:
**[TEST_PLAN.md](./TEST_PLAN.md)**.

## Modes

The platform supports two `code-server` backends, switched by a single env var:

| `CODE_SERVER_MODE` | What it does | When to use |
|---|---|---|
| `local` (default for dev) | Spawn `code-server` on the host | Solo developer on their own Mac |
| `coder` (recommended for shared) | Mint a Docker workspace via Coder OSS | Anything with >1 user |

In `coder` mode every project gets its own container — terminal, filesystem,
and processes are isolated. See [RUNBOOK.md §4](./RUNBOOK.md#4-switching-modes).

## Testing

```bash
npm run test:unit                                # Jest (~1s, 68 tests)
npx playwright test --project=chromium           # Functional e2e (~1min, 48 tests)
CODER_LIVE_TESTS=1 npx playwright test \
  --project=chromium tests/e2e/10-isolation.spec.ts   # Container isolation proofs
npx playwright show-report                       # Interactive HTML report
```
