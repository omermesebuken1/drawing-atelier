@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Drawing Atelier icin Node.js 20 veya uzeri gerekli.
  echo Codex veya Claude kullaniyorsan klasoru uygulamada acip "Yerel arayuzu baslat" yazabilirsin.
  pause
  exit /b 1
)

for /f %%v in ('node -p "Number(process.versions.node.split('.')[0])"') do set NODE_MAJOR=%%v
if %NODE_MAJOR% LSS 20 (
  echo Drawing Atelier yerel arayuzu icin Node.js 20 veya uzeri gerekli. Bulunan surum:
  node --version
  echo AI ogretmenini arayuz olmadan Codex veya Claude icinde kullanmaya devam edebilirsin.
  pause
  exit /b 1
)

node scripts\init-learner.mjs
if not exist web\node_modules npm --prefix web ci
npm run dev:local
