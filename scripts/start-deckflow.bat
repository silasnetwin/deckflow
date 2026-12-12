@echo off
setlocal
cd /d "%~dp0.."

REM DeckFlow local server (visible)
REM Use this for manual start / debugging.
REM For production mode, run: npm run build  (once) and replace the line below with: npm run start -- -H 0.0.0.0 -p 3000

npm run dev -- -H 0.0.0.0 -p 3000
