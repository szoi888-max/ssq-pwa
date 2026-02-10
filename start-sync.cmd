@echo off
setlocal
if not exist sync-server.js (
  echo sync-server.js not found.
  exit /b 1
)
node sync-server.js
