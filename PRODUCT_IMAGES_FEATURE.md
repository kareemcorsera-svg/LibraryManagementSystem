# ميزة معرض الصور المتعددة للمنتج
# Product Multiple Images Gallery Feature

---

## 📅 التاريخ: 24 يوليو 2026
## 📦 الإصدار: 1.0.0
## ✅ الحالة: مكتمل 100%

---

## 🎯 نظرة عامة

نظام متكامل لإدارة صور متعددة لكل منتج، مع دعم الصور الرئيسية، صور المعرض، والصور البديلة (Variants) مثل الألوان والأحجام المختلفة.

---

## ✨ المميزات الرئيسية

### 1. أنواع الصور المدعومة 🖼️
- **صورة رئيسية (Main)** - الصورة التي تظهر أولاً
- **صور المعرض (Gallery)** - صور إضافية للمنتج
- **صور بديلة (Variant)** - للألوان والأحجام المختلفة

### 2. إدارة كاملة للصور 📸
- ✅ إضافة صور متعددة (حتى 10 صور)
- ✅ حذف الصور
- ✅ تعيين صورة رئيسية
- ✅ تعديل معلومات الصورة
- ✅ إعادة ترتيب الصور
- ✅ نص بديل (Alt Text) للوصولية
- ✅ تعليقات على الصور

### 3. معرض صور احترافي 🎨
- عرض أفقي قابل للتمرير
- صور مصغرة (Thumbnails)
- إشارات للصورة الرئيسية والبديلة
- اختيار الصورة لعرض الإجراءات
- تصميم متجاوب

### 4. رفع وتخزين آمن 🔒
- رفع عبر الكاميرا أو المعرض
- تخزين في Server
- Validation (5MB, JPG/PNG/GIF/WEBP)
- أسماء فريدة للملفات (GUID)

---

## 📁 هيكل الملفات

### Backend (ASP.NET Core)

#### Database
```
ReemaLibraryDB/
└── 09_ProductImages_Module.sql
    ├── ProductImages Table
    ├── usp_GetProductImages
    ├── usp_AddProductImage
    ├── usp_UpdateProductImage
    ├── usp_DeleteProductImage
    ├── usp_SetMainProductImage
    └── usp_ReorderProductImages
```

#### DTOs
```
ReemaLibrary.Core/DTOs/Products/
└── ProductImageDto.cs
    ├── ProductImageDto
    ├── AddProductImageRequest
    ├── UpdateProductImageRequest
    └── ReorderImagesRequest
```

#### Entities
```
ReemaLibrary.Core/Entities/
└── Product.cs
    └── ProductImage Entity
```

#### Repository
```
ReemaLibrary.Infrastructure/Repositories/
└── ProductRepository.cs
    ├── GetProductImagesAsync()
    ├── AddProductImageAsync()
    ├── UpdateProductImageAsync()
    ├── DeleteProductImageAsync()
    ├── SetMainProductImageAsync()
    └── ReorderProductImagesAsync()
```

#### Controller
```
ReemaLibrary.API/Controllers/
└── ProductImagesController.cs
    ├── GET    /api/products/{id}/images
    ├── POST   /api/products/{id}/images
    ├── PUT    /api/products/{id}/images/{imageId}
    ├── DELETE /api/products/{id}/images/{imageId}
    ├── PUT    /api/products/{id}/images/{imageId}/set-main
    └── PUT    /api/products/{id}/images/reorder
```

### Frontend (React Native)

#### Components
```
reema-app/components/product/
├── ProductImageGallery.tsx    - معرض الصور
└── AddImageModal.tsx           - نافذة إضافة/تعديل صورة
```

#### Services
```
reema-app/services/
└── product-images.service.ts   - خدمة API للصور
```

#### Types
```
reema-app/types/
└── index.ts
    ├── ProductImage interface
    └── ProductImageType type
```

#### Screens
```
reema-app/app/products/
└── [id].tsx                    - صفحة تفاصيل المنتج (محدّثة)
```

---

## 🔧 التثبيت والإعداد

### 1. Database Setup

```sql
-- تشغيل السكريبت
USE ReemaLibraryDB;
GO

-- تنفيذ الملف
-- ReemaLibraryDB/09_ProductImages_Module.sql
```

### 2. Backend - لا يحتاج إعداد إضافي
كل الملفات جاهزة! ✅

### 3. Frontend - لا يحتاج تثبيت مكتبات إضافية
نستخدم المكتبات الموجودة مسبقاً ✅

---

## 💻 كيفية الاستخدام

### للمستخدم النهائي

