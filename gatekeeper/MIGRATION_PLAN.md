# Plan de migración: aislamiento real por usuario con Coder OSS

> **STATUS: ✅ COMPLETE** as of 2026-05-12. All 5 phases landed on branch
> `feat/coder-isolation`. See operational guide in [RUNBOOK.md](./RUNBOOK.md).


**Objetivo**: reemplazar el manejo manual de procesos `code-server` por un backend que aísle cada workspace en un container Docker, **sin tener que mantener Dockers a mano**.
**Estrategia elegida**: mantener tu UI `gatekeeper` (Next.js + Soft Professional + i18n + Todo + marca) y delegar **solo** el lifecycle de workspaces a [Coder OSS](https://github.com/coder/coder).
**Resultado esperado**: el botón "Open in VSCode" sigue funcionando igual de cara al usuario, pero por debajo cada editor corre en un container aislado con quotas de CPU/RAM y sin acceso al filesystem del host.

---

## Resumen ejecutivo

| Métrica | Antes | Después |
|---|---|---|
| Aislamiento entre usuarios | ninguno (todos = OS user `jorgesaymar`) | container Docker dedicado por workspace |
| Filesystem visible desde terminal del editor | todo el Mac | solo `/home/coder/project` |
| Quotas (RAM/CPU) | ninguna | 1 GB / 2 CPU por instancia (config) |
| Código a mantener en `vscode-manager.ts` | ~150 LOC + port reaping + health checks | ~40 LOC (wrapper de API REST) |
| Container lifecycle | a mano (`spawn`, `kill`, `findFreePort`) | Coder lo maneja |
| Auth & sesiones | NextAuth (queda intacto) | NextAuth + Coder API token de servicio |
| Tiempo estimado total | — | 6-10 h en 5 fases |
| Riesgo de regresión | — | medio (mitigado con feature flag) |

---

## Principios

1. **Migración por fases con feature flag**. `CODE_SERVER_MODE=local|coder` en `.env`. Default `local` durante la migración → switcheo cuando todo verde.
2. **No tocamos el contrato del UI**. `POST /api/vscode/open` sigue devolviendo `{ url: "/instance/<id>/" }`. El cambio es interno.
3. **Postgres del gatekeeper sigue siendo la fuente de verdad para Usuario/Proyecto/Todo/UsageLog**. Coder mantiene su propia DB para Workspace/Template — son ortogonales.
4. **Reversible en cada paso**. Si una fase falla, `git revert` + cambiar el flag de vuelta.
5. **Smoke tests automatizados antes de mergear cada fase**. Jest verde + Playwright verde es la barra.

---

## FASE 0 — Preparación (30 min) ✅ DONE — commit 4654b40f

### Tareas

- [ ] Verificar Docker Desktop activo (ya lo está: 8.7 GB RAM asignada).
- [ ] Backup de la DB del gatekeeper:
      ```bash
      PGPASSWORD=agency_password pg_dump -h localhost -p 5444 -U agency_user vscode_lab \
        > backups/vscode_lab_$(date +%Y%m%d-%H%M).sql
      ```
- [ ] Crear branch dedicado: `git checkout -b feat/coder-isolation`.
- [ ] Asegurar que Jest + Playwright están verde antes de empezar (`npm run test:unit && npx playwright test --project=chromium`). Esa es la baseline.
- [ ] Crear `coder` directorio en el repo raíz para artefactos de Coder (template Terraform + config).

### Definition of Done
- DB respaldada, branch creado, baseline verde, Docker funcionando.

---

## FASE 1 — Levantar Coder OSS local (1-2 h) ✅ DONE — commit 155f64c0

### Tareas

- [ ] Instalar binario:
      ```bash
      brew install coder/coder/coder
      coder --version
      ```
- [ ] Arrancar control plane en puerto 7080 (para no chocar con el gatekeeper en 3000):
      ```bash
      coder server --address 127.0.0.1:7080 \
                   --access-url http://127.0.0.1:7080 \
                   --postgres-url "postgresql://agency_user:agency_password@localhost:5444/coder?schema=public" \
                   > /tmp/coder.log 2>&1 &
      ```
- [ ] Crear DB `coder` separada en el Postgres existente (mismo cluster, otra DB — para no mezclar con `vscode_lab`).
- [ ] Crear admin de Coder via `coder login http://127.0.0.1:7080` + setup wizard.
- [ ] Importar el **template oficial de Docker** de Coder:
      ```bash
      coder templates init --id docker
      cd docker && coder templates push docker-local
      ```
      El template ya configura: container con `code-server`, bind-mount del workspace, quotas, persistencia.
- [ ] Crear API token de servicio para que el gatekeeper hable con Coder (no usuario humano):
      ```bash
      coder tokens create --name gatekeeper-service --lifetime 8760h
      ```
      Guardar el token en `gatekeeper/.env`:
      ```env
      CODER_URL=http://127.0.0.1:7080
      CODER_SESSION_TOKEN=<token>
      ```
- [ ] Verificar via API:
      ```bash
      curl -H "Coder-Session-Token: $CODER_SESSION_TOKEN" \
           http://127.0.0.1:7080/api/v2/users/me
      ```

### Definition of Done
- `coder server` corre en background.
- Tengo un template `docker-local` registrado.
- API token funciona desde curl.
- Coder reserva ~150 MB RAM idle.

### Decisión bloqueadora
Si el template oficial no soporta el modo "workspace bind-mount desde el host" que necesitamos (ej. quiere clonar de Git en lugar de montar carpeta local), ajustamos el `.tf` del template. Coder usa Terraform, es ~80 líneas legibles.

---

## FASE 2 — Cliente TypeScript de Coder en el gatekeeper (1-2 h) ✅ DONE — commit 5e77a949

### Tareas

- [ ] Crear `src/lib/coder/client.ts` — wrapper fino sobre `fetch` con el `Coder-Session-Token` header. Endpoints que necesitamos:
      - `POST /api/v2/users/{userid}/workspaces` — crear workspace
      - `POST /api/v2/workspaces/{id}/builds` — start/stop
      - `GET /api/v2/workspaces/{id}` — status + URL del code-server
      - `GET /api/v2/users/{userid}/workspace/{name}` — buscar por nombre
- [ ] Mapeo `gatekeeper.User ↔ coder.User`: cuando un usuario gatekeeper se loguea por primera vez, llamar `POST /api/v2/users` en Coder con su email y guardar el `coderUserId` en una nueva columna `User.coderUserId String?`.
- [ ] Mapeo `gatekeeper.Project ↔ coder.Workspace`: cada proyecto del gatekeeper corresponde a un workspace en Coder. Guardar `coderWorkspaceId String?` en `Project`.
- [ ] Tests unitarios del cliente con `nock` mockeando la API de Coder.

### Definition of Done
- `src/lib/coder/client.ts` con tipos y 4 funciones (`getOrCreateUser`, `getOrCreateWorkspace`, `startWorkspace`, `stopWorkspace`).
- Jest verde (cliente al 90 % de cobertura mockeado).
- Schema Prisma actualizado con 2 columnas nuevas, migración aplicada.

---

## FASE 3 — Wrapper en vscode-manager (2-3 h) ✅ DONE — commit ed70f25b

### Tareas

- [ ] Refactor de `src/lib/vscode-manager.ts` para introducir el flag:
      ```ts
      const mode = process.env.CODE_SERVER_MODE || 'local';
      ```
- [ ] Modo `local` queda exactamente como está hoy (sin cambios visibles).
- [ ] Modo `coder`:
      - `startInstance(projectId, projectPath)` →
        1. `client.getOrCreateUser(session.user.email)` → `coderUserId`
        2. `client.getOrCreateWorkspace(coderUserId, projectId, projectPath)` → `workspaceId`
        3. `client.startWorkspace(workspaceId)` (idempotente — si ya está running, no-op)
        4. Resolver la URL del `code-server` agente: `${CODER_URL}/@<user>/<workspace>/apps/code-server/`
        5. Devolver `port` o `url` para que `server.ts` proxee allí.
- [ ] Actualizar `server.ts` para que cuando `mode === 'coder'`, el proxy apunte a la URL devuelta por Coder en lugar de `127.0.0.1:<port>`. La validación de sesión del gatekeeper sigue ocurriendo primero (defense in depth).
- [ ] Actualizar `DELETE /api/projects` para que cuando se borre un proyecto en modo Coder, llame `client.deleteWorkspace(coderWorkspaceId)`. El cleanup de filesystem ya no aplica — Docker se encarga.

### Definition of Done
- Con `CODE_SERVER_MODE=local`, todos los Playwright tests siguen verde (regresión zero).
- Con `CODE_SERVER_MODE=coder`, abrir "Open in VSCode" levanta un container Docker, el terminal del editor muestra solo `/home/coder/project`, y `cd /Users/...` retorna `No such file`.
- Borrar un proyecto en modo Coder destruye el container.

---

## FASE 4 — Validación de aislamiento + tests e2e (1-2 h) ✅ DONE — commit d331b828

### Tareas

- [ ] Nuevo spec `tests/e2e/10-isolation.spec.ts` con casos:
      - Usuario A no puede leer workspace de usuario B (request directo HTTP a `/instance/<projectB>/` con sesión de A → 403)
      - Desde terminal del editor (vía Playwright + `xterm` API), ejecutar `ls /Users` y verificar que devuelve "No such file" (porque dentro del container)
      - Quota de RAM se respeta: cargar un script Node que aloca 2 GB, observar OOM kill por Docker
- [ ] Test de carga: levantar 4 workspaces simultáneos, verificar que el host no se ahoga
- [ ] Documentar en `TEST_PLAN.md` los nuevos casos
- [ ] Confirmar que `npm run test:unit && npx playwright test --project=chromium` siguen verde

### Definition of Done
- 3+ tests nuevos verdes asertando el aislamiento.
- Test plan actualizado.
- Documentación de cómo encender Coder en `README.md` / `MIGRATION_PLAN.md`.

---

## FASE 5 — Switch + cleanup (1 h) ✅ DONE — this commit

### Tareas

- [ ] Cambiar default a `CODE_SERVER_MODE=coder` en `.env.example`.
- [ ] Eliminar código dead path solo si las pruebas en modo Coder llevan ≥ 7 días sin issues:
      - Remover `findFreePort`, `portAlive`, port-reaping cron, `vscodeManager` singleton de procesos locales.
      - Mantener `code-server` brew solo como fallback dev (modo `local`).
- [ ] Documentar el operational runbook:
      - Cómo arrancar `coder server` al boot (launchd plist en `~/Library/LaunchAgents/`).
      - Cómo respaldar la DB de Coder.
      - Cómo upgrade del binario `coder`.
- [ ] Cerrar el branch + PR con resumen.

### Definition of Done
- Producción / staging corren en modo Coder por defecto.
- Modo `local` queda como dev-only.
- README actualizado.

---

## Plan B — Si Coder no encaja

Si al terminar FASE 1 detectamos que el template Docker oficial no se adapta a workspaces locales con bind-mount (caso raro pero posible), las alternativas en orden de preferencia:

1. **[Daytona](https://github.com/daytonaio/daytona)** — single binary Go, más liviano que Coder, multi-IDE. API REST similar. Migración FASE 2-3 se traduce 1:1.
2. **Custom Docker spawn** — el approach que descarté en la conversación anterior. Mantenible si dejamos un solo `Dockerfile` base (la imagen oficial `codercom/code-server`) y solo se actualiza la imagen. Es la solución del pobre pero funcional.
3. **`sandbox-exec` perfil SBPL** — sin Docker, hardening parcial. Solo si las otras opciones explotan en producción.

---

## Riesgos y mitigaciones

| Riesgo | Probabilidad | Mitigación |
|---|---|---|
| Coder no soporta bien Apple Silicon (arm64) | Baja — tiene builds nativas | Si truena, usar Colima (que ya tenés) para emular linux/amd64 |
| 8.7 GB de Docker no alcanza para N workspaces simultáneos | Media si N > 6 | Quotas por container (1 GB) + cap de workspaces concurrentes por usuario en el gatekeeper |
| Coder DB y gatekeeper DB se desincronizan (usuario existe en una, no en otra) | Media | `getOrCreateUser` idempotente. Job de reconciliación nocturno opcional. |
| Latencia adicional del proxy chain (browser → gatekeeper → coder → container) | Baja | Coder ya optimizó esto. Diferencia esperada <50ms. |
| El template oficial requiere config interactiva | Baja | El template `docker` de Coder es bien conocido, hay guías. |
| Costo de mantenimiento del template Terraform | Baja | El template oficial recibe updates de Coder Inc., no nuestro. |

---

## Métricas de éxito

Después de FASE 5, debe ser cierto que:

- [ ] `ssh` o `docker exec` desde el terminal del editor del usuario A **no** puede leer `~vscode-labs/admin/verification-test` siendo otro usuario.
- [ ] El startup de "Open in VSCode" tarda **≤ 8 s** en cold (primer container) y **≤ 2 s** en warm (reuso).
- [ ] El consumo de RAM del host con 4 workspaces idle es **≤ 4 GB**.
- [ ] El código en `src/lib/vscode-manager.ts` baja de **180 LOC actuales** a **≤ 80 LOC**.
- [ ] Cero tests en regresión.
- [ ] La UI del gatekeeper queda visualmente **idéntica** — ningún flujo de usuario cambió.

---

## Próxima acción concreta

Cuando me digas **"arrancá FASE 0"**, hago:

1. `git checkout -b feat/coder-isolation`
2. Backup de la DB del gatekeeper
3. Verifico Jest + Playwright baseline verde
4. Confirmo Docker + creo el dir `coder/` en raíz
5. Reporto resultado y espero tu OK para FASE 1

Cada fase es un commit. Mergeamos a `main` solo cuando FASE 5 esté verde, o antes con `CODE_SERVER_MODE=local` como default si querés dejarlo flagueado.
