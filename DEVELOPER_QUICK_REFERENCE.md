# 💻 مرجع سريع للمطورين
# Developer Quick Reference - Reema Library

<div align="center">

**دليل سريع للبدء والتطوير**

</div>

---

## 🚀 البدء السريع

### التثبيت والتشغيل

```bash
# 1. قاعدة البيانات
# قم بتشغيل جميع السكريبتات من ReemaLibraryDB/ بالترتيب (01-09)

# 2. Backend
cd ReemaLibraryAPI/ReemaLibrary.API
dotnet restore
dotnet run
# Server: https://localhost:5001

# 3. Frontend
cd reema-app
npm install --legacy-peer-deps
npx expo start
# Press 'a' for Android, 'i' for iOS, 'w' for Web
```

---

## 🎨 نظام الألوان (Theme System)

### استخدام الألوان في المكونات

```typescript
import { useAppTheme } from '@/theme/themeContext';

function MyComponent() {
  const colors = useAppTheme();
  
  return (
    <View style={{ backgroundColor: colors.background }}>
      <Text style={{ color: colors.textPrimary }}>نص رئيسي</Text>
      <Text style={{ color: colors.textSecondary }}>نص ثانوي</Text>
    </View>
  );
}
```

### ✅ أفضل الممارسات

```typescript
// ✅ صحيح - استخدم useAppTheme()
const colors = useAppTheme();
<View style={{ backgroundColor: colors.surface }} />

// ❌ خطأ - لا تستخدم ألوان ثابتة
<View style={{ backgroundColor: '#FFFFFF' }} />
```

### الألوان المتاحة

```typescript
// Backgrounds
colors.background      // خلفية التطبيق
colors.surface         // خلفية البطاقات
colors.surfaceElevated // خلفية مرتفعة
colors.surfaceSubtle   // خلفية خفيفة
colors.surfaceMuted    // خلفية كتومة

// Text
colors.textPrimary     // نص رئيسي
colors.textSecondary   // نص ثانوي
colors.textTertiary    // نص ثالثي
colors.textDisabled    // نص معطل

// Brand
colors.primary         // اللون الأساسي
colors.primaryLight    // أفتح
colors.primaryDark     // أغمق

// Status
colors.success         // نجاح
colors.warning         // تحذير
colors.error           // خطأ
colors.info            // معلومة

// Borders
colors.border          // حدود
colors.borderLight     // حدود خفيفة
colors.borderStrong    // حدود قوية
```

### الوصول للوضع الحالي

```typescript
import { useSettingsStore } from '@/store/settingsStore';

function MyComponent() {
  const { theme } = useSettingsStore();
  // theme: 'light' | 'dark'
  
  const isDark = theme === 'dark';
}
```

---

## 📐 التنسيق (Spacing & Typography)

### المسافات (Spacing)

```typescript
import { spacing } from '@/theme/spacing';

<View style={{ 
  padding: spacing[4],      // 16px
  marginTop: spacing[2],    // 8px
  gap: spacing[3]           // 12px
}} />

// المسافات المتاحة:
// spacing[0.5] = 2px
// spacing[1]   = 4px
// spacing[2]   = 8px
// spacing[3]   = 12px
// spacing[4]   = 16px
// spacing[6]   = 24px
// spacing[8]   = 32px
// spacing[10]  = 40px
```

### أنماط النصوص (Typography)

```typescript
import { textStyles } from '@/theme/typography';

<Text style={[textStyles.h1, { color: colors.textPrimary }]}>
  عنوان كبير
</Text>

// الأنماط المتاحة:
textStyles.h1           // 32px bold
textStyles.h2           // 28px bold
textStyles.h3           // 24px bold
textStyles.h4           // 20px semibold
textStyles.bodyLarge    // 16px normal
textStyles.bodyMedium   // 14px normal
textStyles.bodySmall    // 12px normal
textStyles.labelLarge   // 16px semibold
textStyles.labelMedium  // 14px semibold
textStyles.labelSmall   // 12px semibold
textStyles.caption      // 12px normal
```

### الزوايا (Border Radius)

```typescript
import { componentRadius } from '@/theme/radius';

<View style={{ borderRadius: componentRadius.card }} />

// الزوايا المتاحة:
componentRadius.card      // 12
componentRadius.cardSm    // 8
componentRadius.button    // 8
componentRadius.buttonSm  // 6
componentRadius.input     // 8
componentRadius.sm        // 4
componentRadius.md        // 8
componentRadius.lg        // 12
```

---

## 🧩 المكونات الجاهزة (UI Components)

### Button

```typescript
import { Button } from '@/components/ui/Button';

<Button
  label="حفظ"
  onPress={() => {}}
  variant="primary"    // primary | secondary | outline | ghost
  size="md"           // sm | md | lg
  loading={false}
  disabled={false}
  fullWidth={false}
  icon={<Ionicons name="save" size={18} />}
/>
```

### Card