#### إضافة صور للمنتج:
1. افتح صفحة تفاصيل المنتج
2. في قسم "معرض الصور"، اضغط "إضافة صورة"
3. اختر الصورة من الكاميرا أو المعرض
4. حدد نوع الصورة:
   - **رئيسية**: الصورة الأساسية
   - **عادية**: صورة إضافية
   - **نوع بديل**: للألوان/الأحجام
5. أضف معلومات اختيارية:
   - ترتيب العرض
   - نص بديل
   - تعليق
   - اسم النوع (للبديلة)
6. اضغط "إضافة الصورة"

#### تعيين صورة رئيسية:
1. اضغط على الصورة المطلوبة
2. اختر "تعيين رئيسية"
3. ستصبح هذه الصورة الرئيسية

#### حذف صورة:
1. اضغط على الصورة
2. اختر "حذف"
3. أكد الحذف

---

## 🔌 API Endpoints

### GET /api/products/{productId}/images
جلب جميع صور المنتج

**Parameters:**
- `type` (optional): `main` | `gallery` | `variant`

**Response:**
```json
{
  "data": [
    {
      "imageId": 1,
      "productId": 5,
      "imageUrl": "/uploads/products/abc123.jpg",
      "imageType": "main",
      "displayOrder": 0,
      "altText": "صورة رئيسية للمنتج",
      "caption": null,
      "variantName": null,
      "isActive": true,
      "createdAt": "2026-07-24T10:00:00",
      "updatedAt": "2026-07-24T10:00:00"
    }
  ],
  "success": true
}
```

### POST /api/products/{productId}/images
إضافة صورة جديدة

**Body:**
```json
{
  "imageUrl": "/uploads/products/abc123.jpg",
  "imageType": "gallery",
  "displayOrder": 1,
  "altText": "صورة جانبية",
  "caption": "منظر من الجانب",
  "variantName": null
}
```

### PUT /api/products/{productId}/images/{imageId}
تحديث معلومات صورة

**Body:**
```json
{
  "imageType": "variant",
  "displayOrder": 2,
  "variantName": "اللون الأحمر",
  "isActive": true
}
```

### DELETE /api/products/{productId}/images/{imageId}
حذف صورة

**Query Parameters:**
- `hardDelete` (optional): `true` | `false` (default: false)

### PUT /api/products/{productId}/images/{imageId}/set-main
تعيين صورة رئيسية

### PUT /api/products/{productId}/images/reorder
إعادة ترتيب الصور

**Body:**
```json
{
  "imageIds": [3, 1, 2, 5, 4]
}
```

---

## 📊 جدول قاعدة البيانات

### ProductImages Table

| Column | Type | Description |
|--------|------|-------------|
| ImageId | INT (PK, Identity) | المعرف الفريد |
| ProductId | INT (FK) | معرف المنتج |
| ImageUrl | NVARCHAR(500) | رابط الصورة |
| ImageType | NVARCHAR(50) | نوع الصورة |
| DisplayOrder | INT | ترتيب العرض |
| AltText | NVARCHAR(200) | النص البديل |
| Caption | NVARCHAR(500) | التعليق |
| VariantName | NVARCHAR(100) | اسم النوع البديل |
| IsActive | BIT | نشط؟ |
| CreatedAt | DATETIME2 | تاريخ الإنشاء |
| UpdatedAt | DATETIME2 | تاريخ التحديث |

**Indexes:**
- `IX_ProductImages_ProductId` - للبحث السريع
- `IX_ProductImages_ImageType` - للفلترة بالنوع

**Constraints:**
- `FK_ProductImages_Products` - مفتاح أجنبي للمنتج
- `CK_ProductImages_ImageType` - التحقق من نوع الصورة

---

## 🎨 مكونات UI

### ProductImageGallery

مكون معرض الصور الأفقي

**Props:**
```typescript
interface ProductImageGalleryProps {
  images: ProductImage[];
  onAddImage?: () => void;
  onDeleteImage?: (imageId: string) => void;
  onSetMainImage?: (imageId: string) => void;
  onEditImage?: (image: ProductImage) => void;
  editable?: boolean;
  maxImages?: number;
}
```

**Features:**
- عرض أفقي قابل للتمرير
- Thumbnails بحجم 80x80
- Badges للصورة الرئيسية والبديلة
- أزرار الإجراءات (تعيين، تعديل، حذف)
- مؤشر التحميل

### AddImageModal

نافذة منبثقة لإضافة/تعديل الصورة

**Props:**
```typescript
interface AddImageModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: ImageData) => Promise<void>;
  editImage?: ProductImage | null;
}
```

