$ProgressPreference = 'SilentlyContinue'

$scratchDir = 'C:\Users\LENOVO\.gemini\antigravity\scratch'
$zipPath = Join-Path $scratchDir 'revive-project.zip'
$brainZip = 'C:\Users\LENOVO\.gemini\antigravity\brain\aa66acb5-84fb-4bc2-84dd-5edca93f77f1\revive-project.zip'
$stageDir = Join-Path $scratchDir 'stage_revive'

if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
if (Test-Path $brainZip) { Remove-Item $brainZip -Force }
if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }

New-Item -ItemType Directory -Path $stageDir | Out-Null

Copy-Item (Join-Path $scratchDir 'START.bat') $stageDir
Copy-Item (Join-Path $scratchDir 'START_DESKTOP.bat') $stageDir
Copy-Item (Join-Path $scratchDir 'STOP.bat') $stageDir
if (Test-Path (Join-Path $scratchDir 'README.md')) {
    Copy-Item (Join-Path $scratchDir 'README.md') $stageDir
}

# Copy revive-agent excluding __pycache__
$destAgent = Join-Path $stageDir 'revive-agent'
New-Item -ItemType Directory -Path $destAgent | Out-Null
Get-ChildItem (Join-Path $scratchDir 'revive-agent') -Exclude '__pycache__' | ForEach-Object {
    Copy-Item $_.FullName -Destination $destAgent -Recurse
}

# Copy revive-frontend excluding node_modules, .git
$destFrontend = Join-Path $stageDir 'revive-frontend'
New-Item -ItemType Directory -Path $destFrontend | Out-Null
Get-ChildItem (Join-Path $scratchDir 'revive-frontend') -Exclude 'node_modules', '.git' | ForEach-Object {
    Copy-Item $_.FullName -Destination $destFrontend -Recurse
}

# Compress staging directory
Compress-Archive -Path "$stageDir\*" -DestinationPath $zipPath -CompressionLevel Optimal
Copy-Item $zipPath $brainZip -Force

# Clean up staging directory
Remove-Item $stageDir -Recurse -Force

$item = Get-Item $zipPath
Write-Host "SUCCESS: Created $($item.Name) with size $([math]::Round($item.Length / 1MB, 2)) MB"
