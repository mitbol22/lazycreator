@echo off
rem LazyCreator — one-time setup (Windows)
setlocal
cd /d "%~dp0"

echo Checking for Bun...
where bun >nul 2>nul
if errorlevel 1 (
  echo Bun not found. Installing...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "irm bun.sh/install.ps1 | iex"
)

echo Installing dependencies...
call bun install
pushd web
call bun install
popd

echo Setting up the database...
call bun run db:migrate
call bun run db:seed

echo Building the interface...
call bun run build:web

echo.
echo LazyCreator is ready.
echo   Double-click start.bat to launch (phone access included).
echo   Or run:  bun run start
pause
