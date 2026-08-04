# دليل إعداد وتثبيت ميزة الباركود
# Barcode Scanner Setup Guide

---

## المتطلبات الأساسية 📋

### 1. مكتبات Expo المطلوبة
```bash
npx expo install expo-barcode-scanner expo-camera
```

### 2. الصلاحيات في app.json
تأكد من إضافة التالي في ملف `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "نحتاج إلى الكاميرا لمسح الباركود ومساعدتك في البحث عن المنتجات"
        }
      ]
    ],
    "android": {
      "permissions": [
        "CAMERA"
      ]
    },
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "نحتاج إلى الكاميرا لمسح الباركود ومساعدتك في البحث عن المنتجات"
      }
    }
  }
}
```

---

## خطوات التثبيت 🚀

### الخطوة 1: تثبيت المكتبات
```bash
cd reema-app

# استخدم --legacy-peer-deps بسبب تعارضات الإصدارات
npm install --legacy-peer-deps
npx expo install expo-barcode-scanner expo-camera
```

### الخطوة 2: التحقق من ملفات المشروع
تأكد من وجود الملفات التالية:

#### المكونات:
- ✅ `components/barcode/BarcodeScanner.tsx` - مكون الماسح الضوئي
- ✅ `components/barcode/BarcodeManualInput.tsx` - مكون الإدخال اليدوي

#### الشاشات:
- ✅ `app/barcode-scanner.tsx` - شاشة المسح الكاملة

#### الخدمات:
- ✅ `services/products.service.ts` - يجب أن يحتوي على دالة `searchByBarcode()`

#### التوجيه:
- ✅ `app/_layout.tsx` - يجب أن يحتوي على route للباركود

### الخطوة 3: بناء النسخة (Development Build)
```bash
# للأندرويد
npx expo run:android

# للـ iOS
npx expo run:ios
```

**⚠️ ملاحظة هامة:** 
- الكاميرا لا تعمل في Expo Go
- يجب إنشاء Development Build لاختبار الميزة
- أو استخدم `npx expo prebuild` ثم `npm run android/ios`

---

## التحقق من التثبيت ✅

### 1. التحقق من الصلاحيات
قم بتشغيل التطبيق وجرّب فتح الماسح الضوئي:
- يجب أن يطلب التطبيق صلاحية الكاميرا تلقائياً
- إذا تم الرفض، سيظهر شرح للمستخدم

### 2. التحقق من API
افتح متصفح شبكة (Network) في الأداة المطورة وجرّب:
```
GET /api/products?search=1234567890123
```
يجب أن يعيد منتج إذا كان الباركود موجود.

### 3. التحقق من الماسح
- افتح شاشة المبيعات (Sales)
- اضغط على أيقونة الباركود
- يجب أن تفتح شاشة الكاميرا

---

## إضافة بيانات اختبار 🧪

### إضافة منتجات بباركود للتجربة

#### طريقة 1: عبر SQL
```sql
-- إضافة منتج بباركود حقيقي
INSERT INTO Products (Name, SKU, Barcode, CategoryId, Price, CostPrice, Stock, MinStock, Unit, IsActive)
VALUES 
  (N'منتج تجريبي 1', 'TEST-001', '1234567890123', 1, 100, 80, 50, 10, N'قطعة', 1),
  (N'منتج تجريبي 2', 'TEST-002', '9876543210987', 1, 200, 150, 30, 5, N'قطعة', 1);
```

#### طريقة 2: عبر واجهة إضافة المنتج
1. افتح شاشة المنتجات
2. اضغط "إضافة منتج"
3. أدخل الباركود: `1234567890123`
4. املأ باقي الحقول
5. احفظ المنتج

#### طريقة 3: استخدام منتجات حقيقية
استخدم باركودات منتجات من السوبر ماركت للاختبار الواقعي.

---

## اختبار الميزة 🎯

### سيناريو الاختبار 1: المسح الناجح
1. افتح شاشة المبيعات
2. اضغط على أيقونة الباركود
3. وجّه الكاميرا نحو باركود صحيح
4. **النتيجة المتوقعة:** 
   - اهتزاز الجهاز
   - ظهور تفاصيل المنتج
   - خيارات: إضافة للسلة / عرض التفاصيل

### سيناريو الاختبار 2: باركود غير موجود
1. امسح باركود غير موجود في النظام
2. **النتيجة المتوقعة:**
   - رسالة "منتج غير موجود"
   - خيار "إضافة منتج جديد"

