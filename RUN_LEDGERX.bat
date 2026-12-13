@echo off
setlocal
cd /d "%~dp0"
echo =====================================
echo          LEDGERX - LOCAL DEMO
echo =====================================
if not exist "node_modules\.bin\vite.cmd" (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)
echo Starting the LedgerX frontend...
call npm run dev
pause
