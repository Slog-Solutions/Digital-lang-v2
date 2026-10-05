<#
.SYNOPSIS
  One-command install of the Lab Portal OFFLINE server stack on this PC.

.DESCRIPTION
  Run once on the lab server PC, as Administrator, from anywhere inside the
  project folder. Needs Docker Desktop running and INTERNET for this first
  run only (it pulls the base images and builds the server and web images).
  After it finishes, the lab runs with no internet at all.

  What it does, in order:
    1. Checks it is elevated, Docker is running, and this PC really has the
       fixed lab address 192.168.1.100 (LiveKit advertises that address for
       audio/video, so a different IP means students connect but hear nothing).
    2. Creates .env from .env.docker.example with freshly generated secrets,
       or - if .env exists - pins HOST_IP to 192.168.1.100 and fills in any
       secret that is still a placeholder. Real secrets are never replaced
       (the database was created with them).
    3. Opens the Windows Firewall ports (TCP 80/443, TCP 7881, UDP 7882-7892).
    4. docker compose up -d --build, then waits for the server and web to be
       healthy.
    5. First install only: creates the demo admin/teacher/student accounts
       and the CEFR course content. An existing database is never re-seeded.
    6. Copies the offline dictionary into the data volume if the file is
       present at apps\server\LabData\dictionary\ and not already installed.

  Safe to re-run: it is how you apply an update after pulling new code.

.PARAMETER SkipIpCheck
  Do not require this PC to hold 192.168.1.100. Only for staging a build on
  a different machine; the stack will not carry audio/video to stations.

.PARAMETER SkipFirewall
  Do not touch Windows Firewall rules.

.PARAMETER NoSeed
  Never create the demo accounts, even on an empty database.

.PARAMETER NoBuild
  Start from images that are already on this PC (e.g. loaded with
  'docker load' from another machine) instead of building them. This is the
  only mode that works with no internet at all. See OFFLINE-DEPLOY.md,
  "Installing on a PC with no internet".

.EXAMPLE
  .\deploy\Install-Server.ps1
#>
[CmdletBinding()]
param(
  [switch]$SkipIpCheck,
  [switch]$SkipFirewall,
  [switch]$NoSeed,
  [switch]$NoBuild
)

$ErrorActionPreference = 'Stop'
$ServerIp = '192.168.1.100'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Step([string]$msg) { Write-Host ''; Write-Host "== $msg" -ForegroundColor Cyan }
function Fail([string]$msg) { Write-Host ''; Write-Host "ERROR: $msg" -ForegroundColor Red; exit 1 }

# Quiet native-command check: true when the command exits 0. Goes through
# cmd so docker's stderr never becomes a PowerShell error record.
function Test-Native([string]$commandLine) {
  cmd /c "$commandLine >nul 2>&1"
  return ($LASTEXITCODE -eq 0)
}

function New-Secret {
  $bytes = New-Object byte[] 32
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $rng.Dispose()
  return (($bytes | ForEach-Object { $_.ToString('x2') }) -join '')
}

function Get-EnvValue([string]$content, [string]$key) {
  $m = [regex]::Match($content, "(?m)^$key=([^\r\n]*)")
  if ($m.Success) { return $m.Groups[1].Value.Trim() }
  return $null
}

function Set-EnvValue([string]$content, [string]$key, [string]$value) {
  if ($content -match "(?m)^$key=") {
    return [regex]::Replace($content, "(?m)^$key=[^\r\n]*", "$key=$value")
  }
  return $content.TrimEnd() + "`r`n$key=$value`r`n"
}

# ---------------------------------------------------------------- 1. checks
Step 'Checking this PC'

$principal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Fail 'Run this from an elevated PowerShell (right-click PowerShell > Run as administrator).'
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Fail 'Docker is not installed. Install Docker Desktop first (OFFLINE-DEPLOY.md, step 1).'
}
if (-not (Test-Native 'docker info')) {
  Fail 'Docker is installed but not running. Start Docker Desktop, wait for "Engine running", then re-run.'
}
Write-Host 'Docker is running.'

$hasIp = [bool](Get-NetIPAddress -AddressFamily IPv4 -IPAddress $ServerIp -ErrorAction SilentlyContinue)
if ($hasIp) {
  Write-Host "This PC holds $ServerIp."
} elseif ($SkipIpCheck) {
  Write-Warning "This PC does NOT hold $ServerIp - continuing because of -SkipIpCheck. Stations will not get audio/video from this machine."
} else {
  Fail "This PC does not have the fixed lab address $ServerIp. Run .\deploy\Set-ServerStaticIP.ps1 first (see OFFLINE-DEPLOY.md, step 2)."
}

# ------------------------------------------------------------------- 2. .env
Step 'Preparing .env'
$envFile = Join-Path $root '.env'
$example = Join-Path $root '.env.docker.example'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

if (Test-Path $envFile) {
  $content = [System.IO.File]::ReadAllText($envFile)
  Write-Host '.env already exists - keeping your secrets.'
} else {
  $content = [System.IO.File]::ReadAllText($example)
  Write-Host 'Created .env from .env.docker.example.'
}

if ((Get-EnvValue $content 'HOST_IP') -ne $ServerIp) {
  Write-Host "Pinning HOST_IP=$ServerIp (the lab server address is fixed)."
}
$content = Set-EnvValue $content 'HOST_IP' $ServerIp

foreach ($key in 'POSTGRES_PASSWORD', 'JWT_SECRET', 'LIVEKIT_API_SECRET') {
  $current = Get-EnvValue $content $key
  if ([string]::IsNullOrEmpty($current) -or $current -like 'change-me*') {
    $content = Set-EnvValue $content $key (New-Secret)
    Write-Host "Generated a new $key."
  }
}
[System.IO.File]::WriteAllText($envFile, $content, $utf8NoBom)

