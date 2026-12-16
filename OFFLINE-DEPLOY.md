# Offline Deployment (branch `offline-prod`)

This branch is the **offline lab build** of the Digital Language Lab. It is the
live (`online-prod`) app with everything kept as it is, except:

| | Online build (`online-prod`) | **Offline build (this branch)** |
|---|---|---|
| Live class translation | Azure / GPU translator | **Removed** - no tab, no toggle, no language selector, no translator container, no cloud key |
| Server address | VPS public IP | **Fixed `192.168.1.100`**, baked into the station installer |
| Internet at run time | Needed for translation | **Not needed for the core lab.** Some lesson pictures and videos are not part of the build - see [What works without internet](#what-works-without-internet) |
| Internet at install time | - | Needed **once** (Docker pulls images, npm, voice files) |

Everything else - classes, broadcast, recording, LMS, assessments, dictionary,
pronunciation, English course, round table - works as in the live version, except for the
lesson media and practice sites listed in [What works without internet](#what-works-without-internet).

```
                 192.168.1.x LAN (core lab needs no internet after install)
   ┌───────────────────────────────┐        ┌──────────────────────────┐
   │ SERVER PC   192.168.1.100     │        │ STATION PCs (x40)        │
   │  Docker: web(nginx) + API     │◄──────►│  LabPortal installer     │
   │          Postgres, Redis,     │  HTTP  │  (server address baked)  │
   │          LiveKit              │        └──────────────────────────┘
   │                               │        ┌──────────────────────────┐
   │  https://192.168.1.100/  ◄────┼────────│ Teacher / admin browser  │
   └───────────────────────────────┘ HTTPS  └──────────────────────────┘
```

## What works without internet

The server PC runs everything the lab needs, but some lesson media and two practice sites are not part
of the build:

| | Feature | Notes |
|---|---|---|
| **Works with no internet** | Sign-in, class control (seats, input lock, remote control), recording, assignments, assessments and timed tests, gradebook and reports, round table, pronunciation and text-to-speech, and the lesson text and exercises stored in the database | Served by the Docker stack on the server PC. The pronunciation voices (Piper, eSpeak-NG) are built into the server image during the install. |
| **Needs the local services set up** | Class audio, screen broadcast and other live audio/video | Runs on the self-hosted **LiveKit** container. Works only when the stack is running, `HOST_IP` is the server's real address (`192.168.1.100`), the LiveKit key and secret are set in `.env` (`Install-Server.ps1` generates them) and TCP 7881 + UDP 7882-7892 are open. Teachers must use `https://` for the microphone and screen-share (step 8). |
| | Student dictionary | Needs `dictionary.db` copied to the server (step 4); otherwise it reports "unavailable". |
| **Loads from the internet - missing when offline** | Some lesson pictures | Pictures in the conversation & role-play, daily routines, describing people & places, shopping & travel and writing-assessment lessons are stored as links to `images.openai.com`. Offline, these pictures do not load. |
| | Lesson videos | The lessons look for video files under `/videos/` and `/data/`, which are not in the project, the web image or the station installer. Ten B2/C1 lessons then fall back to a copy on `commondatastorage.googleapis.com`, which needs internet. Without internet, or in lessons that have no such fallback, the video does not play. |
| **Not included in this build** | The **Loecsen** speaking-practice pages and the **LingoHut** language games in the student console | The `loecsen/` and `LingoHut/` folders are not packaged in the web image or the station installer, so those panels do not show their content, with or without internet. |

Live class translation is removed from this build (see the table above), so it never needs internet.

---

## What you need

| | |
|---|---|
| **Server PC** | Windows 10/11, 16 GB RAM recommended, Docker Desktop, a wired LAN connection. **Internet during install only.** |
| **Station PCs** | Windows 10/11 on the same LAN, administrator rights to install |
| **Build PC** | Node.js >= 24.14 and npm >= 11, internet during the build. Can be the server PC. |
| **Dictionary file** | `apps\server\LabData\dictionary\dictionary.db` (+ `dictionary.manifest.json`). It is not in git - copy it with the project (step 4). |

---

## Part 1 - Server PC

Run every command from the project root (the folder containing `docker-compose.yml`),
in an **elevated PowerShell** (right-click PowerShell > Run as administrator).

### 1. Install Docker Desktop

Install from docker.com, reboot, open it once and wait for **"Engine running"**. Then in
*Settings > General* tick **Start Docker Desktop when you sign in**. Confirm:

```powershell
docker --version
docker compose version
```

### 2. Give the server its fixed address, 192.168.1.100

The stations, the HTTPS certificate and LiveKit's audio/video all assume this exact
address. List your adapters, then set the real LAN one (never a VMware / Hyper-V / WSL one):

```powershell
.\deploy\Set-ServerStaticIP.ps1
.\deploy\Set-ServerStaticIP.ps1 -InterfaceAlias "Ethernet" -Gateway 192.168.1.1 -DnsServers 192.168.1.1,8.8.8.8
```

`-Gateway`/`-DnsServers` keep this PC online for the install (use your router's address).
Do this at the keyboard - the address changes immediately.

Prefer to do it by hand? *Settings > Network > your adapter > IP assignment > Manual >
IPv4*: IP `192.168.1.100`, prefix `24`, gateway = your router, DNS = your router.

> Also reserve `192.168.1.100` in your router (or keep it out of the DHCP pool) so no
> other device is ever handed the same address.

### 3. Get the code

```powershell
git clone -b offline-prod https://github.com/Slog-Solutions/Lab-portal.git "C:\LabPortal"
cd C:\LabPortal
```

(No git on the server? Copy the project folder from a USB stick instead - skip
`node_modules`, it is not needed on the server.)

### 4. Copy the dictionary files

`dictionary.db` is gitignored, so a clone does not contain it. Copy these two files from
the machine you developed on into the same place in the server's project folder:

```
apps\server\LabData\dictionary\dictionary.db
apps\server\LabData\dictionary\dictionary.manifest.json
```

Without them everything still works, but the student dictionary reports "unavailable".

### 5. Run the installer script

```powershell
.\deploy\Install-Server.ps1
```

This is the whole server install. It checks Docker and the `192.168.1.100` address,
creates `.env` with freshly generated secrets, opens the firewall
(TCP 80/443, TCP 7881, UDP 7882-7892), builds and starts everything, waits until it is
healthy, creates the demo accounts on a fresh database and installs the dictionary.
The first run takes several minutes (it downloads images and builds). It is **safe to
re-run** - an existing `.env`, database and dictionary are never overwritten.

If PowerShell refuses to run it: `powershell -ExecutionPolicy Bypass -File .\deploy\Install-Server.ps1`

### 6. Verify

```powershell
docker compose ps                                     # postgres, redis, livekit, server, web = Up
curl.exe -s -o NUL -w "%{http_code}`n" http://192.168.1.100/healthz     # 200
docker compose logs server | Select-String "translation"  # "live class translation is disabled"
docker compose logs server | Select-String "dictionary"   # "dictionary.db loaded from ..."
```

Then, from **another PC** on the LAN, open `https://192.168.1.100/` and sign in as
`ADMIN-001` with the initial admin password (step 7). The browser warns about the certificate (it is self-signed) -
continue once, or trust it as in step 8. There must be **no "Speech Translation" entry**
in the left menu and no "Live translation" row in the class broadcast panel.

### 7. Change the demo passwords

The first install creates these demo accounts:

| Service number | Initial password | Role |
|---|---|---|
| `ADMIN-001` | `<initial admin password>` | Admin |
| `TCH-001`..`TCH-003` | `<initial teacher password>` | Teacher |
| `STU-001`..`STU-040` | `<initial student password>` | Student |

The initial passwords are deliberately not written in this guide. `Install-Server.ps1` prints them in
its final summary, and they are defined in `apps/server/prisma/seed.ts`. Change them from the admin
console (*Users*) before real use.

### 8. (Optional) Stop the certificate warning on teacher PCs

Teachers must use **https** - browsers only allow the microphone and screen-share on a
secure page. To trust the server's certificate, on the server:

```powershell
docker compose cp web:/etc/nginx/certs/tls.crt .\lab-ca.crt
```

Copy `lab-ca.crt` to each teacher PC and, as Administrator there:

```powershell
Import-Certificate -FilePath .\lab-ca.crt -CertStoreLocation Cert:\LocalMachine\Root
```

### 9. Make it survive power cuts

Containers restart on their own (`restart: unless-stopped`), but only once Docker is up.
For an unattended server: enable Windows auto-login (`netplwiz`) so Docker Desktop starts
after a reboot, and in the PC's BIOS set **Restore on AC power loss = On**.

---

## Part 2 - Build the station installer

On a PC with Node.js >= 24.14 and internet (the server PC works too):

```powershell
.\deploy\Build-Installer.ps1
```

It installs dependencies, builds the web app **with translation switched off**, packages the
installer, and then checks that the installer really carries `http://192.168.1.100` and
contains no translation UI. Output:

```
apps\desktop\release-offline\LabPortal-Offline-Setup-0.1.0.exe
```

It writes to its own `release-offline` folder with its own file name, so it can never overwrite
or be mixed up with the online build's installer in `apps\desktop\release`.

Re-run it any time you change code. (`-SkipInstall` skips `npm ci` when `node_modules`
is already complete.)

---

## Part 3 - Each station PC

1. Copy `LabPortal-Offline-Setup-0.1.0.exe` to the station (USB / network share).
2. Run it and accept the administrator prompt. It installs to `C:\Program Files\LabPortal\`
   and starts at login.
3. Launch **LabPortal**. It already knows the server - **there is nothing to configure**.
   You should see the *Student sign in* screen with the Sign in button enabled.
4. Write the system number (1-40) on the monitor. Students enter it at sign-in; two PCs
   must never share a number.

Students sign in with service number + password + system number.
Teachers/admins use the browser at `https://192.168.1.100/`.

---

## Part 4 - Prove it runs offline

After the install is done, **disconnect the server PC from the internet** (unplug the
uplink to your router's WAN, or disable the gateway) and check:

1. `docker compose restart` - everything comes back `Up (healthy)` with no pulls.
2. A station signs in; the teacher starts a class and broadcasts; students hear audio.
3. Recording, the dictionary, pronunciation, an assignment and the gradebook all work.
4. No "Speech Translation" menu item, no language selector on the student screen.

If all four pass, the lab's core functions are offline-ready. The internet-hosted lesson media and
the unpackaged Loecsen/LingoHut panels listed in [What works without internet](#what-works-without-internet)
will still not show.

---

## Day-to-day

| Task | Command (project root) |
|---|---|
| Status | `docker compose ps` |
| Live logs | `docker compose logs -f server` |
| Stop / start | `docker compose stop` / `docker compose start` |
| Apply a code update | `git pull` then `.\deploy\Install-Server.ps1` (needs internet; your data is kept) |
| Back up the database | `docker compose exec -T postgres sh -c "pg_dump -U labportal labportal > /tmp/lab.sql"` then `docker compose cp postgres:/tmp/lab.sql .\labportal-backup.sql` |
| Restore it | `docker compose cp .\labportal-backup.sql postgres:/tmp/lab.sql` then `docker compose exec -T postgres psql -U labportal -d labportal -f /tmp/lab.sql` |
| Station says "connecting..." forever | Check the server is up and the station can reach `http://192.168.1.100/healthz` |

Recordings and uploads live in the `lab-data` Docker volume; the database in `postgres-data`.
The database backup above does **not** include recordings/uploads (`lab-data`).
**`docker compose down -v` deletes both** - never use `-v` unless you mean to wipe the lab.

### Installing on a PC with no internet

Build once on a PC that has internet, move the images, start without building:

```powershell
# On the connected PC, after Install-Server.ps1 has built everything:
docker save lab-portal/server:offline lab-portal/web:offline postgres:16-alpine redis:7-alpine livekit/livekit-server:v1.13.6 -o lab-images.tar

# On the offline server PC (copy lab-images.tar + the project folder over by USB):
docker load -i lab-images.tar
.\deploy\Install-Server.ps1 -NoBuild
```

### If the server address ever has to change

It is meant to be constant. If the lab network is re-addressed, change `HOST_IP` with
`.\set-host-ip.ps1 -Ip <new-ip>` (server), edit `apps\desktop\build\server-config.json`,
rebuild the installer (Part 2) and re-install the stations - or run
`C:\Program Files\LabPortal\resources\set-server-ip.ps1 -Ip <new-ip>` on each station.

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `Install-Server.ps1` says the PC does not have 192.168.1.100 | Do step 2. The check exists because a different IP means students connect but hear nothing. |
| Install fails while pulling/building | The first install needs internet - check the server PC is online (or use the no-internet path above). |
| Students connect but no audio/video | Firewall: TCP 7881 and UDP 7882-7892 must be open (the script does this) and the server must really be `192.168.1.100`. |
| Teacher has no mic / screen-share button | Opened over `http://`. Use `https://192.168.1.100/` (and trust the certificate, step 8). |
| Browser says the certificate is not trusted | Expected on first visit - self-signed. Step 8 removes it. |
| "System number N is already in use" | Two stations share a number; each needs its own 1-40. |
| Dictionary "unavailable" | `dictionary.db` was not copied (step 4). Copy it and re-run `Install-Server.ps1`. |
| Nothing works after a reboot | Docker Desktop is not running - see step 9. |
| `Build-Installer.ps1` warns "Packaging failed once" / `EPERM ... rename` | A transient file lock (OneDrive or antivirus). The script retries by itself and normally succeeds; if it fails twice, build from a folder outside OneDrive (e.g. `C:\LabPortal`). |
| `ERR_UPDATER_CHANNEL_FILE_NOT_FOUND` in station logs | No auto-update has been published to the server yet. Harmless. |

---

## What was removed in this branch

- `services/translator/` (the Azure and GPU translation engines) and the
  `translator` / `translator-azure` containers.
- All Azure / translator settings (`AZURE_SPEECH_KEY`, `TRANSLATOR_*`) from `.env`.
- The **Speech Translation** page, the teacher's **Live translation** control, and the
  student **Listen in** language bar are not built into the web app
  (`VITE_FEATURE_TRANSLATION=false`), and the server sends no translation state because
  `TRANSLATOR_URL` is never set.
- `VPS-DEPLOY.md` (the online server's runbook).

The translation database tables remain (empty, unused) so the schema stays identical to
the online build and the two branches can share future fixes.
