<#
  Starts both the backend (Flask or FastAPI) and Next.js frontend in separate PowerShell windows.
  Prereqs:
  - Backend deps installed (see backend/README.md)
  - Frontend deps installed (npm install at repo root)

  Usage examples (PowerShell):
    .\run_dev.ps1                    # Flask if backend/app.py exists, otherwise FastAPI on 5001
    .\run_dev.ps1 -FastAPI           # Force FastAPI on 5001
    .\run_dev.ps1 -FastAPI -Port 7001 # FastAPI on custom port
#>

Param(
  [switch]$FastAPI,
  [int]$Port = 5001
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Repo root: $root" -ForegroundColor Cyan

if (-not (Test-Path "$root/backend")) {
  throw "backend folder not found."
}
if (-not (Test-Path "$root/package.json")) {
  throw "package.json not found at repo root."
}

$backendDir = Join-Path $root 'backend'
$flaskEntrypoint = Join-Path $backendDir 'app.py'
$runBackendPs1   = Join-Path $backendDir 'run_backend.ps1'
$runFastapiPs1   = Join-Path $backendDir 'run_fastapi.ps1'

if (-not (Test-Path $runFastapiPs1) -and -not (Test-Path $runBackendPs1)) {
  throw "Neither run_fastapi.ps1 nor run_backend.ps1 was found in backend/"
}

# Decide which backend to launch
$useFastApi = $FastAPI -or (-not (Test-Path $flaskEntrypoint))
if ($useFastApi) {
  if (-not (Test-Path $runFastapiPs1)) { throw "run_fastapi.ps1 not found in backend/" }
  Write-Host "Launching FastAPI backend (port $Port)..." -ForegroundColor Green
  Start-Process -FilePath "powershell.exe" -WorkingDirectory $backendDir -ArgumentList @(
    "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "run_fastapi.ps1", "-Port", "$Port"
  )
  $backendUrl = "http://127.0.0.1:$Port"
} else {
  if (-not (Test-Path $runBackendPs1)) { throw "run_backend.ps1 not found in backend/" }
  Write-Host "Launching Flask backend..." -ForegroundColor Green
  Start-Process -FilePath "powershell.exe" -WorkingDirectory $backendDir -ArgumentList @(
    "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "run_backend.ps1"
  )
  $backendUrl = "http://127.0.0.1:5000"
}

# Start frontend in new window
Write-Host "Launching frontend..." -ForegroundColor Green
Start-Process -FilePath "powershell.exe" -WorkingDirectory "$root" -ArgumentList @(
  "-NoExit", "-Command", "npm run dev"
)

Write-Host ("Both processes started. Backend: {0}  Frontend: http://localhost:3000" -f $backendUrl) -ForegroundColor Yellow