$httpPort = Get-EnvValue $content 'HTTP_PORT'
$httpsPort = Get-EnvValue $content 'HTTPS_PORT'
if (-not $httpPort) { $httpPort = '80' }
if (-not $httpsPort) { $httpsPort = '443' }

# --------------------------------------------------------------- 3. firewall
if ($SkipFirewall) {
  Step 'Skipping firewall (-SkipFirewall)'
} else {
  Step 'Opening Windows Firewall ports'
  $rules = @(
    @{ Name = 'LabPortal web (HTTP/HTTPS)'; Protocol = 'TCP'; Ports = "$httpPort,$httpsPort" },
    @{ Name = 'LabPortal media TCP'; Protocol = 'TCP'; Ports = '7881' },
    @{ Name = 'LabPortal media UDP'; Protocol = 'UDP'; Ports = '7882-7892' }
  )
  foreach ($r in $rules) {
    Get-NetFirewallRule -DisplayName $r.Name -ErrorAction SilentlyContinue | Remove-NetFirewallRule
    New-NetFirewallRule -DisplayName $r.Name -Direction Inbound -Protocol $r.Protocol -LocalPort $r.Ports -Action Allow -Profile Any | Out-Null
    Write-Host "Allowed $($r.Protocol) $($r.Ports)"
  }
}

# ------------------------------------------------------------------ 4. stack
if ($NoBuild) {
  Step 'Starting the stack from the images already on this PC (-NoBuild)'
  docker compose up -d
} else {
  Step 'Building and starting the stack (first run takes several minutes and needs internet)'
  docker compose up -d --build
}
if ($LASTEXITCODE -ne 0) {
  Fail 'docker compose failed. If it could not download anything, this PC has no internet - build once where there is, then move the images (OFFLINE-DEPLOY.md) and use -NoBuild.'
}

function Wait-Healthy([string]$service, [int]$timeoutSec) {
  $id = (docker compose ps -q $service | Select-Object -First 1)
  if (-not $id) { Fail "Service '$service' is not running. Check: docker compose logs $service" }
  $deadline = (Get-Date).AddSeconds($timeoutSec)
  while ((Get-Date) -lt $deadline) {
    $status = (docker inspect -f '{{.State.Health.Status}}' $id).Trim()
    if ($status -eq 'healthy') { Write-Host "$service is healthy."; return }
    Start-Sleep -Seconds 3
  }
  Fail "Service '$service' did not become healthy in $timeoutSec s. Check: docker compose logs $service"
}
Step 'Waiting for the services to be healthy'
Wait-Healthy 'postgres' 120
Wait-Healthy 'server' 240
Wait-Healthy 'web' 120

# -------------------------------------------------------------------- 5. seed
if ($NoSeed) {
  Step 'Skipping account creation (-NoSeed)'
} else {
  Step 'Checking for existing accounts'
  $userCount = ('SELECT count(*) FROM "User";' | docker compose exec -T postgres psql -U labportal -d labportal -tA)
  if ($LASTEXITCODE -ne 0) { Fail 'Could not query the database. Check: docker compose logs postgres' }
  if ([int]($userCount | Select-Object -First 1) -eq 0) {
    Write-Host 'Empty database - creating the demo admin, teacher and student accounts.'
    docker compose exec -T server npx tsx prisma/seed.ts
    if ($LASTEXITCODE -ne 0) { Fail 'Seeding failed. Check: docker compose logs server' }
    Write-Host 'Loading the CEFR A1/A2/B1 course content.'
    docker compose exec -T server npx tsx prisma/seed-cefr-content.ts
    if ($LASTEXITCODE -ne 0) { Write-Warning 'CEFR content seed failed - the lab still works; re-run it by hand later.' }
  } else {
    Write-Host 'Accounts already exist - not seeding (your data is untouched).'
  }
}

# ---------------------------------------------------------------- 6. dictionary
Step 'Offline dictionary'
$dictDir = Join-Path $root 'apps\server\LabData\dictionary'
$dictDb = Join-Path $dictDir 'dictionary.db'
if (Test-Native 'docker compose exec -T server test -f /data/LabData/dictionary/dictionary.db') {
  Write-Host 'Already installed in the data volume.'
} elseif (Test-Path $dictDb) {
  Write-Host 'Installing dictionary.db into the data volume.'
  docker compose exec -T server mkdir -p /data/LabData/dictionary
  docker compose cp $dictDb server:/data/LabData/dictionary/dictionary.db
  $manifest = Join-Path $dictDir 'dictionary.manifest.json'
  if (Test-Path $manifest) { docker compose cp $manifest server:/data/LabData/dictionary/dictionary.manifest.json }
  docker compose restart server | Out-Null
  Wait-Healthy 'server' 120
} else {
  Write-Warning "dictionary.db not found at $dictDb - the student dictionary will say 'unavailable'. Copy it there and re-run this script (OFFLINE-DEPLOY.md, step 5)."
}

# ----------------------------------------------------------------- summary
Step 'Done'
Write-Host "Teacher / admin console : https://$ServerIp/   (browser; accept the certificate warning once)" -ForegroundColor Green
Write-Host "Station address         : http://$ServerIp     (baked into the station installer)" -ForegroundColor Green
Write-Host ''
Write-Host 'Demo accounts (change these before real use):'
Write-Host '  ADMIN-001 / Admin@12345    TCH-001 / Teacher@12345    STU-001..STU-040 / Student@12345'
Write-Host ''
Write-Host 'Check status any time with:  docker compose ps'
