# Repository structure

This guide explains what each folder contains, where new code belongs and which paths other tools depend on.
It describes the repository as it is on 2026-12-03. If you move something, update this file.

The project is an **npm-workspaces + Turborepo monorepo**:
- Every folder under `apps/`, `packages/`, `services/` and `tools/` is an npm workspace named `@lab/<name>`.
- The workspaces are linked through `node_modules/@lab/*`.
- Turborepo builds them in dependency order: in `turbo.json`, each task depends on `^build`.

```text
.
├── apps/
│   ├── server/          @lab/server   NestJS API, Socket.IO, Prisma, lesson-content pipeline
│   ├── web/             @lab/web      React + Vite SPA (teacher/admin dashboard + student console)
│   └── desktop/         @lab/desktop  Electron student-station client
├── packages/
│   ├── shared/          @lab/shared   types, zod schemas, socket events, activity registry
│   ├── native-bridge/   @lab/native-bridge  Win32 input lock / remote control (nut-js, koffi)
│   └── ui/              @lab/ui       small component package; not used by any app today
├── services/
│   └── lab-agent-svc/   @lab/agent-svc  elevated Windows helper service on stations
├── tools/
│   ├── sim/             @lab/sim      headless N-station load-test harness
│   └── dictionary-build/ @lab/dictionary-build  builds the offline dictionary.db
├── infra/               dev Docker stack, LiveKit, Caddy/TLS, backup scripts, offline vendoring notes
├── deploy/              lab-server install, station-installer build, static-IP script
├── scripts/             dev launchers, four content generators and their input data in content-inputs/ (see "scripts" below)
├── docs/                documentation (index: docs/README.md)
├── .github/workflows/   CI: npm ci, then turbo build + typecheck + lint + test
├── docker-compose.yml   the full offline stack for the lab server
├── set-host-ip.ps1      changes the stack's LAN IP
├── README.md, OFFLINE-DEPLOY.md, THIRD-PARTY-NOTICES.md, DESIGN_SYSTEM.md
└── package.json, package-lock.json, turbo.json, tsconfig.base.json, eslint.config.mjs,
    .env.docker.example, .dockerignore, .gitignore, .gitattributes
```

Git-ignored folders at the root, local to each machine:
- `.env`
- `.local/`
- `.turbo/`
- `node_modules/`
- `loecsen/` and `LingoHut/`
- `models/` (a local model cache)

Internal audits and working plans are also git-ignored and stay on the development PC: `docs/audits/`,
`docs/REPOSITORY_RESTRUCTURE_PLAN.md` and the root `MIGRATION_AUDIT_REMEDIATION_PLAN.md`.

## apps/server

| Path | What it is |
|---|---|
| `src/main.ts` | Entry point. All HTTP routes are under `/api` (`setGlobalPrefix('api')`) |
| `src/app.module.ts` | Registers every feature module |
| `src/modules/<feature>/` | One Nest module per feature (27). Examples: `auth`, `users`, `batches`, `classroom`, `sessions`, `stations`, `control` (station control gateway), `media`, `media-assets`, `recordings`, `assessments`, `attempts`, `gradebook`, `reports`, `student-reports`, `english-course`, `learning-content`, `pronunciation`, `dictionary`, `timed-tests`, `round-table`, `translation`, `admin`, `audit` |
| `src/common/` | Guards (for example rate limiting) and shared helpers |
| `src/prisma/` | `PrismaService` |
| `prisma/schema.prisma` | Database schema. The client is generated into `generated/prisma` (git-ignored) by `prisma generate` |
| `prisma/migrations/` | Migration history. Never edit an applied migration; add a new one |
| `prisma/seed.ts`, `prisma/seed-cefr-content.ts` | Demo accounts and CEFR seed content |
| `prisma/learning-content/` | Lesson-content pipeline: `extract.ts` → bundle → `import.ts` → `verify.ts`. See [learning-content.md](../learning-content.md) |
| `content-packs/` | Built-in SCORM/HTML packs (included in the Docker image) |
| `Dockerfile`, `docker-entrypoint.sh` | Server image. On start the entrypoint runs `prisma migrate deploy`; it runs the demo seed only when `RUN_SEED=true` |
| `LabData/` *(git-ignored)* | Local dev data: media, recordings, dictionary, TTS cache |

