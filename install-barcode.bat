@echo off
chcp 65001 >nul
REM Barcode Scanner Feature - Quick Installation Script for Windows
REM نص تثبيت سريع لميزة مسح الباركود - ويندوز

echo.
echo 🚀 بدء تثبيت ميزة مسح الباركود...
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

REM التحقق من وجود المجلد
if not exist "reema-app" (
  echo ❌ خطأ: مجلد reema-app غير موجود
  exit /b 1
)

cd reema-app

echo.
echo 📦 الخطوة 1/4: تثبيت المكتبات...
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

REM تثبيت المكتبات
call npm install --legacy-peer-deps

echo.
echo 📷 الخطوة 2/4: تثبيت مكتبات الكاميرا والباركود...
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

call npx expo install expo-barcode-scanner expo-camera

echo.
echo ✅ الخطوة 3/4: التحقق من الملفات...
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

REM التحقق من وجود الملفات
set "all_exist=1"

if exist "components\barcode\BarcodeScanner.tsx" (
  echo ✓ components\barcode\BarcodeScanner.tsx
) else (
  echo ✗ components\barcode\BarcodeScanner.tsx - ملف مفقود!
  set "all_exist=0"
)

if exist "components\barcode\BarcodeManualInput.tsx" (
  echo ✓ components\barcode\BarcodeManualInput.tsx
) else (
  echo ✗ components\barcode\BarcodeManualInput.tsx - ملف مفقود!
  set "all_exist=0"
)

if exist "app\barcode-scanner.tsx" (
  echo ✓ app\barcode-scanner.tsx
) else (
  echo ✗ app\barcode-scanner.tsx - ملف مفقود!
  set "all_exist=0"
)

if "%all_exist%"=="0" (
  echo.
  echo ⚠️  بعض الملفات مفقودة. يرجى التأكد من نسخ جميع الملفات.
  exit /b 1
)

echo.
echo 🎉 الخطوة 4/4: الانتهاء!
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo ✅ تم تثبيت ميزة مسح الباركود بنجاح!
echo.
echo 📋 الخطوات التالية:
echo    1. قم ببناء التطبيق للجهاز:
echo       npx expo run:android  (للأندرويد)
echo.
echo    2. افتح التطبيق على جهازك
echo    3. اذهب لشاشة المبيعات واضغط على أيقونة الباركود 📊
echo.
echo 📚 للمزيد من المعلومات:
echo    - اقرأ BARCODE_QUICKSTART.md للبدء السريع
echo    - اقرأ BARCODE_FEATURE.md للمميزات الكاملة
echo    - اقرأ BARCODE_DEV_GUIDE.md للتطوير المتقدم
echo.
echo 🎊 استمتع بالمسح السريع!
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

cd ..
pause
