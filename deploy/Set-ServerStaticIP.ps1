<#
.SYNOPSIS
  Gives the lab server PC the fixed address 192.168.1.100.

.DESCRIPTION
  The whole offline lab is built around one constant server address:
  the station installers point at it, the HTTPS certificate is issued for it
  and LiveKit advertises it for audio/video. This sets it as a static IPv4
  address on the network adapter you name.

  Run as Administrator. Run it with no arguments first to list the adapters,
  then run it again with -InterfaceAlias.

  Keeping internet for the first install: pass your router's address as
  -Gateway (and a DNS server) so this PC can still reach the internet while
  Docker downloads the images. After the install the lab no longer needs it.

  The change takes effect immediately and can drop an active remote session
  on that adapter - do it at the keyboard.

.PARAMETER InterfaceAlias
  Name of the real WiFi/Ethernet adapter, exactly as listed (e.g. "Ethernet").
  Never a VMware / Hyper-V / vEthernet / WSL adapter.

.PARAMETER Gateway
  Router address, e.g. 192.168.1.1. Needed only if this PC must keep internet.

.PARAMETER DnsServers
  DNS servers, e.g. 192.168.1.1,8.8.8.8. Needed only with -Gateway.

.PARAMETER PrefixLength
  Subnet prefix. 24 (255.255.255.0) unless your lab network says otherwise.

.PARAMETER Force
  Do not ask for confirmation.

.EXAMPLE
  .\deploy\Set-ServerStaticIP.ps1
.EXAMPLE
  .\deploy\Set-ServerStaticIP.ps1 -InterfaceAlias "Ethernet" -Gateway 192.168.1.1 -DnsServers 192.168.1.1,8.8.8.8

.NOTES
  To undo and go back to DHCP:
    Set-NetIPInterface -InterfaceAlias "Ethernet" -Dhcp Enabled
    Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ResetServerAddresses
#>
[CmdletBinding()]
param(
  [string]$InterfaceAlias,
  [string]$Gateway,
  [string[]]$DnsServers,
  [int]$PrefixLength = 24,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$ServerIp = '192.168.1.100'
$virtualPattern = 'VMware|VirtualBox|Hyper-V|vEthernet|Virtual|WSL|Loopback|Bluetooth'

$principal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw 'Run this from an elevated PowerShell (right-click PowerShell > Run as administrator).'
}

if (-not $InterfaceAlias) {
  Write-Host 'Network adapters on this PC (pick the real WiFi / Ethernet one):' -ForegroundColor Cyan
  Get-NetAdapter | Where-Object { $_.Status -eq 'Up' } | ForEach-Object {
    $ips = (Get-NetIPAddress -InterfaceIndex $_.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | ForEach-Object { $_.IPAddress }) -join ', '
    $tag = if ($_.InterfaceDescription -match $virtualPattern -or $_.Name -match $virtualPattern) { '  <- virtual, do NOT use' } else { '' }
    '{0,-24} {1,-16} {2}{3}' -f $_.Name, $ips, $_.InterfaceDescription, $tag
  }
  Write-Host ''
  Write-Host 'Then run:  .\deploy\Set-ServerStaticIP.ps1 -InterfaceAlias "<name>" [-Gateway 192.168.1.1 -DnsServers 192.168.1.1,8.8.8.8]'
  return
}

$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction SilentlyContinue
if (-not $adapter) { throw "No adapter named '$InterfaceAlias'. Run this script with no arguments to list them." }
if ($adapter.InterfaceDescription -match $virtualPattern -or $adapter.Name -match $virtualPattern) {
  throw "'$InterfaceAlias' is a virtual adapter - stations cannot reach it. Choose the real WiFi/Ethernet adapter."
}

$taken = Get-NetIPAddress -AddressFamily IPv4 -IPAddress $ServerIp -ErrorAction SilentlyContinue
if ($taken -and $taken.InterfaceAlias -eq $InterfaceAlias) {
  Write-Host "$InterfaceAlias already has $ServerIp. Nothing to do." -ForegroundColor Green
  return
}

Write-Host "About to set '$InterfaceAlias' to static $ServerIp/$PrefixLength" -ForegroundColor Yellow
if ($Gateway) { Write-Host "  gateway: $Gateway" }
if ($DnsServers) { Write-Host "  DNS:     $($DnsServers -join ', ')" }
if (-not $Gateway) { Write-Host '  no gateway: this PC will have NO internet on that adapter afterwards.' -ForegroundColor Yellow }
if (-not $Force) {
  $answer = Read-Host 'Continue? (y/N)'
  if ($answer -notmatch '^[yY]') { Write-Host 'Cancelled.'; return }
}

Set-NetIPInterface -InterfaceAlias $InterfaceAlias -AddressFamily IPv4 -Dhcp Disabled
Get-NetIPAddress -InterfaceAlias $InterfaceAlias -AddressFamily IPv4 -ErrorAction SilentlyContinue | Remove-NetIPAddress -Confirm:$false
if ($Gateway) {
  Get-NetRoute -InterfaceAlias $InterfaceAlias -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Remove-NetRoute -Confirm:$false
  New-NetIPAddress -InterfaceAlias $InterfaceAlias -IPAddress $ServerIp -PrefixLength $PrefixLength -DefaultGateway $Gateway | Out-Null
} else {
  New-NetIPAddress -InterfaceAlias $InterfaceAlias -IPAddress $ServerIp -PrefixLength $PrefixLength | Out-Null
}
if ($DnsServers) { Set-DnsClientServerAddress -InterfaceAlias $InterfaceAlias -ServerAddresses $DnsServers }

Write-Host ''
Write-Host "Done. '$InterfaceAlias' is now $ServerIp/$PrefixLength." -ForegroundColor Green
Get-NetIPAddress -InterfaceAlias $InterfaceAlias -AddressFamily IPv4 | Format-Table IPAddress, PrefixLength, PrefixOrigin -AutoSize
Write-Host 'Next: .\deploy\Install-Server.ps1'