**Lesson content lives in PostgreSQL**, in the `learning_*` tables:
- The `src/modules/english-course/catalog/` source files and the web `features/student/*Data.ts` files are
  **inputs to the extraction step**.
- The running app does not import them, but `prisma/learning-content/manifest.ts` loads them by file name. Do
  not delete them as "unused".

Tests: `src/**/*.spec.ts`, run with vitest (`npm run test --workspace=apps/server`).

## apps/web

| Path | What it is |
|---|---|
| `src/main.tsx`, `src/app/` | Entry point, layouts, routes, error boundary |
| `src/features/<area>/` | Screens by area: `admin`, `teacher`, `student`, `lab` (live class control), `course`, `courseware`, `activities`, `exercises`, `assignments`, `gradebook`, `reports`, `student-reports`, `media`, `recordings`, `dictionary`, `content`, `auth`, `translation` |
| `src/features/student/content/` | Gates and adapters that load lesson content from the API (`/learning/...`) |
| `src/components/ui/` | shadcn/ui primitives (the app's component library) |
| `src/components/brand/`, `layout/`, `charts/` | Logo, page shells, charts |
| `src/lib/` | API client, socket/LiveKit clients, query keys, helpers (`@/lib/utils` = `cn`) |
| `src/stores/` | zustand stores: `auth-store`, `dictionary-store`, `student-session-store` |
| `src/styles/index.css` | Tailwind v4 CSS-first theme. See `DESIGN_SYSTEM.md` at the repository root |
| `src/assets/` | Images and fonts imported by code (bundled by Vite) |
| `public/` | Files served as-is: `config.js` (replaced at runtime by nginx), `brand/favicon-64.png`, `images/` (referenced from lesson content by URL), `assets/` *(git-ignored lesson media)* |
| `docker/` | nginx config template and the runtime-config script for the web image |
| `vite.config.ts` | Path alias `@` → `src`; dev server on port 5173; dev proxy for `/api` and `/socket.io` |

Import alias: `@/…` → `apps/web/src/…`.

## apps/desktop

| Path | What it is |
|---|---|
| `src/main/index.ts` | Electron main process; loads the web bundle from `resources/web` |
| `src/main/runtime-config.ts` | Which server a station talks to. Packaged: `%APPDATA%\LabPortal\config.json`, then the bundled `server-config.json`. Dev: `LAB_SERVER_URL`, default `http://localhost:3010` |
| `src/main/control-client.ts`, `command-handler.ts`, `agent-client.ts` | Teacher commands, remote control, link to `lab-agent-svc` |
| `src/main/updater.ts` | LAN auto-update from the server's `/updates/win/` |
| `src/preload/` | Preload bridge exposed to the web bundle |
| `build/` | **Installer resources, not build output**: `installer.nsh`, `server-config.json` (baked server address), `set-server-ip.ps1` |
| `electron-builder.yml` | Packaging. Ships `../web/dist` as `resources/web` and `../../THIRD-PARTY-NOTICES.md`. Nothing else from the repository root (for example `loecsen/` or `LingoHut/`) is packaged |
| `dist/`, `release/`, `release-offline/` *(git-ignored)* | Build outputs. `deploy/Build-Installer.ps1` empties `release-offline/` on every run |

## packages, services, tools

| Path | What it is |
|---|---|
| `packages/shared/src/` | `types/`, `schemas/`, `events/` (socket contract), `activities/` (activity registry), `agent/`. Entry points: `@lab/shared`, `/events`, `/schemas`, `/activities`, `/agent`. Rebuild it after changing it (`npm run build --workspace=@lab/shared`) |
| `packages/native-bridge/` | Win32 hooks and input injection used by the desktop client. `prebuilds/win32-x64/` is reserved for an optional native addon. See its README |
| `packages/ui/` | Not used by any app today (web keeps its own `components/ui`) |
| `services/lab-agent-svc/` | Elevated station service (named pipe, closed verb set). See its README for what has been run on real machines |
| `tools/sim/` | `npm run sim`: simulated stations for load tests |
| `tools/dictionary-build/` | Builds `dictionary.db` on a connected machine; the server installs it from `apps/server/LabData/dictionary/` |

## infra, deploy

| Path | What it is |
|---|---|
| `docker-compose.yml` (root) | **Production/offline stack**: nginx + web, API, Postgres, Redis, LiveKit. Project name `lab-portal-offline` |
| `infra/docker-compose.yml` | **Dev-only** Postgres, Redis and LiveKit (project `lab-portal`). Do not run both stacks at once, because their ports overlap |
| `infra/livekit/` | `livekit.yaml` (dev config) and the vendored `bin/livekit-server.exe` used by `npm run dev:livekit` |
| `infra/caddy/`, `infra/backup/`, `infra/offline/` | TLS notes, native backup/restore scripts, air-gapped vendoring checklist |
| `deploy/Install-Server.ps1` | One-command lab-server install/update. Pins `HOST_IP` to the lab address |
| `deploy/Set-ServerStaticIP.ps1` | Gives the server PC its fixed address (192.168.1.100) |
| `deploy/Build-Installer.ps1` | Builds `LabPortal-Offline-Setup-<version>.exe` into `apps/desktop/release-offline/` |

**Audio and screen sharing** use the self-hosted LiveKit server in the Docker stack:
- Signalling goes through nginx at `/livekit/`.
- Media goes directly to the LiveKit container's published ports: 7881/tcp and 7882–7892/udp.
- LiveKit advertises `HOST_IP` to clients.

These features work offline only when that service is running and correctly configured (`HOST_IP`, the
published ports, `LIVEKIT_API_KEY`/`LIVEKIT_API_SECRET`).

## scripts

| Script | What it does | Reads (relative to the current folder) | Writes (overwrites the whole file) |
|---|---|---|---|
| `dev-all.mjs` | `npm run dev:all`: LiveKit + API + web | — | — |
| `livekit.mjs` | `npm run dev:livekit`: native LiveKit from `infra/livekit/` | — | — |
| `build-syllabus-data.js` | Regenerates the English syllabus data module | `roots.json` (UTF-16), `sentences_clean.json`, `stories_clean.json`, `tense_wise_quizzes_dump.json`, `tense_comprehension_dump.json` (all in `scripts/content-inputs/`). Its student-score input was removed on 2026-12-03, so `STUDENT_SCORE_RECORDS` is always generated empty | `apps/web/src/features/student/syllabus-data.ts` |
| `build-reading-listening-data.js` | Regenerates the reading/listening data module | `read_up_speed_up_dump.json`, `active_listening_lab_dump.json`. **Neither file is in the repository**, so the script cannot run as it is | `apps/web/src/features/student/reading-listening-data.ts` |
| `save-clean-stories.js` | Writes the cleaned story set (the data is inside the script) | — | `scripts/content-inputs/stories_clean.json` |
| `update-clean-sentences.js` | Writes the cleaned sentence set (the data is inside the script) | — | `scripts/content-inputs/sentences_clean.json` |

**The four content generators overwrite source files.** None of them is wired into an npm script. Before you
use them:
- They resolve every path from the **current folder**, so they only work when started from the repository root.
  Started there, they replace the files above completely.
- `syllabus-data.ts` and `reading-listening-data.ts` are lesson-content inputs of
  `prisma/learning-content/manifest.ts`. Overwriting them changes what the next content import puts into the
  database.
- The current `syllabus-data.ts` contains changes that the generator does not reproduce. Running
  `build-syllabus-data.js` would discard them.
- **Never run them against the working tree.** To try one, copy the script and `scripts/content-inputs/` into an empty
  temporary folder, keeping the same folder layout, and run it there.
- The unused dumps `paragraph_reading_dump.json`, `sentence_reading_dump.json` and `syllabus_nodes_dump.json` were
  moved from the repository root to the git-ignored `.local/archive/content-generation/` on 2026-12-04. No script
  reads them.

## docs

See [docs/README.md](../README.md) for the index. Folders:

- `architecture/`: how the code is organised (this file)
- `specs/`: feature specifications
- `decisions/`: decision records
- `audits/<date>-<topic>/`: internal audit reports with their evidence (git-ignored; kept on the development PC,
  not published)
- `archive/`: superseded documents kept for history (their links were adjusted to the new location; the text is
  unchanged)

`DESIGN_SYSTEM.md`, `OFFLINE-DEPLOY.md` and `THIRD-PARTY-NOTICES.md` are at the repository root.

## Paths that must not be moved without changing other files

| Path | Depended on by |
|---|---|
| `docker-compose.yml` | `deploy/Install-Server.ps1`, `set-host-ip.ps1`, live Docker volume names, docs |
| `infra/docker-compose.yml` | Its relative mount `./livekit/livekit.yaml`; dev docs |
| `set-host-ip.ps1` | Reads `.env` from its own folder |
| `THIRD-PARTY-NOTICES.md` | `apps/desktop/electron-builder.yml` |
| `apps/desktop/build/*` | `electron-builder.yml`, `deploy/Build-Installer.ps1` |
| `apps/server/LabData/dictionary/` | `deploy/Install-Server.ps1` |
| `apps/web/src/features/student/*Data.ts`, `syllabus-data.ts`, `reading-listening-data.ts`, `apps/server/src/modules/english-course/catalog/**` | `apps/server/prisma/learning-content/manifest.ts` |
| `scripts/content-inputs/*.json` | `scripts/build-syllabus-data.js` (reads all five), `update-clean-sentences.js` and `save-clean-stories.js` (write one each). Paths are relative to the repository root |
| `apps/web/public/images/**` | Lesson content in the database (URLs) |
| `docs/compliance-matrix.md` | Code comments cite this path |
| `docs/specs/electron-input-lock-feature.md` | Comment in `apps/desktop/src/main/index.ts` |

## Never committed (git-ignored, local to each machine)

| Path | What |
|---|---|
| `.env`, `apps/server/.env` | Secrets |
| `apps/server/LabData/` | Trainee recordings, uploads, dictionary |
| `apps/web/public/assets/`, `apps/web/src/assets/german/` | Lesson media |
| `apps/web/src/features/student/content-source/`, `apps/server/prisma/learning-content/bundle/` | Content sources and the import bundle |
| `loecsen/`, `LingoHut/` | Third-party offline sites. Not included in the web image or the desktop installer |
| `.local/` | Personal dev overrides and the local archive (`.local/archive/`: retired scripts, notes and data) |
| `models/` | Local model cache |
| `node_modules/`, `.turbo/`, `dist/`, `generated/`, `release*/` | Regenerable build output |

Database dumps and backups belong **outside** the repository folder.

## Known inconsistencies (documented, not yet fixed)

- **Dev server ports disagree.**
  - The API example `.env` uses `PORT=3000`.
  - The Vite proxy targets `127.0.0.1:8080` (the Docker nginx), and the comment above it says 3010.
  - The unpackaged desktop client defaults to `http://localhost:3010`.
- **Some lesson pictures and media are hosted on the internet.** As of 2026-12-03:
  - 49 media records and 5 lesson blocks in the lesson database point at `images.openai.com`. The pictures
    come from `conversationRoleplayData.ts`, `dailyRoutinesData.ts`, `describingPeoplePlacesData.ts`,
    `shoppingTravelData.ts` and `writingAssessmentData.ts`.
  - 4 media records and 10 lesson blocks point at `commondatastorage.googleapis.com`: the `fallbackSrc` media
    of 10 B2/C1 data files.

  These do not load without internet access. Since 2026-12-04 this is stated in `OFFLINE-DEPLOY.md`
  ([What works without internet](../../OFFLINE-DEPLOY.md#what-works-without-internet)).
- **Loecsen and LingoHut are linked but not shipped.** The student console links to `./loecsen/…` and
  `./LingoHut/…`, but no build includes those folders (the web image, `apps/web/dist` and the desktop installer
  all leave them out).
- **`packages/ui` is built by CI but used by nothing.**
- **`scripts/build-reading-listening-data.js` cannot run:** its two input dumps are not in the repository.
