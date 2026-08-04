@echo off
:: Request Administrator privileges
>nul 2>&1 "%SYSTEMROOT%\system32\cacls.exe" "%SYSTEMROOT%\system32\config\system"
if '%errorlevel%' NEQ '0' (
    echo Requesting Administrator privileges...
    goto UACPrompt
) else ( goto gotAdmin )

:UACPrompt
    echo Set UAC = CreateObject^("Shell.Application"^) > "%temp%\getadmin.vbs"
    echo UAC.ShellExecute "%~s0", "", "", "runas", 1 >> "%temp%\getadmin.vbs"
    "%temp%\getadmin.vbs"
    exit /B

:gotAdmin
    if exist "%temp%\getadmin.vbs" ( del "%temp%\getadmin.vbs" )
    pushd "%CD%"
    CD /D "%~dp0"

chcp 65001 >nul
echo ========================================
echo   Adding Firewall Rule for Backend
echo   إضافة قاعدة Firewall للـ Backend
echo ========================================
echo.

echo Adding rule for port 5000...
netsh advfirewall firewall add rule name="Reema Library Backend API" dir=in action=allow protocol=TCP localport=5000

if %errorlevel% equ 0 (
    echo.
    echo ✅ Success! Firewall rule added.
    echo ✅ تم! تمت إضافة القاعدة بنجاح.
    echo.
    echo Now your mobile device can connect to the Backend!
    echo الآن يمكن لموبايلك الاتصال بالـ Backend!
) else (
    echo.
    echo ❌ Failed to add rule.
    echo ❌ فشل في إضافة القاعدة.
)

echo.
echo ========================================
pause
