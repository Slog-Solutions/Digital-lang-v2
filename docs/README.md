# Documentation index

Start with the root [README](../README.md). This page lists the project's documents and what each one is for.

## Understand the system

| Document | Read it for |
|---|---|
| [architecture/REPOSITORY_STRUCTURE.md](architecture/REPOSITORY_STRUCTURE.md) | Where everything lives, which paths must not move, the content generators, known inconsistencies |
| [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) | Full architecture, data model, real-time protocols, operations (as of 2026-11-05) |
| [learning-content.md](learning-content.md) | How lesson content is stored in PostgreSQL, imported, verified and rolled back |
| [compliance-matrix.md](compliance-matrix.md) | Requirement → feature → status → demo step |
| [../DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md) | Colours, typography and components |

## Deploy and operate

| Document | Read it for |
|---|---|
| [../OFFLINE-DEPLOY.md](../OFFLINE-DEPLOY.md) | **The** lab deployment guide: server install, station installer, updates, backup |
| [../infra/README.md](../infra/README.md) | Dev infrastructure and the native (no-Docker) server option |
| [../infra/backup/README.md](../infra/backup/README.md) | Native backup/restore scripts |
| [../infra/caddy/README.md](../infra/caddy/README.md) | Internal TLS with Caddy |
| [../infra/offline/README.md](../infra/offline/README.md) | Air-gapped vendoring checklist |
| [../services/lab-agent-svc/README.md](../services/lab-agent-svc/README.md) | Station helper service |
| [../packages/native-bridge/README.md](../packages/native-bridge/README.md) | Win32 input lock and remote control used by the desktop client |
| [../tools/dictionary-build/README.md](../tools/dictionary-build/README.md) | Building the offline dictionary |
| [../THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) | Third-party licences (shipped with the desktop installer) |

## Features, specs and decisions

| Document | Topic |
|---|---|
| [specs/electron-input-lock-feature.md](specs/electron-input-lock-feature.md) | Remote input lock in the Electron client |
| [round-table-discovery.md](round-table-discovery.md) | Round Table discussion: codebase findings |
| [decisions/dictionary-licence.md](decisions/dictionary-licence.md) | Dictionary data licensing decision |

## Audits and plans

Internal audit reports, security reviews and working plans are kept on the development PC and are not
published in this repository (they are listed in `.gitignore`). Ask the project owner if you need them.

## Archive (superseded, kept for history)

These files were moved here unchanged, except that their relative links were adjusted to the new location.

| Document | Replaced by |
|---|---|
| [archive/README-2026-11-17.md](archive/README-2026-11-17.md) | The current root README. The archived copy holds the phase-by-phase build history |
| [archive/FIRST-TIME-SETUP.md](archive/FIRST-TIME-SETUP.md) | [OFFLINE-DEPLOY.md](../OFFLINE-DEPLOY.md) |
| [archive/in-electron-app-which-modular-dolphin.md](archive/in-electron-app-which-modular-dolphin.md) | The plan that produced PROJECT_DOCUMENTATION.md |

## Documents cited elsewhere but not in this repository

Older documents and code comments refer to the following documents, which were never added to the repository.
Ask the project owner for copies:

- the original "build plan" / "design doc"
- `SPEC-offline-dictionary.md`
- `SPEC-round-table-discussion.md`
- `SPEC-mcq-test-timed-reveal.md`
- `A2_English_Course_Agent_Implementation_Brief.md`
- `DESIGN_SYSTEM_LIME_BENTO.md`