### سيناريو الاختبار 3: الإدخال اليدوي
1. في شاشة الماسح، اضغط "إدخال يدوي"
2. أدخل رقم باركود: `1234567890123`
3. اضغط "بحث"
4. **النتيجة المتوقعة:** نفس نتيجة المسح

### سيناريو الاختبار 4: إضافة للسلة
1. امسح منتج
2. اضغط "إضافة للسلة"
3. **النتيجة المتوقعة:**
   - رسالة "تم"
   - رجوع للماسح
   - زيادة عدد المنتجات في السلة

---

## حل مشاكل التثبيت 🔧

### المشكلة 1: Error - "expo-camera not found"
**الحل:**
```bash
npx expo install expo-camera
rm -rf node_modules
npm install --legacy-peer-deps
```

### المشكلة 2: Permission Denied
**الحل:**
1. احذف التطبيق من الجهاز
2. أعد التثبيت
3. عند فتح الماسح، اسمح بالصلاحية

### المشكلة 3: Camera not working
**الحل:**
- تأكد من أنك تستخدم جهاز حقيقي (ليس محاكي)
- تأكد من إنشاء Development Build
- تحقق من `app.json` للصلاحيات

### المشكلة 4: API returns empty
**الحل:**
```bash
# تحقق من الاتصال بالـ API
# في reema-app/services/api.ts
# تأكد من baseURL صحيح
```

### المشكلة 5: Build fails on Android
**الحل:**
```bash
cd android
./gradlew clean
cd ..
npx expo run:android
```

---

## البيئة Production 🏭

### إعدادات البناء للإنتاج

#### Android (APK/AAB)
```bash
# بناء APK
eas build --platform android --profile preview

# بناء AAB للنشر على Play Store
eas build --platform android --profile production
```

#### iOS (IPA)
```bash
# بناء للنشر
eas build --platform ios --profile production
```

### التحقق قبل النشر
- ✅ اختبار الكاميرا على أجهزة مختلفة
- ✅ اختبار الصلاحيات
- ✅ اختبار API في بيئة Production
- ✅ اختبار الأداء مع باركودات مختلفة
- ✅ مراجعة رسائل الأخطاء

---

## الأمان والخصوصية 🔒

### البيانات المخزنة
- ❌ لا يتم تخزين صور الكاميرا
- ❌ لا يتم حفظ معلومات الباركود محلياً
- ✅ فقط استعلامات API للبحث

### الصلاحيات
- الكاميرا فقط - لا صلاحيات إضافية
- الصلاحية تُطلب عند أول استخدام
- يمكن للمستخدم رفض واستخدام الإدخال اليدوي

---

## الدعم والصيانة 🛠️

### تحديثات المكتبات
```bash
# تحديث دوري كل 3-6 أشهر
npx expo install expo-barcode-scanner@latest expo-camera@latest
```

### مراقبة الأداء
- استخدم Sentry أو Firebase Crashlytics
- راقب معدل نجاح المسح
- تتبع الأخطاء الشائعة

### تحسينات مستقبلية
راجع ملف `BARCODE_FEATURE.md` قسم "التحسينات المستقبلية"

---

## الموارد المفيدة 📚

### التوثيق الرسمي
- [Expo Camera Documentation](https://docs.expo.dev/versions/latest/sdk/camera/)
- [Expo Barcode Scanner](https://docs.expo.dev/versions/latest/sdk/bar-code-scanner/)

### مولدات الباركود
- https://barcode.tec-it.com/en
- https://www.barcodesinc.com/generator/

### أدوات الاختبار
- [Barcode Scanner Testing](https://www.cognex.com/resources/interactive-tools/free-barcode-scanner-app)

---

## الخلاصة ✨

بعد إتمام جميع الخطوات أعلاه، يجب أن تعمل ميزة مسح الباركود بشكل كامل:
- ✅ المسح الضوئي عبر الكاميرا
- ✅ الإدخال اليدوي كخيار بديل
- ✅ التكامل مع نقطة البيع
- ✅ البحث في قاعدة البيانات

**إذا واجهت أي مشاكل، راجع قسم "حل المشاكل" أو تواصل مع فريق التطوير.**

---

**تم إعداد الدليل بنجاح! 🎉**
**تاريخ آخر تحديث:** يوليو 2026
