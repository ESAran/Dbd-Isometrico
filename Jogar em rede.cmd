@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if not errorlevel 1 (
  node.exe "src\server\servidor.cjs" --abrir
  goto fim
)
if exist "%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe" (
  "%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe" "src\server\servidor.cjs" --abrir
  goto fim
)
echo Instale o Node.js 20 ou mais recente e abra este arquivo novamente.
:fim
pause


