# VSCode Lab — Operational Runbook

Day-to-day operational guide for running the gatekeeper + Coder OSS stack
locally. Companion to `MIGRATION_PLAN.md` (which describes how the system
got here).

---

## 1. Stack at a glance

```
┌──────────────┐  HTTP   ┌──────────────┐  proxy   ┌──────────────────┐
│   Browser    │◀───────▶│  gatekeeper  │◀────────▶│   Coder server   │
│ (your Mac)   │ :3000   │  (Next.js)   │ :7080    │  (workspaces)    │
└──────────────┘         └──────┬───────┘          └─────────┬────────┘
                                │ Prisma                     │ Terraform
                                ▼                            ▼
                         Postgres `vscode_lab`     Postgres `coder`     Docker
                         (users, projects,         (workspaces,       (per-workspace
                          todos, usage logs)       templates, builds)  containers)
```

Single Postgres cluster (port 5444), two databases.
Two long-running processes: `tsx server.ts` (gatekeeper) and `coder server` (Coder).
N short-lived processes: one Docker container per active workspace.

---

## 2. Cold start (every reboot)

```bash
cd /Users/jorgesaymar/Desktop/open-vscode-server

# 1. Postgres + Docker must already be running. Verify:
PGPASSWORD=agency_password psql -h localhost -p 5444 -U agency_user -d postgres -c '\l' > /dev/null && echo "PG OK"
docker info > /dev/null && echo "Docker OK"

# 2. Start Coder server (background)
source coder/env.sh
nohup ./coder/bin/coder server > /tmp/coder-server.log 2>&1 &

# 3. Start the gatekeeper (background)
cd gatekeeper
nohup npm run dev > /tmp/gk-dev.log 2>&1 &
cd ..

# 4. Wait for both to come up
for i in $(seq 1 15); do
  curl -fs http://127.0.0.1:7080/api/v2/buildinfo > /dev/null \
    && curl -fs http://127.0.0.1:3000/ > /dev/null \
    && echo "stack up after ${i}s" && break
  sleep 1
done
```

---

## 3. Auto-start on login (optional, recommended)

Create a launchd plist for the Coder server so it survives reboots:

```bash
cat > ~/Library/LaunchAgents/com.vscodelab.coder.plist <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>            <string>com.vscodelab.coder</string>
  <key>WorkingDirectory</key> <string>/Users/jorgesaymar/Desktop/open-vscode-server</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>CODER_PG_CONNECTION_URL</key>
    <string>postgresql://agency_user:agency_password@localhost:5444/coder?sslmode=disable</string>
    <key>CODER_HTTP_ADDRESS</key>         <string>127.0.0.1:7080</string>
    <key>CODER_ACCESS_URL</key>           <string>http://127.0.0.1:7080</string>
    <key>CODER_TELEMETRY</key>            <string>false</string>
    <key>CODER_MAX_ADMIN_TOKEN_LIFETIME</key> <string>8760h</string>
    <key>DOCKER_HOST</key>
    <string>unix:///Users/jorgesaymar/.docker/run/docker.sock</string>
  </dict>
  <key>ProgramArguments</key>
  <array>
    <string>/Users/jorgesaymar/Desktop/open-vscode-server/coder/bin/coder</string>
    <string>server</string>
  </array>
  <key>RunAtLoad</key>      <true/>
  <key>KeepAlive</key>      <true/>
  <key>StandardOutPath</key><string>/tmp/coder-server.log</string>
  <key>StandardErrorPath</key><string>/tmp/coder-server.log</string>
</dict>
</plist>
EOF

launchctl load ~/Library/LaunchAgents/com.vscodelab.coder.plist
```

To stop / reload:
```bash
launchctl unload ~/Library/LaunchAgents/com.vscodelab.coder.plist
launchctl load   ~/Library/LaunchAgents/com.vscodelab.coder.plist
```

---

## 4. Switching modes

The gatekeeper has a feature flag `CODE_SERVER_MODE` in `gatekeeper/.env`:

| Value | Behaviour |
|---|---|
| `local` | Spawn a `code-server` process on the host. No isolation. Fast for solo dev. |
| `coder` | Mint a workspace in Coder OSS → isolated Docker container per project. |

To flip:
```bash
# In gatekeeper/.env, set:
CODE_SERVER_MODE="coder"   # or "local"
# Then restart npm run dev
```

The gatekeeper detects the value on every request — no rebuild needed, just restart.

---

## 5. Backups

```bash
# Both databases live in the same cluster.
BACKUP_DIR="/Users/jorgesaymar/Desktop/open-vscode-server/gatekeeper/backups"
DATE=$(date +%Y%m%d-%H%M%S)
PGPASSWORD=agency_password pg_dump -h localhost -p 5444 -U agency_user vscode_lab > "$BACKUP_DIR/vscode_lab_$DATE.sql"
PGPASSWORD=agency_password pg_dump -h localhost -p 5444 -U agency_user coder      > "$BACKUP_DIR/coder_$DATE.sql"
```

