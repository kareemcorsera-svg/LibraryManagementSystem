#!/bin/bash
# Barcode Scanner Feature - Quick Installation Script
# نص تثبيت سريع لميزة مسح الباركود

echo "🚀 بدء تثبيت ميزة مسح الباركود..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# التحقق من وجود المجلد
if [ ! -d "reema-app" ]; then
  echo "❌ خطأ: مجلد reema-app غير موجود"
  exit 1
fi

cd reema-app

echo ""
echo "📦 الخطوة 1/4: تثبيت المكتبات..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# تثبيت المكتبات
npm install --legacy-peer-deps

echo ""
echo "📷 الخطوة 2/4: تثبيت مكتبات الكاميرا والباركود..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

npx expo install expo-barcode-scanner expo-camera

echo ""
echo "✅ الخطوة 3/4: التحقق من الملفات..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# التحقق من وجود الملفات
files=(
  "components/barcode/BarcodeScanner.tsx"
  "components/barcode/BarcodeManualInput.tsx"
  "app/barcode-scanner.tsx"
)

all_exist=true
for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "✓ $file"
  else
    echo "✗ $file - ملف مفقود!"
    all_exist=false
  fi
done

if [ "$all_exist" = false ]; then
  echo ""
  echo "⚠️  بعض الملفات مفقودة. يرجى التأكد من نسخ جميع الملفات."
  exit 1
fi

echo ""
echo "🎉 الخطوة 4/4: الانتهاء!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "✅ تم تثبيت ميزة مسح الباركود بنجاح!"
echo ""
echo "📋 الخطوات التالية:"
echo "   1. قم ببناء التطبيق للجهاز:"
echo "      npx expo run:android  (للأندرويد)"
echo "      npx expo run:ios      (للـ iOS)"
echo ""
echo "   2. افتح التطبيق على جهازك"
echo "   3. اذهب لشاشة المبيعات واضغط على أيقونة الباركود 📊"
echo ""
echo "📚 للمزيد من المعلومات:"
echo "   - اقرأ BARCODE_QUICKSTART.md للبدء السريع"
echo "   - اقرأ BARCODE_FEATURE.md للمميزات الكاملة"
echo "   - اقرأ BARCODE_DEV_GUIDE.md للتطوير المتقدم"
echo ""
echo "🎊 استمتع بالمسح السريع!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
