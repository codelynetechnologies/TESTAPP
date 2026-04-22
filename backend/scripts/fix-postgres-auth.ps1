param(
  [string]$PgUser = "postgres",
  [string]$NewPassword = "postgres",
  [string]$ServiceName = "postgresql-x64-18",
  [string]$PgBinDir = "C:\Program Files\PostgreSQL\18\bin",
  [string]$PgDataDir = "C:\Program Files\PostgreSQL\18\data"
)

$ErrorActionPreference = "Stop"

function Ensure-Admin {
  $currentUser = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = New-Object Security.Principal.WindowsPrincipal($currentUser)
  if (-not $principal.IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)) {
    throw "Run this script in an Administrator PowerShell window."
  }
}

function Write-Step {
  param([string]$Message)
  $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  Write-Host "[$ts] $Message"
}

Ensure-Admin

$projectRoot = Split-Path -Parent $PSScriptRoot
$logDir = Join-Path $projectRoot "logs"
if (-not (Test-Path $logDir)) {
  New-Item -Path $logDir -ItemType Directory | Out-Null
}

$logFile = Join-Path $logDir ("postgres-fix-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".log")
Start-Transcript -Path $logFile -Append | Out-Null

try {
  $hbaFile = Join-Path $PgDataDir "pg_hba.conf"
  $hbaBackup = Join-Path $PgDataDir ("pg_hba.conf.backup." + (Get-Date -Format "yyyyMMdd-HHmmss"))
  $psqlExe = Join-Path $PgBinDir "psql.exe"

  Write-Step "Backing up pg_hba.conf to $hbaBackup"
  Copy-Item $hbaFile $hbaBackup -Force

  Write-Step "Switching localhost auth to trust (temporary)"
  $hbaContent = Get-Content $hbaFile
  $hbaContent = $hbaContent -replace '(127\.0\.0\.1/32\s+)scram-sha-256', '$1trust'
  $hbaContent = $hbaContent -replace '(::1/128\s+)scram-sha-256', '$1trust'
  Set-Content -Path $hbaFile -Value $hbaContent

  Write-Step "Restarting PostgreSQL service: $ServiceName"
  Restart-Service $ServiceName -Force
  Start-Sleep -Seconds 2

  Write-Step "Updating password for user '$PgUser'"
  & $psqlExe -U $PgUser -h localhost -p 5432 -d postgres -c "ALTER USER $PgUser WITH PASSWORD '$NewPassword';"

  Write-Step "Restoring original pg_hba.conf"
  Copy-Item $hbaBackup $hbaFile -Force

  Write-Step "Restarting PostgreSQL service with secure auth restored"
  Restart-Service $ServiceName -Force
  Start-Sleep -Seconds 2

  Write-Step "Verifying connection with new password"
  $env:PGPASSWORD = $NewPassword
  & $psqlExe -U $PgUser -h localhost -p 5432 -d postgres -c "SELECT current_user;"
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue

  Write-Step "SUCCESS: PostgreSQL authentication reset complete."
  Write-Step "Log file: $logFile"
}
catch {
  Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
  throw
}
finally {
  Stop-Transcript | Out-Null
}