```typescript
import { Card } from '@/components/ui/Card';

<Card>
  <Text>محتوى البطاقة</Text>
</Card>
```

### Input

```typescript
import { Input } from '@/components/ui/Input';

<Input
  label="الاسم"
  value={name}
  onChangeText={setName}
  placeholder="أدخل الاسم"
  required
  error="هذا الحقل مطلوب"
  rightIcon={<Ionicons name="person" size={18} />}
  multiline={false}
/>
```

### Select

```typescript
import { Select } from '@/components/ui/Select';

<Select
  label="الفئة"
  value={category}
  onChange={setCategory}
  options={[
    { value: '1', label: 'كتب' },
    { value: '2', label: 'قرطاسية' }
  ]}
/>
```

### Modal

```typescript
import { Modal } from '@/components/ui/Modal';

<Modal
  visible={isOpen}
  onClose={() => setIsOpen(false)}
  title="العنوان"
  size="md"        // sm | md | lg | full
  scrollable
>
  <Text>محتوى النافذة</Text>
</Modal>
```

### Badge

```typescript
import { Badge } from '@/components/ui/Badge';

<Badge label="جديد" style={{ backgroundColor: colors.primary }} />
```

### Header

```typescript
import { Header } from '@/components/ui/Header';

<Header 
  title="عنوان الصفحة"
  showBack
  rightAction={{
    icon: 'add',
    onPress: () => {}
  }}
/>
```

---

## 🌐 الـ API (Services)

### استخدام الـ Services

```typescript
import { productsService } from '@/services/products.service';

// جلب المنتجات
const products = await productsService.getAll();

// جلب منتج واحد
const product = await productsService.getById('1');

// إضافة منتج
await productsService.create({
  name: 'منتج جديد',
  price: 100,
  // ...
});

// تحديث منتج
await productsService.update('1', {
  name: 'اسم محدّث'
});

// حذف منتج
await productsService.delete('1');
```

### إنشاء Service جديد

```typescript
import api from './api';

interface MyData {
  id: string;
  name: string;
}

export const myService = {
  getAll: async (): Promise<MyData[]> => {
    const { data } = await api.get<{ data: MyData[] }>('/my-endpoint');
    return data.data;
  },
  
  getById: async (id: string): Promise<MyData> => {
    const { data } = await api.get<{ data: MyData }>(`/my-endpoint/${id}`);
    return data.data;
  },
  
  create: async (payload: Partial<MyData>): Promise<MyData> => {
    const { data } = await api.post<{ data: MyData }>('/my-endpoint', payload);
    return data.data;
  },
};
```

---

## 💾 إدارة الحالة (State Management)

### Zustand Store

```typescript
import { create } from 'zustand';

interface MyStore {
  count: number;
  increment: () => void;
  decrement: () => void;
}

export const useMyStore = create<MyStore>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
}));

// الاستخدام
function MyComponent() {
  const { count, increment } = useMyStore();
  
  return (
    <View>
      <Text>{count}</Text>
      <Button label="+" onPress={increment} />
    </View>
  );
}
```

