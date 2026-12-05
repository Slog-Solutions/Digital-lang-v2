# Digital Language Lab — offline lab build

A Client Training and Learning Management Platform: an on-premise language lab in which one instructor has
live audio, screen and control authority over up to 40 Windows student stations, plus CEFR-aligned English (and
German) courseware and an assessment engine. It is designed to run on the lab's local network; see
[Offline availability](#offline-availability) for what needs internet access.

- **Server:** NestJS API + PostgreSQL (Prisma) + Redis + self-hosted LiveKit, all in Docker on one lab PC.
- **Web:** React 19 + Vite. The teacher/admin dashboard and the student console are the same bundle.
- **Stations:** an Electron client that shows the web bundle and adds input lock, remote control and auto-update.

## Offline availability

| Works on the lab LAN without internet | Depends on configuration | Needs internet or is not included |
|---|---|---|
| Class control (seats, locks, remote control), assessments and tests, lessons stored in the database, gradebook and reports | **Audio and screen sharing** use the self-hosted LiveKit service in the Docker stack. They work only when it is running and configured: `HOST_IP`, the LiveKit secrets and the published media ports 7881/tcp and 7882–7892/udp | **Some lesson pictures and media** in the lesson database point at internet hosts (`images.openai.com`, `commondatastorage.googleapis.com`) and do not load offline. **Loecsen and LingoHut**, linked from the student console, are **not included** in the current web image or desktop installer |

Live class translation is removed from the offline build (see [OFFLINE-DEPLOY.md](OFFLINE-DEPLOY.md)). The
platform as a whole, and all of its lesson content, should therefore not be described as working without
internet. Details: [known inconsistencies](docs/architecture/REPOSITORY_STRUCTURE.md#known-inconsistencies-documented-not-yet-fixed).

## Where things are

| You want to work on… | Look in | More detail |
|---|---|---|
| Web UI (teacher, admin, student screens) | `apps/web/src/` (`features/<area>/`, `components/ui/`, `lib/`) | [Repository structure](docs/architecture/REPOSITORY_STRUCTURE.md#appsweb) |
| API, database, lesson-content import | `apps/server/` (`src/modules/<feature>/`, `prisma/`) | [Learning content](docs/learning-content.md) |
| Student station app (Electron) | `apps/desktop/` | `apps/desktop/electron-builder.yml` |
| Shared types, schemas, socket events | `packages/shared/` | |
| Windows input-lock / remote-control | `packages/native-bridge/`, `services/lab-agent-svc/` | [native-bridge](packages/native-bridge/README.md), [lab-agent-svc](services/lab-agent-svc/README.md) |
| Docker stack for the lab server | `docker-compose.yml`, `apps/*/Dockerfile` | [OFFLINE-DEPLOY.md](OFFLINE-DEPLOY.md) |
| Dev-only infrastructure, LiveKit, TLS, backup | `infra/` | [infra/README.md](infra/README.md) |
| Install / update scripts | `deploy/` | [OFFLINE-DEPLOY.md](OFFLINE-DEPLOY.md) |
| Content generator scripts | `scripts/` | [Repository structure → scripts](docs/architecture/REPOSITORY_STRUCTURE.md#scripts) |
| All documentation | `docs/` | [docs/README.md](docs/README.md) |

The full folder-by-folder guide, including which paths must never be moved, is
[docs/architecture/REPOSITORY_STRUCTURE.md](docs/architecture/REPOSITORY_STRUCTURE.md).

## Requirements

- Node.js **24.14 or newer**, npm 11 (the repo pins `npm@11.11.0`)
- Docker Desktop (for PostgreSQL/Redis/LiveKit, or the whole stack)
- Windows for the desktop client and the deployment scripts

## Development quick start

```powershell
npm install                                   # once
```

**A — Web UI against the full Docker stack** (how the main development PC is set up)

```powershell
copy .env.docker.example .env
# In .env: replace every placeholder secret (POSTGRES_PASSWORD, JWT_SECRET, LIVEKIT_API_SECRET)
# and change HTTP_PORT from 80 to 8080, so that the Vite dev proxy below reaches nginx.
docker compose up -d --build                  # nginx + API + Postgres + Redis + LiveKit
npm run dev --workspace=apps/web              # Vite on http://localhost:5173
```

The Vite dev server proxies `/api` and `/socket.io` to `http://127.0.0.1:8080` (`apps/web/vite.config.ts`),
which is the Docker stack's nginx when `HTTP_PORT=8080`.

**B — API running natively** (edit the API with hot reload)

```powershell
docker compose -f infra/docker-compose.yml up -d     # Postgres, Redis, LiveKit only
copy apps\server\.env.example apps\server\.env        # edit JWT_SECRET at least
npm run prisma:migrate
npm run prisma:seed                                   # demo accounts (see the console output)
npm run dev:web                                       # API (nest --watch) + Vite
```

The native API listens on `PORT` from `apps/server/.env` (3000 in the example). Point the Vite proxy target
at it, because the committed proxy target is 8080 (option A).

**Lesson content** lives in PostgreSQL, not in the web bundle. A new database has no lessons until you run
the import; see [docs/learning-content.md](docs/learning-content.md).

**Desktop client** in development: `npm run dev --workspace=apps/desktop`. Unpackaged, it connects to
`LAB_SERVER_URL`, or to `http://localhost:3010` if that is not set (`apps/desktop/src/main/runtime-config.ts`).
For the Docker stack of option A, set it first:

```powershell
$env:LAB_SERVER_URL = 'http://localhost:8080'
npm run dev --workspace=apps/desktop
```

Do not launch an installed/packaged LabPortal build for testing: a packaged build registers itself for
Windows auto-start (`app.setLoginItemSettings`).

## Everyday commands (run from the repository root)

| Command | What it does |
|---|---|
| `npm run build` | Build every workspace (Turborepo) |
| `npm run typecheck` / `npm run lint` / `npm run test` | Checks across all workspaces (CI runs build, typecheck, lint and test) |
| `npm run dev:web` | API + web dev servers |
| `npm run dev` | **All** dev scripts, including the Electron client |
| `npm run dev:livekit` | Native LiveKit from `infra/livekit/` (no Docker) |
| `npm run dev:all` | LiveKit + API + web together |
| `npm run prisma:generate` / `prisma:migrate` / `prisma:seed` | Database tooling for `apps/server` |
| `npm run sim` | Headless multi-station load test (`tools/sim`) |

The four content generators in `scripts/` (`build-syllabus-data.js`, `build-reading-listening-data.js`,
`save-clean-stories.js`, `update-clean-sentences.js`) **overwrite source files**. Do not run them in the working
tree; see [Repository structure → scripts](docs/architecture/REPOSITORY_STRUCTURE.md#scripts).

## Deploying to the lab

Follow **[OFFLINE-DEPLOY.md](OFFLINE-DEPLOY.md)**. In short:

- `deploy\Set-ServerStaticIP.ps1` gives the server PC its fixed address, `192.168.1.100`.
- `deploy\Install-Server.ps1` installs or updates the server stack and pins `HOST_IP` to that address.
- `deploy\Build-Installer.ps1` builds the station installer into `apps\desktop\release-offline\`. That folder
  is cleared on every run, so copy any installer you still need first.

## Files that are never committed

These stay on the machine and are listed in `.gitignore`:

- Secrets: `.env` and `apps/server/.env`.
- Trainee data and recordings: `apps/server/LabData/`.
- Lesson media: `apps/web/public/assets/`.
- Content sources and bundles: `apps/web/src/features/student/content-source/` and
  `apps/server/prisma/learning-content/bundle/`.
- Third-party offline sites: `loecsen/`, `LingoHut/`. These are not included in the web image or the installer.
- Local notes and archives: `.local/`.

Never put database dumps or backups inside this folder.

## Project status and requirements

- Requirement → feature mapping: [docs/compliance-matrix.md](docs/compliance-matrix.md)
- Full architecture and operations: [docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md)
- Earlier README with the phase-by-phase build history:
  [docs/archive/README-2026-11-17.md](docs/archive/README-2026-11-17.md)
