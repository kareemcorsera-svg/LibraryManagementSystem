@echo off
title Reema Library - Start All

echo.
echo [1/3] Updating IP in .env...
powershell -ExecutionPolicy Bypass -File "%~dp0reema-app\update-ip.ps1"

echo.
echo [2/3] Starting Backend API...
start "Reema Backend" cmd /k "cd /d %~dp0ReemaLibraryAPI && dotnet run --project ReemaLibrary.API --launch-profile http"

echo.
echo [3/3] Starting Expo (Frontend)...
timeout /t 3 /nobreak >nul
start "Reema Frontend" cmd /k "cd /d %~dp0reema-app && npx expo start"

echo.
echo Both servers starting... Check the opened windows.