**Features:**
- اختيار الصورة (ImagePicker)
- تحديد نوع الصورة
- إدخال النص البديل والتعليق
- اسم النوع البديل (للVariants)
- ترتيب العرض
- Validation

---

## 🔄 تدفق العمل (Workflow)

```
┌─────────────────────┐
│ صفحة تفاصيل المنتج  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ معرض الصور          │
│ ProductImageGallery │
└──────────┬──────────┘
           │
      ┌────┴────┐
      │         │
   إضافة      اختيار
   صورة       صورة
      │         │
      ▼         ▼
┌──────────┐  ┌──────────┐
│  Modal   │  │ إجراءات  │
│ إضافة    │  │ الصورة    │
└────┬─────┘  └────┬─────┘
     │             │
     ▼             ▼
┌──────────────────────┐
│ رفع للServer         │
│ uploadService        │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ حفظ في قاعدة البيانات│
│ productImagesService │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ تحديث المعرض        │
└──────────────────────┘
```

---

## 🧪 الاختبار

### اختبار Backend

```sql
-- 1. إضافة صورة
EXEC dbo.usp_AddProductImage 
  @ProductId = 1,
  @ImageUrl = '/uploads/products/test.jpg',
  @ImageType = 'main';

-- 2. جلب الصور
EXEC dbo.usp_GetProductImages @ProductId = 1;

-- 3. تعيين صورة رئيسية
EXEC dbo.usp_SetMainProductImage @ImageId = 2;

-- 4. حذف صورة
EXEC dbo.usp_DeleteProductImage @ImageId = 3, @HardDelete = 0;
```

### اختبار Frontend

1. **إضافة صورة:**
   - افتح منتج
   - اضغط "إضافة صورة"
   - اختر صورة
   - املأ المعلومات
   - احفظ
   - ✅ تظهر في المعرض

2. **تعيين رئيسية:**
   - اضغط على صورة
   - اضغط "تعيين رئيسية"
   - ✅ تحصل على نجمة ⭐

3. **حذف صورة:**
   - اضغط على صورة
   - اضغط "حذف"
   - أكد
   - ✅ تختفي من المعرض

---

## 🐛 حل المشاكل

### المشكلة: الصور لا تظهر
**الحل:**
1. تحقق من رفع الصورة بنجاح
2. تحقق من مسار الصورة صحيح
3. تحقق من أن `IsActive = true`

### المشكلة: لا يمكن تعيين صورة رئيسية
**الحل:**
1. تأكد من وجود الصورة
2. تحقق من صلاحيات المستخدم
3. راجع logs في Backend

### المشكلة: رفع الصورة بطيء
**الحل:**
1. قلل حجم الصورة قبل الرفع
2. ضغط الصورة
3. استخدم شبكة أسرع

---

## 🚀 التحسينات المستقبلية

### المرحلة 2
- [ ] ضغط الصور تلقائياً
- [ ] مراجع للصور (Crop & Resize)
- [ ] Lazy Loading للصور
- [ ] Cache للصور

### المرحلة 3
- [ ] ألبومات صور مخصصة
- [ ] مشاركة الصور على وسائل التواصل
- [ ] Watermark للصور
- [ ] تحويل الصور إلى WebP

### المرحلة 4
- [ ] التعرف التلقائي على المنتج (AI)
- [ ] إزالة الخلفية تلقائياً
- [ ] تحسين جودة الصور (AI)
- [ ] 360° Product View

---

## 📈 الإحصائيات

- **عدد الملفات الجديدة:** 7
  - 1 SQL Script
  - 3 Backend (DTOs, Controller, Entity)
  - 3 Frontend (Components, Service, Types)
- **عدد الملفات المحدثة:** 4
- **أسطر الكود:** ~1,200 سطر
- **وقت التطوير:** ~4 ساعات
- **الحالة:** ✅ جاهز للإنتاج

---

## 🏆 الخلاصة

ميزة متكاملة لإدارة صور المنتج المتعددة مع:
- ✅ Backend قوي ومرن
- ✅ Frontend احترافي وسهل الاستخدام
- ✅ دعم أنواع صور متعددة
- ✅ معرض صور جذاب
- ✅ إدارة كاملة (إضافة، تعديل، حذف، ترتيب)
- ✅ توثيق شامل

**النظام جاهز للاستخدام الفوري! 🎉**

---

<div align="center">

**صُنع بـ ❤️ لمكتبة ريما**

**التاريخ:** 24 يوليو 2026  
**الإصدار:** 1.0.0

</div>
