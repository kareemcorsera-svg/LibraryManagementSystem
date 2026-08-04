@echo off
chcp 65001 >nul
echo ========================================
echo   مسح كل الـ Cache - تنظيف شامل
echo   Clear Everything - Fresh Start
echo ========================================
echo.

cd /d "c:\Users\karee\Downloads\Library\reema-app"

echo [1/4] مسح node_modules/.cache...
if exist "node_modules\.cache" (
    rmdir /s /q "node_modules\.cache"
    echo ✅ تم
) else (
    echo ⚠️ غير موجود
)

echo.
echo [2/4] مسح .expo cache...
if exist ".expo" (
    rmdir /s /q ".expo"
    echo ✅ تم
) else (
    echo ⚠️ غير موجود
)

echo.
echo [3/4] مسح Metro bundler cache...
if exist "%LOCALAPPDATA%\Temp\metro-*" (
    del /q "%LOCALAPPDATA%\Temp\metro-*"
    echo ✅ تم
) else (
    echo ⚠️ غير موجود
)

echo.
echo [4/4] مسح React Native cache...
if exist "%LOCALAPPDATA%\Temp\react-*" (
    del /q "%LOCALAPPDATA%\Temp\react-*"
    echo ✅ تم
) else (
    echo ⚠️ غير موجود
)

echo.
echo ========================================
echo   ✅ تم التنظيف!
echo   Cache Cleared!
echo ========================================
echo.
echo الآن شغّل:
echo   npx expo start --clear
echo.
pause