### Store مع Persist

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useMyStore = create<MyStore>()(
  persist(
    (set) => ({
      // ... state
    }),
    {
      name: 'my-storage-key',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

---

## 🧭 التنقل (Navigation)

### الانتقال بين الصفحات

```typescript
import { router } from 'expo-router';

// الانتقال للأمام
router.push('/products/123');

// الرجوع
router.back();

// استبدال الصفحة الحالية
router.replace('/login');

// الانتقال مع parameters
router.push({
  pathname: '/products/[id]',
  params: { id: '123' }
});
```

### قراءة الـ Parameters

```typescript
import { useLocalSearchParams } from 'expo-router';

function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  
  return <Text>Product ID: {id}</Text>;
}
```

---

## 📸 رفع الصور (Image Upload)

### استخدام ImagePicker

```typescript
import { ImagePicker } from '@/components/ui/ImagePicker';
import { uploadService } from '@/services/upload.service';

function MyForm() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const handleImageChange = async (uri: string | null) => {
    if (!uri) {
      setImageUri(null);
      return;
    }
    
    try {
      setUploading(true);
      const uploadedUrl = await uploadService.uploadProductImage(uri);
      setImageUri(uploadedUrl);
    } catch (error) {
      Alert.alert('خطأ', 'فشل رفع الصورة');
    } finally {
      setUploading(false);
    }
  };
  
  return (
    <ImagePicker
      label="الصورة"
      value={imageUri}
      onChange={handleImageChange}
      uploading={uploading}
    />
  );
}
```

---

## 📊 معرض الصور المتعددة

### استخدام ProductImageGallery

```typescript
import { ProductImageGallery } from '@/components/product/ProductImageGallery';
import { productImagesService } from '@/services/product-images.service';

function ProductScreen() {
  const [images, setImages] = useState<ProductImage[]>([]);
  
  const loadImages = async () => {
    const data = await productImagesService.getAll(productId);
    setImages(data);
  };
  
  const handleAddImage = async (data: any) => {
    await productImagesService.add(productId, data);
    await loadImages();
  };
  
  const handleDeleteImage = async (imageId: string) => {
    await productImagesService.delete(productId, imageId);
    await loadImages();
  };
  
  const handleSetMainImage = async (imageId: string) => {
    await productImagesService.setMain(productId, imageId);
    await loadImages();
  };
  
  return (
    <ProductImageGallery
      images={images}
      onAddImage={() => setAddModalVisible(true)}
      onDeleteImage={handleDeleteImage}
      onSetMainImage={handleSetMainImage}
      editable
      maxImages={10}
    />
  );
}
```

---

## 📊 ماسح الباركود

### استخدام BarcodeScanner

```typescript
import { BarcodeScanner } from '@/components/barcode/BarcodeScanner';

function ScanScreen() {
  const handleScan = async (barcode: string) => {
    const product = await productsService.searchByBarcode(barcode);
    if (product) {
      // استخدم المنتج
    }
  };
  
  return (
    <BarcodeScanner
      onScan={handleScan}
      onClose={() => router.back()}
    />
  );
}
```

---

## 🔔 الإشعارات

### جدولة إشعار

```typescript
import { notificationService } from '@/services/notification.service';

await notificationService.scheduleDailyNotification(
  'ملخص المبيعات',
  'مبيعات اليوم: 150,000 ل.س',
  18,  // الساعة
  0    // الدقيقة
);
```

### إلغاء إشعار

```typescript
await notificationService.cancelDailyNotification();
```

---

## 🧪 الاختبار (Testing)

### تشغيل الاختبارات

```bash
# Backend
cd ReemaLibraryAPI
dotnet test

# Frontend
cd reema-app
npm test
```

### كتابة اختبار بسيط

```typescript
import { render, fireEvent } from '@testing-library/react-native';
import MyComponent from './MyComponent';

test('يجب أن يعرض النص الصحيح', () => {
  const { getByText } = render(<MyComponent />);
  expect(getByText('مرحباً')).toBeTruthy();
});

test('يجب أن ينفذ الدالة عند الضغط', () => {
  const onPress = jest.fn();
  const { getByText } = render(<Button label="اضغط" onPress={onPress} />);
  
  fireEvent.press(getByText('اضغط'));
  expect(onPress).toHaveBeenCalled();
});
```

---

## 🐛 حل المشاكل الشائعة

### المشكلة: الألوان لا تتغير في الوضع الداكن

```typescript
// ❌ خطأ
<View style={{ backgroundColor: '#FFFFFF' }} />

// ✅ صحيح
const colors = useAppTheme();
<View style={{ backgroundColor: colors.surface }} />
```

### المشكلة: StatusBar لا يتكيف

تأكد من استخدام `ThemedStatusBar` في `_layout.tsx`:

```typescript
function ThemedStatusBar() {
  const { theme } = useSettingsStore();
  return (
    <StatusBar 
      style={theme === 'dark' ? 'light' : 'dark'} 
      backgroundColor="transparent"
      translucent
    />
  );
}
```

### المشكلة: الصور لا تظهر

```typescript
// تأكد من استخدام المسار الكامل
const imageUrl = `${API_URL}/uploads/products/${filename}`;

// أو استخدم uploadService
const uploadedUrl = await uploadService.uploadProductImage(localUri);
```

---

## 📝 نصائح سريعة

### Do's ✅

- ✅ استخدم `useAppTheme()` للألوان دائماً
- ✅ استخدم TypeScript types لجميع البيانات
- ✅ اكتب تعليقات واضحة بالعربية
- ✅ اتبع نمط الكود الموجود
- ✅ اختبر على الأجهزة الحقيقية للكاميرا
- ✅ استخدم `async/await` بدلاً من `.then()`
- ✅ احفظ عملك بشكل دوري

### Don'ts ❌

- ❌ لا تستخدم ألوان ثابتة (hardcoded)
- ❌ لا تستخدم `any` في TypeScript
- ❌ لا تتجاهل الأخطاء في `try/catch`
- ❌ لا تنسى حذف `console.log()` قبل الـ commit
- ❌ لا تغير البنية الأساسية بدون نقاش

---

## 📚 موارد إضافية

### التوثيق
- [README الرئيسي](README.md)
- [حالة المشروع](PROJECT_STATUS.md)
- [دليل الوضع الداكن](DARK_MODE_FEATURE.md)
- [دليل معرض الصور](PRODUCT_IMAGES_FEATURE.md)

### الروابط المفيدة
- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [TypeScript Docs](https://www.typescriptlang.org/)
- [Zustand Docs](https://github.com/pmndrs/zustand)

---

<div align="center">

**آخر تحديث:** 24 يوليو 2026  
**الإصدار:** 1.0.0

صُنع بـ ❤️ لمكتبة ريما

</div>
