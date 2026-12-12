$ErrorActionPreference = 'Stop'
$projectPath = Split-Path -Parent $PSScriptRoot
$runPath = Join-Path $projectPath '.runtime'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Instala Node.js 22 o posterior para iniciar el servidor local.' }
if (-not (Test-Path -LiteralPath (Join-Path $projectPath 'dist\index.html'))) { throw 'Falta la carpeta dist. Ejecuta npm ci, npm run runtimes y npm run build.' }
$alreadyRunning = $false
try { $health = Invoke-RestMethod 'http://127.0.0.1:8550/health' -TimeoutSec 3; $alreadyRunning = $health.app -eq 'aprender_programar' } catch {}
if (-not $alreadyRunning) {
    New-Item -ItemType Directory -Path $runPath -Force | Out-Null
    $serverPath = Join-Path $projectPath 'scripts\serve.mjs'
    $process = Start-Process -FilePath (Get-Command node).Source -ArgumentList @('"' + $serverPath + '"') -WorkingDirectory $projectPath -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runPath 'server.log') -RedirectStandardError (Join-Path $runPath 'server-error.log') -PassThru
    $process.Id | Set-Content (Join-Path $runPath 'server.pid')
    for ($i=0; $i -lt 20; $i++) {
        Start-Sleep -Milliseconds 250
        try { $health = Invoke-RestMethod 'http://127.0.0.1:8550/health' -TimeoutSec 3; if ($health.app -eq 'aprender_programar') { $alreadyRunning = $true; break } } catch {}
    }
}
if (-not $alreadyRunning) { throw 'No se pudo iniciar. Revisa .runtime\server-error.log y verifica si el puerto 8550 esta ocupado.' }
Start-Process 'http://localhost:8550'
Write-Host 'Interfaz abierta en http://localhost:8550'
