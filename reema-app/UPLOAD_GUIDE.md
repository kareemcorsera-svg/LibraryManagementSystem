# دليل رفع الصور - Product Images Upload Guide

## كيف يعمل النظام

### 1. اختيار الصورة
- على الموبايل: يمكن اختيار صورة من المعرض أو التقاط صورة جديدة بالكاميرا
- على الويب: يمكن اختيار صورة من الجهاز

### 2. رفع الصورة
- بعد اختيار الصورة، يتم رفعها تلقائياً للسيرفر
- الصورة تُحفظ في: `ReemaLibraryAPI/ReemaLibrary.API/wwwroot/uploads/products/`
- السيرفر يرجع URL للصورة مثل: `/uploads/products/abc123.jpg`

### 3. حفظ المنتج
- الـ URL يُحفظ في قاعدة البيانات مع بيانات المنتج
- الصورة تظهر في بطاقة المنتج وصفحة التفاصيل

## الملفات المعدلة

### Backend (API)
- ✅ `Controllers/UploadController.cs` - Controller جديد لرفع الصور
- ✅ `Program.cs` - إضافة `UseStaticFiles()` middleware
- ✅ `wwwroot/uploads/products/` - مجلد الصور المرفوعة

### Frontend (React Native)
- ✅ `components/ui/ImagePicker.tsx` - Component لاختيار ورفع الصور
- ✅ `services/upload.service.ts` - Service لرفع الصور
- ✅ `app/products/form.tsx` - نموذج إضافة/تعديل المنتج مع رفع الصورة
- ✅ `package.json` - إضافة `expo-image-picker`

## الصلاحيات المطلوبة

### على الموبايل
- صلاحية الوصول للمعرض (Media Library)
- صلاحية الكاميرا (عند التقاط صورة جديدة)

سيطلب التطبيق الصلاحيات تلقائياً عند الحاجة.

## ملاحظات مهمة

### حجم الصورة
- الحد الأقصى: 5 ميجابايت
- الصيغ المدعومة: JPG, JPEG, PNG, GIF, WEBP

### جودة الصورة
- يتم ضغط الصورة تلقائياً إلى 80% للحفاظ على الأداء
- يتم قص الصورة بنسبة 1:1 (مربع) للحفاظ على التناسق

### الأمان
- رفع الصور يحتاج Authentication (JWT Token)
- يتم التحقق من نوع وحجم الملف على السيرفر

## للتطوير المستقبلي

- [ ] إمكانية رفع أكثر من صورة للمنتج الواحد
- [ ] تحسين الصور تلقائياً (Image Optimization)
- [ ] حفظ الصور في Cloud Storage (AWS S3, Azure Blob)
- [ ] إضافة Thumbnail للصور