Restore:
```bash
PGPASSWORD=agency_password psql -h localhost -p 5444 -U agency_user -d postgres \
  -c "DROP DATABASE IF EXISTS vscode_lab; CREATE DATABASE vscode_lab OWNER agency_user;"
PGPASSWORD=agency_password psql -h localhost -p 5444 -U agency_user vscode_lab \
  < $BACKUP_DIR/vscode_lab_<date>.sql
```

---

## 6. Upgrading Coder

```bash
cd /Users/jorgesaymar/Desktop/open-vscode-server/coder/bin

# Snapshot the current binary
mv coder coder.previous

# Download new release (replace VERSION)
VERSION=2.32.0
curl -fsSL -o coder.zip \
  "https://github.com/coder/coder/releases/download/v${VERSION}/coder_${VERSION}_darwin_arm64.zip"
unzip -o coder.zip && rm coder.zip

# Restart the server (launchd takes care of this if you set it up in §3)
launchctl unload ~/Library/LaunchAgents/com.vscodelab.coder.plist
launchctl load   ~/Library/LaunchAgents/com.vscodelab.coder.plist

# Verify
./coder --version
curl -fs http://127.0.0.1:7080/api/v2/buildinfo | python3 -m json.tool

# If something explodes, rollback:
mv coder coder.broken && mv coder.previous coder
```

After upgrade, also `coder templates push docker-local --directory ../templates/docker --yes`
to re-validate the template against the new server.

---

## 7. Workspace lifecycle (manual ops)

```bash
export PATH="$PWD/coder/bin:$PATH"

coder workspaces ls                       # list all (any user, any state)
coder show <workspace>                    # detailed status + agent + apps
coder start <workspace>                   # resume a stopped workspace
coder stop  <workspace>                   # graceful stop (keeps volume)
coder delete <workspace> --yes            # destroy container + volume

# orphan reaper — find DB Project rows whose coderWorkspaceId points to nothing:
psql -h localhost -p 5444 -U agency_user vscode_lab -c "
  UPDATE \"Project\" SET \"coderWorkspaceId\" = NULL
  WHERE \"coderWorkspaceId\" IS NOT NULL
    AND \"coderWorkspaceId\"::text NOT IN (
      SELECT id FROM ... -- (no FK between DBs; clean manually if needed)
    );
"
```

---

## 8. Common failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| `Open in VSCode` → 502 from proxy | Workspace was deleted in Coder but gatekeeper still has `coderWorkspaceId` cached on Project | DELETE that project from `/projects` and recreate, or null-out `Project.coderWorkspaceId` |
| Workspace stuck in `pending` >2min | Docker daemon down or out of disk | `docker info && df -h` |
| `dial unix /var/run/docker.sock: connect: no such file` in Coder logs | `DOCKER_HOST` not set | Re-source `coder/env.sh`, restart Coder |
| Login to gatekeeper says wrong password | Seed never ran for new DB | `cd gatekeeper && npx prisma db seed` |
| `coder server` panics on start | DB schema drift after Coder upgrade | Coder auto-migrates on boot; check `/tmp/coder-server.log` |
| Browser shows "Unauthorized" on /instance/* | Stale JWT (next-auth signed with old secret) | Sign out + sign in, or rotate `NEXTAUTH_SECRET` only when you can re-login everyone |

---

## 9. Testing

```bash
cd gatekeeper

# Unit / integration (~1s, no network)
npm run test:unit

# Functional (~1min, needs gatekeeper running + Docker)
npx playwright test --project=chromium

# Live isolation proofs (~60s, needs Coder + Docker)
CODER_LIVE_TESTS=1 npx playwright test --project=chromium tests/e2e/10-isolation.spec.ts

# Reporte HTML interactivo
npx playwright show-report
```

CI gate (suggested): the first two are blocking; the third runs nightly.

---

## 10. Secrets that exist on disk

| Path | Contents | Backup? |
|---|---|---|
| `gatekeeper/.env` | All gatekeeper secrets (NEXTAUTH_SECRET, ADMIN_PASSWORD, DB creds, CODER_SESSION_TOKEN, OLLAMA keys, STITCH keys) | No (rotate-able) |
| `coder/env.sh` | Coder runtime config (DB URL, DOCKER_HOST) | Yes |
| `coder/data/.gatekeeper-token` | Long-lived service token Coder issued to the gatekeeper | Yes (or regenerate in 1y) |
| `coder/data/.owner-password` | First-login password for the Coder owner account | Yes |

All four are gitignored. Lose them → regenerate via the FASE 1 commands.
