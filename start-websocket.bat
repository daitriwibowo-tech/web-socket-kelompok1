@echo off
title Delltha Tani - WebSocket Server (Port 3000)
cd /d "%~dp0"
if not exist node_modules (
    echo Menginstall dependencies Node.js...
    call npm install
)
node server.js
pause
