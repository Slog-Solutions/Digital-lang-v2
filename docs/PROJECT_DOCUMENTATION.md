# Digital Language Lab (DLL) — Complete Architectural & Operational Documentation

**Platform:** Digital Language Lab (DLL) Platform  
**Target Installation:** ACTC, No 2 Training Battalion, ASC Centre (South), Bangalore  
**Tender Compliance:** FY 2026–27 Annexure-I Technical Specification  
**Deployment Environment:** 100% Offline / Air-Gapped Local Area Network (LAN)  
**Server LAN Address:** Fixed Static IP `192.168.1.100`  
**Station Capacity:** 1 Instructor / Admin Console + 40 Concurrent Student Workstations  

---

## Table of Contents

1. [Executive Summary & Purpose](#1-executive-summary--purpose)
2. [Architectural Philosophy & Core Principles](#2-architectural-philosophy--core-principles)
   - [Zero-Cloud / Air-Gapped Topology](#zero-cloud--air-gapped-topology)
   - [Decoupled Two-Plane Communication Architecture](#decoupled-two-plane-communication-architecture)
   - [Hardware-Bound Station Identity & Zero-Login Friction](#hardware-bound-station-identity--zero-login-friction)
3. [End-to-End System Working & Operational Flow](#3-end-to-end-system-working--operational-flow)
   - [Phase 1: Workstation Boot, Hardware Discovery & Seating](#phase-1-workstation-boot-hardware-discovery--seating)
   - [Phase 2: Student Sign-in & Roster Association](#phase-2-student-sign-in--roster-association)
   - [Phase 3: Instructor Authentication & Classroom Management](#phase-3-instructor-authentication--classroom-management)
   - [Phase 4: Real-Time Classroom Audio/Screen Broadcast](#phase-4-real-time-classroom-audioscreen-broadcast)
   - [Phase 5: Workstation Input & Screen Locking (Watchdog Protocol)](#phase-5-workstation-input--screen-locking-watchdog-protocol)
   - [Phase 6: Remote Desktop Control & Input Replay](#phase-6-remote-desktop-control--input-replay)
   - [Phase 7: Student Spotlight (Screen Promotion)](#phase-7-student-spotlight-screen-promotion)
   - [Phase 8: Multi-Group Session Execution (Up to 6 Groups)](#phase-8-multi-group-session-execution-up-to-6-groups)
   - [Phase 9: Assessment Engine, Auto-Grading & Audited Overrides](#phase-9-assessment-engine-auto-grading--audited-overrides)
   - [Phase 10: Workstation Power Management (WOL, Reboot, Shutdown)](#phase-10-workstation-power-management-wol-reboot-shutdown)
4. [Component Architecture & Technical Specifications](#4-component-architecture--technical-specifications)
   - [Central Backend (`apps/server`)](#central-backend-appsserver)
   - [Web Application (`apps/web`)](#web-application-appsweb)
   - [Desktop Client (`apps/desktop`)](#desktop-client-appsdesktop)
   - [Elevated Windows Service (`services/lab-agent-svc`)](#elevated-windows-service-serviceslab-agent-svc)
   - [Native Bridge (`packages/native-bridge`)](#native-bridge-packagesnative-bridge)
   - [Shared Contract Package (`packages/shared`)](#shared-contract-package-packagesshared)
   - [Load Simulation Tool (`tools/sim`)](#load-simulation-tool-toolssim)
   - [Dictionary Pipeline (`tools/dictionary-build`)](#offline-dictionary-build-one-time-developer-task)
5. [Pedagogical Activity Engines](#5-pedagogical-activity-engines)
   - [Model Imitation](#model-imitation)
   - [Round Table Discussion](#round-table-discussion)
   - [Telephone Simulation](#telephone-simulation)
   - [Conference Interpreting](#conference-interpreting)
   - [Vocabulary & Timed Tests](#vocabulary--timed-tests)
   - [Presentation Recording](#presentation-recording)
   - [Content Exercises (SCORM / xAPI / HTML5)](#content-exercises-scorm--xapi--html5)
   - [CEFR-Aligned English Courseware Engine](#cefr-aligned-english-courseware-engine)
6. [Offline Specialized Subsystems](#6-offline-specialized-subsystems)
   - [Offline Pronunciation & TTS Engine (Piper + eSpeak-NG)](#6-offline-specialized-subsystems)
   - [Offline SQLite Dictionary Engine (OEWN)](#6-offline-specialized-subsystems)
7. [Database Schema & Data Models](#7-database-schema--data-models)
   - [Entity-Relationship Diagram](#entity-relationship-diagram)
   - [Model Descriptions & Key Columns](#model-descriptions--key-columns)
8. [Real-Time Network Protocols & Event Contracts](#8-real-time-network-protocols--event-contracts)
   - [Socket.IO Control Namespace (`/control`)](#socketio-control-namespace-control)
   - [LiveKit Room & Track Topology](#livekit-room--track-topology)
   - [IPC Named Pipe Contract](#ipc-named-pipe-contract)
9. [UI/UX Design System](#9-uiux-design-system)
10. [Network Configuration, Ports & Security](#10-network-configuration-ports--security)
11. [Installation, Deployment & Field Runbook](#11-installation-deployment--field-runbook)

---

## 1. Executive Summary & Purpose

The **Digital Language Lab (DLL)** is an enterprise-grade, air-gapped language training, testing, and lab management ecosystem engineered specifically for the Army Clerks Training Centre (ACTC), No 2 Training Battalion, ASC Centre (South), Bangalore.

Built in exact accordance with the military tender's **FY 2026–27 Annexure-I Technical Specification**, the platform provides:
- **Centralized Surveillance & Command:** Complete remote control, screen broadcast, workstation input locking, power control, and intercom across 40 student seats from a single instructor console.
- **Dynamic 6-Session Multi-Activity Partitioning:** Splitting 40 students into up to 6 simultaneous, independent activity groups running distinct audio, video, or testing tasks.
- **Full CEFR (A1–C1) Courseware:** Comprehensive English pedagogical tracks covering Pronunciation, Stress & Rhythm, Active Listening, Reading (Read Up-Speed Up), Grammar with 294 randomized bank questions, and Writing.
- **Self-Contained Offline Intelligence:** Locally-hosted neural speech synthesis (Piper TTS), phonetic transcription (eSpeak-NG), and a 150,000+ word offline dictionary (Open English WordNet).
- **Zero Cloud / Zero Licensing Vulnerability:** The entire stack operates on on-premise hardware without internet access, external CDNs, or cloud authentication servers.

---

## 2. Architectural Philosophy & Core Principles

```
+---------------------------------------------------------------------------------------------------+
|                                      TWO-PLANE ARCHITECTURE                                       |
+---------------------------------------------------------------------------------------------------+
|  CONTROL PLANE (Socket.IO + REST / Port 443)      |  MEDIA PLANE (LiveKit SFU WebRTC / Port 443 & |
|                                                   |               UDP 7882-7892)                  |
|  • Station presence & 5s sweep heartbeats         |  • Real-time video/audio screen broadcast     |
|  • Imperative command outbox (WOL, reboot, shut)  |  • Multi-group audio rooms (isolated JWTs)    |
|  • Lock synchronization & 30s auto-unlock failsafe|  • Sub-second remote control video stream     |
|  • Activity state machine & timer sync            |  • High-rate mouse/key data channel events    |
|  • LMS grading & audited score overrides          |  • Conference interpreting multi-track audio  |
|                                                   |                                               |
|  [CRITICAL GUARANTEE]: Control Plane is completely decoupled from WebRTC. If LiveKit experiences |
|  packet loss or crashes, workstation locking, safety watchdog, and admin commands remain 100% up. |
+---------------------------------------------------------------------------------------------------+
```

### Zero-Cloud / Air-Gapped Topology
1. **Immutable Fixed Subnet:** The server operates on a static IP `192.168.1.100`. All student clients, Nginx reverse proxy configurations, and LiveKit WebRTC SDPs bind strictly to this address.
2. **Autonomous Containers:** Docker Compose runs PostgreSQL 16, Redis 7, LiveKit 1.13.6, NestJS API, and Nginx locally.
3. **Internal Certificate Authority:** A self-signed root certificate authority (CA) is created at deployment and pushed to all workstation Windows Trust Stores, guaranteeing clean TLS encryption (`https://`) without warning prompts.

### Decoupled Two-Plane Communication Architecture
Prior language lab systems failed when WebRTC crashes left student workstations permanently locked. DLL solves this via strict separation:
- **Control Plane (Signaling & Governance):** Uses Socket.IO on the `/control` namespace. Light, persistent, and low-bandwidth. It enforces the **Rolling Lock Watchdog**: every 15 seconds, the server dispatches a `lock:heartbeat`. If a student client misses heartbeats for 30 seconds, it automatically releases all locks.
- **Media Plane (Audio, Video & Remote Desktop):** Handled by a dedicated LiveKit SFU server. Workstations obtain cryptographically signed short-lived JWT tokens that dictate exact room subscriptions and track publishing grants.

### Hardware-Bound Station Identity & Zero-Login Friction
In military training environments, recruit batches rotate continuously:
- **No Passwords for Seating:** Workstations never require a student Windows login or portal login to function as a seat.
- **Hardware GUID Binding:** Each desktop client retrieves the motherboard-bound Windows `HKLM\SOFTWARE\Microsoft\Cryptography\MachineGuid`. This identifier is immune to computer renames, IP shifts, or NIC replacements.
- **Physical Seat Assignment:** The administrator maps hardware GUIDs to physical seats (Seats 1 through 40) once via the web dashboard.
- **Roster Mapping:** Students simply enter their Service Number (e.g. `STU-014`). All assessment results, audio recordings, and CEFR progress metrics instantly link to that student's permanent profile.

---

## 3. End-to-End System Working & Operational Flow

```mermaid
sequenceDiagram
    autonumber
    participant S as Station PC (Seat 14)
    participant N as Native Service (Agent)
    participant C as Control Gateway (NestJS)
    participant D as PostgreSQL / DB
    participant T as Teacher Console (React)
    participant M as LiveKit SFU

    Note over S,C: Phase 1: Boot & Registration
    S->>S: Read HKLM MachineGuid
    S->>C: WebSocket /control: station:hello { machineGuid, macs }
    C->>D: Upsert Station record
    C-->>S: station:hello:ack { stationId, seatNo: 14, lifecycle: READY }
    C-->>T: lab:status delta (Seat 14 is ONLINE/READY)

    Note over S,C: Phase 2: Trainee Service Number Claim
    S->>C: POST /api/stations/claim { serviceNumber: "STU-014" }
    C->>D: Bind currentUserId to Station
    C-->>T: lab:status (Seat 14 occupied by STU-014)

    Note over T,M: Phase 3: Teacher Broadcast
    T->>C: POST /api/media/broadcast/start { screen: true, mic: true }
    C->>M: Create Room lab:broadcast
    C-->>T: Mint Teacher Token (canPublish: true)
    T->>M: Publish Screen Track & Mic Track
    C-->>S: session:snapshot { broadcastActive: true }
    S->>M: Subscribe to lab:broadcast

    Note over T,S: Phase 4: Workstation Lock Watchdog
    T->>C: POST /api/control/lock { stationIds: ["st_14"], mode: "soft" }
    C->>D: Upsert LockGrant
    C-->>S: session:snapshot { lock: { active: true, mode: "soft" } }
    S->>S: Render Always-On-Top Lock Overlay
    S->>N: Win32 user32!BlockInput(true)
    loop Every 15 Seconds
        C-->>S: lock:heartbeat { expiresAt: now + 30s }
        S->>S: Reset local 30s auto-unlock watchdog
    end

    Note over T,S: Phase 5: Interactive Remote Control
    T->>C: POST /api/control/remote-control/start { stationId: "st_14" }
    C->>M: Create Room ctrl:st_14
    C-->>S: remote-control:start { room: "ctrl:st_14", token }
    S->>M: Publish Screen Video
    C-->>T: Mint Teacher Token
    T->>M: Connect & Subscribe to Student Screen
    T->>M: Send Mouse/Key Event (LiveKit Data Channel)
    M-->>S: Data Channel Event
    S->>S: nut.js / SendInput Synthetic Event Replay
```

### Phase 1: Workstation Boot, Hardware Discovery & Seating
1. Workstation boots into Windows. The Electron application starts automatically from `shell:startup`.
2. The Electron main process reads `HKLM\SOFTWARE\Microsoft\Cryptography\MachineGuid` using native Windows registry queries.
3. The client opens a secure WebSocket to `wss://192.168.1.100/control` and emits `station:hello`:
   ```json
   {
     "machineGuid": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
     "hostname": "STATION-14",
     "macs": ["00:1A:2B:3C:4D:5E"],
     "appVersion": "0.1.0",
     "osBuild": "10.0.19045"
   }
   ```
4. The server's `StationsService` checks the database:
   - If the GUID exists and is mapped to Seat 14, it acknowledges with `seatNo: 14` and lifecycle `READY`.
   - If unknown, it inserts a new `Station` row with lifecycle `UNCLAIMED`. The Administrator sees it on the dashboard under "Unclaimed Stations" and clicks to assign it a seat number (1 to 40).
5. The station begins a 5-second `station:heartbeat` loop. The server runs a 5-second sweep; if heartbeats cease for 15 seconds, the station is marked `OFFLINE`.

### Phase 2: Student Sign-in & Roster Association
1. The student sits at physical Seat 14. The Electron screen displays: *"Welcome to Seat 14. Enter your Service Number."*
2. Student types their Service Number: `STU-014`.
3. The client calls `POST /api/stations/claim`.
4. The server validates that `STU-014` exists in the database, binds `Station.currentUserId = user.id`, updates lifecycle to `ACTIVE`, and pushes a fresh `session:snapshot`.
5. The teacher's Status Board updates in real-time, showing Cadet Name, Rank, and Service Number sitting at Seat 14.

### Phase 3: Instructor Authentication & Classroom Management
1. The instructor opens `https://192.168.1.100/` in Google Chrome on the Teacher PC.
2. The teacher authenticates via `POST /api/auth/login` using their service number and password (e.g. `TCH-001` / `<initial teacher password>`; see [Server Setup](#server-setup-automated-one-command-deployment)). The server issues an HMAC-SHA256 signed JWT token containing user ID, role (`TEACHER`), and name.
3. The dashboard connects to `/control` Socket.IO using the JWT and joins `dash:<teacherId>` and `dash:all` rooms.
4. The teacher creates or resumes a `LiveClass` (`POST /api/classroom/start`), which issues a 6-character random class code (e.g. `K9W2XP`). Any student entering this code joins the live class; alternatively, selecting an existing `Batch` automatically enrolls and attaches all signed-in students in that batch without typing a code.

### Phase 4: Real-Time Classroom Audio/Screen Broadcast
1. Instructor clicks **"Start Broadcast"** in the teacher header, checking Screen and/or Microphone.
2. The browser captures display media via `navigator.mediaDevices.getDisplayMedia()` and mic audio via `getUserMedia()`.
3. The teacher client connects to LiveKit SFU room `class:<classId>:broadcast` and publishes both tracks.
4. The server dispatches a `session:snapshot` to all workstations in that class with `broadcast: { active: true, room: "class:...:broadcast" }`.
5. Each workstation's `LiveKitClient` automatically joins the broadcast room as a subscriber and plays the video full-screen with synchronous audio.

### Phase 5: Workstation Input & Screen Locking (Watchdog Protocol)
1. Teacher selects individual seats, a group, or clicks **"Lock All"**.
2. Teacher chooses **Soft Lock** (instructional lock) or **Windows Lock** (end-of-day lock).
3. For **Soft Lock**:
   - The server stores a `LockGrant` in PostgreSQL and pushes a snapshot update.
   - The Electron client instantiates a borderless, full-screen, always-on-top window on all connected displays (`alwaysOnTop: true`, `kiosk: true`).
   - The client invokes `packages/native-bridge` Koffi binding: `user32!BlockInput(true)`. Windows now ignores all hardware mouse moves, clicks, and keystrokes.
4. **The Critical Failsafe:**
   - The server's `ControlGateway` runs a dedicated `setInterval` every 15,000ms sending `lock:heartbeat` with `{ expiresAt: Date.now() + 30000 }`.
   - The student station tracks this deadline. If a student PC does not receive a heartbeat for 30 seconds (due to network failure, server crash, or power cut), the local watchdog executes:
     ```typescript
     user32.BlockInput(false);
     lockOverlayWindow.destroy();
     ```
   - This guarantees that students are **never permanently trapped** in a locked workstation.

### Phase 6: Remote Desktop Control & Input Replay
1. Instructor clicks a student's seat on the grid and selects **"Take Remote Control"**.
2. The server creates an ephemeral LiveKit room: `ctrl:<stationId>`.
3. The server instructs the station via Socket.IO: `remote-control:start { room: "ctrl:<stationId>" }`.
4. The station's Electron process captures its desktop screen (using desktopCapturer) and publishes a 30fps video stream to `ctrl:<stationId>`.
5. The instructor's dashboard connects to `ctrl:<stationId>` and displays the live video.
6. When the instructor moves the mouse or types on the remote viewer:
   - Coordinates are normalized to `[0.0, 1.0]`.
   - Events are sent directly across the **LiveKit WebRTC Data Channel** (sub-20ms latency).
   - The station receives the event and executes native input synthesis via `@nut-tree-fork/nut-js` (`mouse.setPosition`, `mouse.pressButton`, `keyboard.pressKey`).
   - Synthetic inputs are flagged with `LLKHF_INJECTED`, bypassing the `BlockInput` filter so the teacher can operate the PC even while the student is locked out!

### Phase 7: Student Spotlight (Screen Promotion)
1. Instructor wants Seat 05 to present their work to the entire class.
2. Instructor clicks **"Spotlight Screen"** on Seat 05.
3. Server executes `MediaService.promoteScreenShare(stationId)`:
   - Upgrades Seat 05's LiveKit token permissions in place (`canPublishSources: ["screen", "microphone"]`).
   - Emits `screen-share:set` to Seat 05.
4. Seat 05 starts screen capture and publishes to the classroom broadcast room.
5. All other 39 student consoles instantly receive the track and display the spotlighted student's screen side-by-side with teacher audio.

### Phase 8: Multi-Group Session Execution (Up to 6 Groups)
1. In **Session Builder** (`/sessions`), the instructor builds a `ClassSession` for Batch 01.
2. The instructor partitions 40 stations into up to 6 distinct `SessionGroup`s:
   - **Group 1 (Seats 1–7):** *Round Table Discussion* on "Military Logistics Operations".
   - **Group 2 (Seats 8–15):** *Model Imitation* with native speaker audio drills.
   - **Group 3 (Seats 16–23):** *Conference Interpreting* (Delegates + Interpreters).
   - **Group 4 (Seats 24–31):** *Vocabulary & Timed Test* with synchronized countdown.
   - **Group 5 (Seats 32–38):** *Telephone Simulation* in 1-to-1 duplex pairs.
   - **Group 6 (Seats 39–40):** *SCORM Interactive Courseware*.
3. Instructor clicks **"Arm & Start Session"**:
   - The server creates 6 separate LiveKit rooms: `sess:<id>:grp:1` through `sess:<id>:grp:6`.
   - Each workstation receives a scoped LiveKit JWT granting access **only** to its assigned group's room. Audio and video cannot leak across groups.
4. **Teacher Eavesdropping / Intercom:**
   - On the instructor dashboard, 6 group monitors appear with live audio waveform meters.
   - Instructor clicks **"Listen In"** on Group 3: Server mints a hidden token (`hidden: true, canSubscribe: true`). The teacher silently hears the delegates and interpreters.
   - Instructor clicks **"Speak to Group"**: Server unhides the mic track, allowing the teacher to give immediate feedback to Group 3 without disturbing the other 5 groups.

### Phase 9: Assessment Engine, Auto-Grading & Audited Overrides
1. When a test ends or is submitted, the student's raw answers arrive at `POST /api/attempts/:id/submit`.
2. **Server-Side Grading Integrity:** The server grades all answers against the database `ItemBank`. The client is never trusted to calculate its own score.
3. Randomization is reproducible: Every attempt captures the exact `itemOrder` array generated during test start via Fisher-Yates shuffle.
4. Scores are stored in `Attempt.rawScore`.
5. **Score Overrides:** If an instructor manually adjusts a score (e.g. for an oral pronunciation exercise), the system prevents direct database edits. The instructor must submit a `ScoreOverride`:
   - Captured: `oldScore`, `newScore`, `teacherId`, timestamp, and mandatory `reason` string.
   - Logged simultaneously in the immutable `AuditLog`.

### Phase 10: Workstation Power Management (WOL, Reboot, Shutdown)
1. **Wake-on-LAN:** Instructor clicks "Power On Lab". The server broadcasts UDP magic packets containing each station's MAC address across subnet `192.168.1.255:9`.
2. **Remote Reboot / Shutdown:**
   - Instructor clicks "Shutdown Lab" at end of day.
   - Server dispatches command `SHUTDOWN` via the control outbox.
   - The station's command handler executes `shutdown.exe /s /t 5` or signals the elevated `lab-agent-svc` via named pipe `\\.\pipe\labportal-agent` with verb `shutdown`.

---

## 4. Component Architecture & Technical Specifications

```
Lab Management(Offline)/
├── apps/
│   ├── server/             # NestJS 12 API + Prisma + Socket.IO Control Gateway
│   ├── web/                # React 19 SPA (Teacher Studio + Student Console)
│   └── desktop/            # Electron 44 Native Windows Shell
├── packages/
│   ├── shared/             # Universal Types, Zod Schemas, Socket Events, Activity Registry
│   ├── native-bridge/      # Koffi Win32 FFI (BlockInput) & Nut.js Replay
│   └── ui/                 # Shared UI Design Tokens
├── services/
│   └── lab-agent-svc/      # Elevated LocalSystem Windows Service (Named Pipe Server)
├── tools/
│   ├── dictionary-build/   # Open English WordNet -> SQLite Builder
│   └── sim/                # 40-Seat Headless Socket.IO Load Testing Harness
├── infra/                  # Docker Compose, LiveKit Server, Caddy CA, Backup Tools
└── deploy/                 # Automated Production PowerShell Deployment Scripts
```

### Central Backend (`apps/server`)
- **Framework:** NestJS 12 running on Node.js 24 LTS.
- **ORM & Database:** Prisma 5 connecting to PostgreSQL 16.
- **WebSocket Gateway:** [`ControlGateway`](/apps/server/src/modules/control/control.gateway.ts) mounted at `/control` using Socket.IO.
- **Media Controller:** [`MediaService`](/apps/server/src/modules/media/media.service.ts) leveraging `livekit-server-sdk` for room provisioning, token generation, and track permissions.
- **File Storage:** Local disk engine under `apps/server/LabData/` managing audio takes, student recordings, SCORM unzipped packages, and media assets with HTTP 206 range-request streaming.

### Web Application (`apps/web`)
- **Framework:** React 19, Vite 6, React Router 7 (`createHashRouter` ensuring clean operation under Electron `app://` protocol and web browsers alike).
- **Styling:** Tailwind CSS v4 using semantic CSS `@theme` variables.
- **State & Query Management:** TanStack React Query v5 for server state caching and Zustand for local stores ([`auth-store.ts`](/apps/web/src/stores/auth-store.ts), [`dictionary-store.ts`](/apps/web/src/stores/dictionary-store.ts)).
- **WebRTC Client:** `livekit-client` managing audio/video DOM attachments, speaking detection, and data channel messaging.

### Desktop Client (`apps/desktop`)
- **Runtime:** Electron 44 on Windows 10/11 x64.
- **Security Posture:** Context isolation enabled, Node integration disabled, secure `preload.js` bridge exposing only `window.labDesktop`.
- **Custom Protocol:** Custom `app://` scheme serving the bundled React SPA without exposing local filesystem paths.
- **Lock Controller:** Multi-monitor aware borderless window manager displaying full-screen overlays on demand.

### Elevated Windows Service (`services/lab-agent-svc`)
- **Execution Level:** `NT AUTHORITY\SYSTEM` (Session 0).
- **IPC Interface:** Win32 Named Pipe `\\.\pipe\labportal-agent`.
- **Capability Tokens:** Secured via `%ProgramData%\LabPortal\agent.token` (ACL: SYSTEM Write, Administrators Write, Users Read).
- **GPO Policy Daemon:** Periodically enforces registry policies every 5 minutes to prevent Task Manager (`DisableTaskMgr`), Lock Workstation (`DisableLockWorkstation`), and Sign-Out (`NoLogoff`).

### Native Bridge (`packages/native-bridge`)
- **C-FFI Layer:** Uses **Koffi** (fast, prebuilt C FFI) to invoke:
  - `user32.dll!BlockInput(BOOL fBlockIt)`
  - `user32.dll!SetWindowsHookExW`
  - `user32.dll!LockWorkstation()`
- **Input Replay Layer:** Uses `@nut-tree-fork/nut-js` to synthesize hardware keyboard and mouse events during remote control sessions.

---

## 5. Pedagogical Activity Engines

Each activity is registered in `@lab/shared/activities` with strict Zod validation schemas for configuration and runtime state.

```mermaid
classDiagram
    class ActivityInstance {
        +String id
        +ActivityType type
        +Json config
        +Json state
        +Boolean dictionaryEnabled
        +DateTime closesAt
    }
    class ModelImitation {
        +String masterTrackAssetId
        +Int[] pauseOffsetsMs
        +Boolean studentRecordingAllowed
    }
    class RoundTable {
        +String topic
        +Int turnTimeLimitSec
        +String chairmanStationId
        +FloorQueue queue
    }
    class TimedTest {
        +Int durationMinutes
        +RevealPolicy revealPolicy
        +Int passingScore
    }
    class ConferenceInterpreting {
        +RoleMapping roles
        +String[] supportedLanguages
    }
    ActivityInstance <|-- ModelImitation
    ActivityInstance <|-- RoundTable
    ActivityInstance <|-- TimedTest
    ActivityInstance <|-- ConferenceInterpreting
```

### Model Imitation
- **Workflow:** Student listens to native master audio. When pauses occur, the student records their imitation.
- **Audio Alignment:** Both master track offset and student recording chunks are time-indexed and submitted as an `Attempt` with associated `RecordingKind.MODEL_IMITATION`.

### Round Table Discussion
- **Roles:** One station is `CHAIRMAN`; other stations are `MEMBER`s.
- **State Machine:**
  ```
  [IDLE] ──(Student requests mic)──▶ [REQUESTED] ──(Chairman grants)──▶ [SPEAKING]
                                                                          │
  [IDLE] ◀──(Chairman revokes / Speaker yields / Timeout)─────────────────┘
  ```
- **Authoritative Floor Queue:** `rt:requestMic` pushes student into a FIFO queue. `rt:grantFloor` assigns the floor. The server immediately updates LiveKit publish permissions so only the active speaker transmits audio.

### Telephone Simulation
- **Duplex Simulation:** Pairs of students are grouped into 2-person private LiveKit rooms with simulated telephone dial tones, scenario prompts, and local participant audio recording.

### Conference Interpreting
- **Floor & Interpreting Channels:**
  - Delegates broadcast on the common `floor` audio track.
  - Interpreters listen to the floor and publish translated audio to language-specific tracks (`interp:hin`, `interp:fra`, etc.).
  - Observers and delegates select their audio feed via client-side track subscription switching.

### Vocabulary & Timed Tests
- **Synchronized Testing:** Tests can be launched lab-wide with a shared deadline (`closesAt`).
- **Reveal Policies:**
  - `ON_SUBMIT`: Results immediately visible upon individual submission.
  - `ON_TIME_EXPIRY`: Results hidden until the global countdown clock hits zero.
  - `ON_TEACHER_RELEASE`: Results withheld until the teacher clicks "Reveal Results".

### Content Exercises (SCORM / xAPI / HTML5)
- **Interactive Courseware:** Imports ready-made third-party zip packages. Packages are unpacked into `apps/server/LabData/content-packages/` and rendered inside a sandboxed iframe.
- **Client-Side SCORM Bridge:** A client-side shim injects `window.API` (SCORM 1.2) and `window.API_1484_11` (SCORM 2004) into the iframe window. When courseware calls `LMSSetValue("cmi.core.lesson_status", "passed")`, the shim intercepts the call and dispatches an attempt to the NestJS API.

### CEFR-Aligned English Courseware Engine
Includes 6 built-in, unencumbered original tracks:
1. **Pronunciation Track:** 44-phoneme IPA interactive soundboard, 24 minimal-pair game contrasts with streak counters, and multi-syllable word stress drills.
2. **Rhythm Track:** 48 original dialogues, poems, and rhymes with visual beat bouncing, line-by-line shadowing, and weak-form word gap tests.
3. **Listening Track:** 26 structured tasks: active listening, note-taking pads, interactive dialogues, and general gist comprehension.
4. **Reading Track (Read Up-Speed Up):** 12 passages across A2–C1. Passages are timed; comprehension tests compute Words Per Minute (WPM) and Effective Reading Speed:
   $$\text{Effective Speed} = \text{WPM} \times \frac{\text{Comprehension } \%}{100}$$
5. **Grammar Track:** 13 complete English tense modules accompanied by a 294-question randomized test bank and auto-generated follow-up tests targeting student errors.
6. **Writing Track:** 8 comprehensive CEFR worksheets with integrated listening, context analysis, and a monitored text editor featuring live word counts and model answers.

---

## 6. Offline Specialized Subsystems

```
+-----------------------------------------------------------------------------------+
|                        OFFLINE ENGINE IMPLEMENTATIONS                             |
+-----------------------------------------------------------------------------------+
| 1. NEURAL TEXT-TO-SPEECH (Piper TTS)                                              |
|    • Binary: infra/piper/piper.exe                                                |
|    • Voice Model: en_GB-southern_english_female-low.onnx                          |
|    • Pipeline: Text String ──▶ stdin ──▶ Piper ONNX Engine ──▶ 22.05kHz WAV File   |
|                                                                                   |
| 2. PHONETIC TRANSCRIPTION (eSpeak-NG)                                             |
|    • Binary: infra/espeak-ng/espeak-ng.exe                                        |
|    • Arguments: -q --ipa=3 -v en-gb                                               |
|    • Pipeline: "Battalion" ──▶ eSpeak-NG ──▶ IPA: /bəˈtæljən/                     |
|                                                                                   |
| 3. EMBEDDED DICTIONARY (SQLite 3 / Open English WordNet)                           |
|    • Database: apps/server/LabData/dictionary/dictionary.db                       |
|    • Size: ~85 MB SQLite database, 150,000+ headwords                             |
|    • Schema: words, synsets, definitions, examples, pronunciations                |
|    • Query Speed: Indexed B-Tree search < 5ms per lookup                          |
+-----------------------------------------------------------------------------------+
```

---

## 7. Database Schema & Data Models

Managed via Prisma ORM connecting to PostgreSQL 16.

### Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Enrollment : "enrolled in"
    User ||--o{ ClassSession : "teaches"
    User ||--o{ LiveClass : "instructs"
    User ||--o{ Attempt : "submits"
    User ||--o| Station : "currently seated at"
    User ||--o| LockGrant : "locked subject"
    User ||--o{ ScoreOverride : "overrides"

    Batch ||--o{ Enrollment : "contains"
    Batch ||--o{ BatchTeacher : "assigned to"
    Batch ||--o{ ClassSession : "schedules"
    Batch ||--o{ LiveClass : "cohort for"

    Station ||--o| LockGrant : "locked station"
    Station ||--o{ SessionMember : "seated in"
    Station ||--o{ Recording : "captures"

    LiveClass ||--o{ Station : "groups"
    LiveClass ||--o{ Recording : "records"

    ClassSession ||--|{ SessionGroup : "partitioned into (1-6)"
    SessionGroup ||--|{ SessionMember : "allocates"
    SessionGroup ||--o| ActivityInstance : "executes"

    ActivityInstance ||--o{ Attempt : "yields"
    ActivityInstance ||--o{ RoundTableTurn : "logs speech"
    ActivityInstance ||--o{ Recording : "stores"

    Exercise ||--o| ItemBank : "composed of"
    Exercise ||--o{ Assignment : "assigned via"
    Exercise ||--o{ Attempt : "graded in"

    ItemBank ||--|{ Item : "holds questions"
    Item ||--o{ ItemResponse : "answers"

    Attempt ||--|{ ItemResponse : "contains"
    Attempt ||--o| ScoreOverride : "audited by"
```

### Model Descriptions & Key Columns

| Model | Purpose | Critical Fields |
|---|---|---|
| `User` | User identity and military credentials. | `id`, `role` (`ADMIN`/`TEACHER`/`STUDENT`), `serviceNumber`, `rank`, `fullName`, `passwordHash`. |
| `Station` | Hardware profile of a physical PC. | `id`, `machineGuid` (unique), `seatNo` (1–40), `lifecycle`, `lastIp`, `currentUserId`. |
| `LockGrant` | Persisted locking state surviving reboots. | `id`, `userId`, `stationId`, `mode` (`soft`/`windows`), `screen`, `input`, `lockedById`. |
| `LiveClass` | Active teaching room with join codes. | `id`, `code` (e.g. `K9W2XP`), `title`, `teacherId`, `state` (`ACTIVE`/`ENDED`), `batchId`. |
| `ClassSession`| Multi-group session master entity. | `id`, `title`, `state` (`DRAFT`/`ARMED`/`RUNNING`/`PAUSED`/`ENDED`), `seq`, `teacherId`, `batchId`.|
| `SessionGroup`| One of up to 6 partitioned groups. | `id`, `sessionId`, `index` (1–6), `chairmanId`. |
| `SessionMember`| Workstation assignment within a group. | `id`, `groupId`, `stationId`, `role` (`MEMBER`/`CHAIRMAN`/`INTERPRETER`/`DELEGATE`). |
| `ActivityInstance`| Running instance of an activity. | `id`, `groupId`, `type`, `config` (JSON), `state` (JSON), `closesAt`, `finalizedAt`. |
| `RoundTableTurn`| Floor timeline audit log. | `id`, `activityInstanceId`, `stationId`, `studentId`, `role`, `startMs`, `endMs`. |
| `Exercise` | Authored assessment template. | `id`, `type`, `title`, `config` (JSON), `dictionaryEnabled`, `isAssessment`. |
| `ItemBank` & `Item` | Randomized testing questions. | `id`, `exerciseId`, `prompt`, `answer`, `choices`, `explanation`, `order`. |
| `Attempt` | Student assessment attempt. | `id`, `exerciseId`, `studentId`, `status`, `itemOrder` (JSON array snapshot), `rawScore`. |
| `ScoreOverride`| Audited grade changes. | `id`, `attemptId`, `teacherId`, `oldScore`, `newScore`, `reason` (mandatory). |
| `AuditLog` | Security ledger of privileged actions. | `id`, `actorId`, `stationId`, `action`, `detail` (JSON snapshot), `createdAt`. |

---

## 8. Real-Time Network Protocols & Event Contracts

### Socket.IO Control Namespace (`/control`)

#### Station Handshake (`station:hello`)
```typescript
// Client -> Server
socket.emit('station:hello', {
  machineGuid: string;
  hostname: string;
  macs: string[];
  appVersion: string;
  osBuild: string;
}, (ack: { stationId: string; seatNo: number | null; lifecycle: StationLifecycle }) => void);
```

#### State Synchronization (`session:snapshot`)
Pushed continuously from Server to Station on any state change:
```typescript
interface DesiredStationState {
  stationId: string;
  seatNo: number | null;
  stationEnabled: boolean;
  lifecycle: StationLifecycle;
  currentStudent: { id: string; fullName: string; serviceNumber: string } | null;
  liveClass: { id: string; title: string; code: string } | null;
  lock: { active: boolean; mode: 'soft' | 'windows'; message?: string } | null;
  broadcast: { active: boolean; room: string } | null;
  session: {
    sessionId: string;
    groupId: string;
    role: SessionRole;
    activity: { type: ActivityType; config: unknown; state: unknown };
    livekit: { url: string; token: string; room: string };
  } | null;
}
```

#### Watchdog Heartbeat (`lock:heartbeat`)
Pushed by server every 15,000ms:
```typescript
socket.emit('lock:heartbeat', {
  expiresAt: number; // Unix timestamp in milliseconds (now + 30000)
});
```

### LiveKit Room & Track Topology

| Room Type | Room Naming Formula | Participants | Tracks |
|---|---|---|---|
| **Class Broadcast** | `class:<classId>:broadcast` | Teacher (Pub), All Students (Sub) | Video: `screen`, Audio: `microphone` |
| **Lab Broadcast** | `lab:broadcast` | Admin (Pub), All 40 Stations (Sub) | Video: `screen`, Audio: `microphone` |
| **Group Activity**| `sess:<sessionId>:grp:<groupId>` | Group Members (Pub/Sub) | Audio: `microphone`, Spotlight Screen |
| **Interpreting** | `sess:<sessionId>:interp` | Floor (Pub), Interpreters (Pub) | Audio: `floor`, Audio: `interp:<lang>` |
| **Remote Desktop**| `ctrl:<stationId>` | Station (Pub), Teacher (Sub/Data) | Video: `screen`, Data: Input Events |

---

## 9. UI/UX Design System

The system uses an **editorial console design** crafted for long-duration surveillance without eye fatigue.

```
+-----------------------------------------------------------------------------------+
| BRAND COLOR PALETTE                                                               |
+-----------------------------------------------------------------------------------+
| Primary Brand Green:  #064E3B  (Deep chrome, active states, commitment buttons)   |
| Brand Hover State:   #053D2E  (Pressed/hover fills)                               |
| Canvas Background:    #FDF6E9  (Warm low-glare cream canvas - never pure white)   |
| Card Surface:         #FFFDF8  (Warm off-white container cards)                    |
| Typography Ink:       #0B2E22  (Green-black high-contrast text - never pure black) |
| Alert Destructive:    #B3402E  (Terracotta red - shutdown and emergency actions)   |
| Status Indicator:     #15803D  (Vivid emerald online indicator dot)                |
+-----------------------------------------------------------------------------------+
```

- **Typography:** **Noto Sans Variable** with full Unicode coverage for International Phonetic Alphabet (IPA) characters (`/əˈtæljən/`, `/θ/`, `/ð/`, `/ŋ/`).

---

## 10. Network Configuration, Ports & Security

```
                                  192.168.1.100 SERVER
                       ┌─────────────────────────────────────────┐
                       │                                         │
        Port 80/tcp    │  Nginx (HTTP -> HTTPS Redirect)         │
     ─────────────────▶│                                         │
                       │                                         │
        Port 443/tcp   │  Nginx TLS Entrypoint                   │
     ─────────────────▶│  ├─ /api         ──▶ NestJS (Port 3000) │
                       │  ├─ /control     ──▶ NestJS Socket.IO   │
                       │  ├─ /livekit     ──▶ LiveKit Signaling  │
                       │  └─ / (Static)   ──▶ React SPA Bundle   │
                       │                                         │
        Port 7881/tcp  │  LiveKit WebRTC TCP Fallback Transport  │
     ─────────────────▶│                                         │
                       │                                         │
        Port 7882-7892 │  LiveKit WebRTC UDP Media Transport     │
        (UDP Range)    │  (Audio / Video / Screen / Data)        │
     ─────────────────▶│                                         │
                       └─────────────────────────────────────────┘
```

### Security Safeguards
1. **Isolated Named Pipe with ACLs:** The elevated service (`lab-agent-svc`) rejects any pipe client lacking the rotating capability token (`%ProgramData%\LabPortal\agent.token`), preventing unprivileged local privilege escalation.
2. **Restricted Verb Set:** The named pipe accepts only 4 rigid verbs: `shutdown`, `restart`, `resolve-launch`, `apply-update`. No arbitrary shell execution is possible.
3. **Program Launch Allowlist:** The server strictly checks program execution requests against `%ProgramData%\LabPortal\allowlist.json`. Arbitrary `.exe` paths are rejected.
4. **GPO Hardening:** Local policies disable Task Manager and Lock Workstation to stop students from bypassing the kiosk shell.

---

## 11. Installation, Deployment & Field Runbook

### Server Setup (Automated One-Command Deployment)

1. **Assign Server Static IP (`192.168.1.100`):**
   ```powershell
   # Run in Administrator PowerShell
   .\deploy\Set-ServerStaticIP.ps1 -InterfaceAlias "Ethernet" -Gateway 192.168.1.1 -DnsServers 192.168.1.1
   ```
2. **Run Server Installer:**
   ```powershell
   .\deploy\Install-Server.ps1
   ```
   *This script validates Docker, builds all production containers, initializes PostgreSQL volumes, executes Prisma migrations, seeds military demo accounts, and verifies health.*
   The initial demo passwords appear in the script's final summary (they are defined in `apps/server/prisma/seed.ts`); change them from the admin console (*Users*) before real use.

### Workstation PC Client Deployment

1. **Build Windows Client Installer:**
   ```powershell
   .\deploy\Build-Installer.ps1
   # Compiles Electron application to: apps/desktop/release/LabPortal-Setup-0.1.0.exe
   ```
2. **Install on Station Workstations:**
   - Copy `LabPortal-Setup-0.1.0.exe` via USB flash drive or local LAN share to each station.
   - Run installer with Administrator privileges.
   - The installer installs the desktop app to `C:\Program Files\LabPortal\`, bakes the server URL (`http://192.168.1.100/`), and configures Windows Startup.

### Offline Dictionary Build (One-Time Developer Task)
```powershell
# 1. Fetch Open English WordNet inputs (requires internet on build PC)
npm run fetch --workspace=tools/dictionary-build

# 2. Build verified SQLite database and run automated quality gates
npm run build --workspace=tools/dictionary-build

# 3. Output files copied to server:
# apps/server/LabData/dictionary/dictionary.db
# apps/server/LabData/dictionary/dictionary.manifest.json
```

### Verification & Testing Tools
```powershell
# Run the 40-station headless load testing simulator
npm run sim

# Run automated unit and integration test suite
npm run test

# Typecheck the entire monorepo
npm run typecheck
```

---
*Documented and compiled directly against the production codebase, test artifacts, and Annexure-I technical specification.*
