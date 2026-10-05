<#
.SYNOPSIS
  Builds the OFFLINE station installer (LabPortal-Offline-Setup-<version>.exe).

.DESCRIPTION
  Run on a build PC with Node.js >= 24.14 and internet (npm needs it once;
  the finished installer needs none). It:
    1. checks the baked server address is 192.168.1.100,
    2. installs dependencies (skip with -SkipInstall),
    3. builds the shared package and the web app WITH LIVE TRANSLATION OFF
       (VITE_FEATURE_TRANSLATION=false) - the web bundle is what the station
       shows,
    4. packages the Windows installer with electron-builder into its OWN
       folder, apps\desktop\release-offline, so an online (VPS) installer in
       apps\desktop\release is never overwritten or mistaken for this one, and
    5. verifies the output: the baked address, and no translation UI in the
       bundled web app.

  Output: apps\desktop\release-offline\LabPortal-Offline-Setup-<version>.exe

.PARAMETER SkipInstall
  Skip 'npm ci' (node_modules is already complete).

.EXAMPLE
  .\deploy\Build-Installer.ps1
#>
[CmdletBinding()]
param(
  [switch]$SkipInstall
)

$ErrorActionPreference = 'Stop'
$ServerUrl = 'http://192.168.1.100'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Step([string]$msg) { Write-Host ''; Write-Host "== $msg" -ForegroundColor Cyan }
function Fail([string]$msg) { Write-Host ''; Write-Host "ERROR: $msg" -ForegroundColor Red; exit 1 }
function Run([string]$what, [scriptblock]$cmd) {
  & $cmd
  if ($LASTEXITCODE -ne 0) { Fail "$what failed (exit $LASTEXITCODE)." }
}

Step 'Checking prerequisites'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fail 'Node.js is not installed (need >= 24.14).' }
$nodeVersion = [version](node -v).TrimStart('v')
if ($nodeVersion -lt [version]'24.14.0') { Fail "Node $nodeVersion is too old - need >= 24.14.0." }
Write-Host "Node $nodeVersion"

$serverConfigPath = Join-Path $root 'apps\desktop\build\server-config.json'
$baked = (Get-Content $serverConfigPath -Raw | ConvertFrom-Json).serverUrl
if ($baked -ne $ServerUrl) { Fail "apps\desktop\build\server-config.json has serverUrl '$baked' - the offline lab must be '$ServerUrl'." }
Write-Host "Baked server address: $baked"

if (-not $SkipInstall) {
  Step 'Installing dependencies (npm ci)'
  Run 'npm ci' { npm ci }
}

Step 'Building shared package and web app (translation OFF)'
$env:VITE_FEATURE_TRANSLATION = 'false'
Run 'shared build' { npm run build --workspace=@lab/shared }
Run 'web build' { npm run build --workspace=@lab/web }

# This folder belongs to this script alone (the online build uses 'release'),
# so it is safe to clear: it guarantees no stale artifact survives.
Step 'Clearing previous offline installer output'
$release = Join-Path $root 'apps\desktop\release-offline'
if (Test-Path $release) { Remove-Item -Recurse -Force $release }

Step 'Packaging the Windows installer'
$builderArgs = @('--config.directories.output=release-offline', '--config.nsis.artifactName=LabPortal-Offline-Setup-${version}.${ext}')
# electron-builder sometimes fails its first run on Windows: a transient file
# lock (OneDrive/antivirus holding the freshly created folder -> "EPERM ...
# rename") or the first-run NSIS cache ("spawn UNKNOWN"). A second attempt
# succeeds in both cases.
& npm run dist:win --workspace=apps/desktop -- @builderArgs
if ($LASTEXITCODE -ne 0) {
  Write-Warning 'Packaging failed once - retrying (usually a transient file lock from OneDrive/antivirus, or the first-run NSIS cache).'
  Run 'electron-builder' { npm run dist:win --workspace=apps/desktop -- @builderArgs }
}

# electron-builder's workspace handling has been seen deleting the root
# package.json; it is tracked in git, so restore it.
if (-not (Test-Path (Join-Path $root 'package.json'))) {
  Write-Warning 'Root package.json was removed by the packager - restoring from git.'
  git restore package.json
}

Step 'Verifying the output'
$installer = Get-ChildItem $release -Filter 'LabPortal-Offline-Setup-*.exe' -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $installer) { Fail 'No installer was produced in apps\desktop\release-offline.' }

$bundledConfig = Join-Path $release 'win-unpacked\resources\server-config.json'
$bundledUrl = (Get-Content $bundledConfig -Raw | ConvertFrom-Json).serverUrl
if ($bundledUrl -ne $ServerUrl) { Fail "The packaged app has serverUrl '$bundledUrl', expected '$ServerUrl'." }

$webDir = Join-Path $release 'win-unpacked\resources\web'
$leak = Get-ChildItem $webDir -Recurse -Filter '*.js' | Select-String -Pattern 'Speech Translation' -List | Select-Object -First 1
if ($leak) { Fail "Translation UI is still in the web bundle ($($leak.Path)). The flag did not apply." }
Write-Host 'Web bundle has no translation UI.'

Step 'Done'
Write-Host "Installer: $($installer.FullName)" -ForegroundColor Green
Write-Host "Server address baked in: $bundledUrl" -ForegroundColor Green
Write-Host 'Copy it to each station (USB / network share) and run it as administrator.'
