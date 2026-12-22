# Installs the Infinity content agent on Windows and starts it. Safe to run again.
$ErrorActionPreference = 'Stop'
$folder = Join-Path $HOME 'Instagram-automation'
$branch = 'claude/sweet-goodall-i50tuc'

function Update-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') + ';' + (Join-Path $HOME '.local\bin')
}
function Test-Tool($name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }
function Test-Step($what) { if ($LASTEXITCODE -ne 0) { throw "$what failed. Copy the lines above and send them to Claude (never your token)." } }
function Test-Node {
  if (-not (Test-Tool 'node')) { return $false }
  return ([version]((node --version).TrimStart('v')) -ge [version]'22.18.0')
}

Update-Path
Write-Host 'Installing what is missing. Say Yes if Windows asks for permission.'
if (-not (Test-Node)) { winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements; Update-Path }
if (-not (Test-Node)) { throw 'Node.js 22.18 or newer is needed. Install it from https://nodejs.org, then run this again.' }
if (-not (Test-Tool 'git')) { winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements; Update-Path }
if (-not (Test-Tool 'git')) { throw 'Git is needed. Install it from https://git-scm.com, then run this again.' }
if (-not (Test-Tool 'claude')) { Invoke-RestMethod https://claude.ai/install.ps1 | Invoke-Expression; Update-Path }
if (-not (Test-Tool 'claude')) { throw 'Claude Code did not install. Close this window, open PowerShell again and run this again.' }

# The voice needs Microsoft's Visual C++ runtime.
if (-not (Test-Path (Join-Path $env:SystemRoot 'System32\msvcp140_atomic_wait.dll'))) { winget install --id Microsoft.VCRedist.2015+.x64 -e --accept-source-agreements --accept-package-agreements }

if (Test-Path (Join-Path $folder '.git')) {
  Set-Location $folder
  # npm rewrites this file on some PCs, which would block the update. It holds no settings of yours.
  git checkout -- package-lock.json
  git pull --ff-only origin $branch
  Test-Step 'Updating the agent'
} else {
  if (Test-Path $folder) { throw "The folder $folder already exists and is not the agent. Rename it, then run this again." }
  git clone -b $branch https://github.com/harshavardhangowda525-spec/Instagram-automation.git $folder
  Test-Step 'Downloading the agent'
  Set-Location $folder
}
npm.cmd install --no-audit --no-fund
Test-Step 'Installing the agent'
npm.cmd run setup
Test-Step 'Setup'
Start-Process -FilePath (Join-Path $folder 'start-agent.cmd') -WorkingDirectory $folder
Write-Host ''
Write-Host 'The agent is running in its own window. Your page opens in the browser: http://localhost:4600' -ForegroundColor Green
