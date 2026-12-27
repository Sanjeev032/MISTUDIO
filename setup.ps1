# Windows: powershell -ExecutionPolicy Bypass -File .\setup.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
function Have($name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
}
function Install($id) {
  if (-not (Have winget)) { throw "winget is missing. Install 'App Installer' from the Microsoft Store." }
  winget install --id $id -e --source winget --accept-package-agreements --accept-source-agreements
  if ($LASTEXITCODE -ne 0) { throw "Could not install $id" }
  Refresh-Path
}

if (Have git) { "OK   git" } else { Install "Git.Git" }

if (-not (Have node)) { Install "OpenJS.NodeJS.LTS" }
if ([int](node -p "process.versions.node.split('.')[0]") -lt 22) {
  throw "Node is older than version 22. Update it, then run this again."
}
"OK   node $(node -v)"

if (Have gitleaks) { "OK   gitleaks" } else { Install "Gitleaks.Gitleaks" }

node setup.mjs
if ($LASTEXITCODE -ne 0) { throw "Setup failed. See the messages above." }
