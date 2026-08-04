# دليل المطور - ميزة مسح الباركود
# Developer Guide - Barcode Scanner Feature

---

## البنية المعمارية (Architecture) 🏗️

### نظرة عامة على المكونات

```
┌─────────────────────────────────────────────────────┐
│                    APP LAYER                         │
│  ┌──────────────────┐    ┌──────────────────┐      │
│  │  Sales Screen    │───▶│ Scanner Screen   │      │
│  │  (tabs/sales)    │    │ (barcode-scanner)│      │
│  └──────────────────┘    └─────────┬────────┘      │
└───────────────────────────────────────┼─────────────┘
                                        │
┌───────────────────────────────────────┼─────────────┐
│               COMPONENTS LAYER         │             │
│  ┌──────────────────┐    ┌────────────▼──────┐     │
│  │ BarcodeScanner   │◀───│ BarcodeManualInput│     │
│  │  (Camera UI)     │    │   (Fallback)      │     │
│  └────────┬─────────┘    └───────────────────┘     │
└───────────┼─────────────────────────────────────────┘
            │
┌───────────▼─────────────────────────────────────────┐
│                  SERVICES LAYER                      │
│  ┌──────────────────────────────────────────┐       │
│  │   productsApiService.searchByBarcode()   │       │
│  └───────────────────┬──────────────────────┘       │
└────────────────────────┼────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────┐
│                      API LAYER                       │
│     GET /api/products?search={barcode}              │
└────────────────────────┬────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────┐
│                   DATABASE LAYER                     │
│    usp_GetProducts (searches Barcode field)         │
└─────────────────────────────────────────────────────┘
```

---

## هيكل الملفات (File Structure) 📂

```
reema-app/
│
├── app/
│   ├── (tabs)/
│   │   └── sales.tsx                    # زر الباركود + تكامل
│   │
│   ├── barcode-scanner.tsx              # شاشة المسح الرئيسية
│   └── _layout.tsx                      # Routes configuration
│
├── components/
│   └── barcode/
│       ├── BarcodeScanner.tsx           # مكون الماسح الأساسي
│       └── BarcodeManualInput.tsx       # مكون الإدخال اليدوي
│
├── services/
│   └── products.service.ts              # searchByBarcode()
│
└── types/
    └── index.ts                         # Product type (Barcode field)
```

---

## واجهات البرمجة (APIs) 🔌

### 1. BarcodeScanner Component

```typescript
interface BarcodeScannerProps {
  onScan: (barcode: string) => void;    // callback عند المسح الناجح
  onClose: () => void;                   // callback عند الإغلاق
}

// الاستخدام:
<BarcodeScanner
  onScan={(barcode) => console.log('Scanned:', barcode)}
  onClose={() => router.back()}
/>
```

**المميزات:**
- إدارة صلاحيات الكاميرا تلقائياً
- Debounce مدمج (2 ثانية)
- دعم Flashlight
- UI محسّن مع زوايا وخط مسح

---

### 2. BarcodeManualInput Component

```typescript
interface BarcodeManualInputProps {
  onSubmit: (barcode: string) => void;   // callback عند الإرسال
  onScanPress?: () => void;              // اختياري: للتبديل للماسح
}

// الاستخدام:
<BarcodeManualInput
  onSubmit={(barcode) => handleSearch(barcode)}
  onScanPress={() => setMode('scan')}
/>
```

**المميزات:**
- لوحة أرقام للإدخال
- Validation مدمج
- زر بحث ديناميكي

---

### 3. Products Service API

```typescript
// searchByBarcode - البحث بالباركود
const searchByBarcode = async (barcode: string): Promise<Product | null>

// مثال:
const product = await productsApiService.searchByBarcode('1234567890123');
if (product) {
  console.log('Found:', product.name);
} else {
  console.log('Not found');
}
```

**الآلية:**
1. يستدعي `GET /api/products?search={barcode}`
2. يبحث في نتيجة واحدة فقط (`pageSize: 1`)
3. يتحقق من تطابق الباركود بالضبط
4. يعيد `null` إذا لم يجد

---

## تدفق البيانات (Data Flow) 🔄

### مسار المسح الناجح:

```
1. المستخدم يوجه الكاميرا للباركود
   ↓
2. BarcodeScanner يكشف الباركود
   ↓
3. Vibration.vibrate(100) - اهتزاز
   ↓
4. onScan callback ينفذ
   ↓
5. searchBarcode(barcode) يُستدعى
   ↓
6. productsApiService.searchByBarcode() - API call
   ↓
7. Backend: usp_GetProducts WHERE Barcode = @Search
   ↓
8. إرجاع Product أو null
   ↓
9. عرض النتيجة في Modal
   ↓
10. المستخدم يختار: إضافة للسلة / عرض / مسح آخر
```

---

## الحالات والأخطاء (States & Errors) ⚠️

### States في Scanner Screen

```typescript
const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
const [showResult, setShowResult] = useState(false);
const [isLoading, setIsLoading] = useState(false);
const [showManualInput, setShowManualInput] = useState(false);
```

### معالجة الأخطاء

```typescript
try {
  const product = await productsApiService.searchByBarcode(barcode);
  if (product) {
    // Success path
  } else {
    // Not found path
    Alert.alert('منتج غير موجود', ...);
  }
} catch (error) {
  // Network error / API error
  Alert.alert('خطأ', 'حدث خطأ أثناء البحث');
} finally {
  setIsLoading(false);
}
```

---

## الأداء والتحسينات (Performance) ⚡

### 1. Debounce في المسح
```typescript
// في BarcodeScanner.tsx
const handleBarCodeScanned = ({ type, data }) => {
  if (scanned) return; // منع المسح المتكرر
  
  setScanned(true);
  onScan(data);
  
  setTimeout(() => {
    setScanned(false); // السماح بمسح آخر بعد 2 ثانية
  }, 2000);
};
```

**الفائدة:** منع المسح المتكرر للباركود نفسه

---

### 2. تحسين استعلام API
```typescript
// في products.service.ts
searchByBarcode: async (barcode: string) => {
  const { data } = await api.get('/products', {
    params: { search: barcode, pageSize: 1 } // نتيجة واحدة فقط
  });
  // ...
}
```

**الفائدة:** استعلام أسرع وأخف

---

### 3. Lazy Loading للكاميرا
```typescript
// الكاميرا تُحمل فقط عند فتح الشاشة
// وتُغلق تلقائياً عند الخروج
```

**الفائدة:** توفير الموارد والبطارية

---

## أمثلة برمجية (Code Examples) 💻

### مثال 1: استخدام الماسح في شاشة مخصصة

```typescript
import { BarcodeScanner } from '@/components/barcode/BarcodeScanner';

function MyCustomScreen() {
  const [result, setResult] = useState<string>('');

  const handleScan = async (barcode: string) => {
    setResult(barcode);
    // القيام بشيء مع الباركود
    const product = await productsApiService.searchByBarcode(barcode);
    if (product) {
      // معالجة المنتج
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

### مثال 2: إضافة نوع باركود جديد

```typescript
// في BarcodeScanner.tsx، السطر 54
barCodeTypes={[
  BarCodeScanner.Constants.BarCodeType.ean13,
  BarCodeScanner.Constants.BarCodeType.ean8,
  // أضف نوع جديد:
  BarCodeScanner.Constants.BarCodeType.code93,
  BarCodeScanner.Constants.BarCodeType.datamatrix,
]}
```

**الأنواع المتاحة:**
- `ean13`, `ean8`
- `upc_a`, `upc_e`
- `code39`, `code128`, `code93`
- `qr`
- `pdf417`, `datamatrix`, `aztec`
- `interleaved2of5`, `itf14`

---

### مثال 3: تخصيص UI الماسح

```typescript
// في BarcodeScanner.tsx
// مثال: تغيير لون الزوايا
const cornerStyle = {
  ...styles.corner,
  borderColor: '#00ff00', // لون أخضر مخصص
};
```

---

### مثال 4: إضافة تحليلات (Analytics)

```typescript
const handleScan = async (barcode: string) => {
  // إضافة تتبع للتحليلات
  analytics.track('barcode_scanned', {
    barcode: barcode,
    timestamp: new Date().toISOString(),
    screen: 'sales',
  });

  // البحث عن المنتج
  const product = await productsApiService.searchByBarcode(barcode);
  
  if (product) {
    analytics.track('product_found', { productId: product.id });
  } else {
    analytics.track('product_not_found', { barcode });
  }
};
```

---

## الاختبار (Testing) 🧪

### Unit Tests (مقترح)

```typescript
// BarcodeScanner.test.tsx
describe('BarcodeScanner', () => {
  it('should call onScan when barcode detected', () => {
    const mockOnScan = jest.fn();
    // ... test implementation
  });

  it('should prevent duplicate scans within 2 seconds', () => {
    // ... test debounce
  });

  it('should request camera permission on mount', () => {
    // ... test permission
  });
});
```

---

### Integration Tests (مقترح)

```typescript
// barcode-scanner.screen.test.tsx
describe('Barcode Scanner Screen', () => {
  it('should search API when barcode scanned', async () => {
    // Mock API
    const mockSearch = jest.spyOn(productsApiService, 'searchByBarcode');
    // Scan barcode
    // Assert mockSearch was called
  });

  it('should show product details when found', async () => {
    // Mock successful search
    // Assert Modal is visible
  });

  it('should show error when product not found', async () => {
    // Mock empty search
    // Assert Alert is shown
  });
});
```

---

## Debugging 🐛

### تفعيل Console Logs

```typescript
// في barcode-scanner.tsx
const searchBarcode = async (barcode: string) => {
  console.log('[DEBUG] Searching for barcode:', barcode);
  
  try {
    const product = await productsApiService.searchByBarcode(barcode);
    console.log('[DEBUG] Search result:', product);
    // ...
  } catch (error) {
    console.error('[ERROR] Search failed:', error);
  }
};
```

---

### استخدام React Native Debugger

```bash
# تشغيل الـ Debugger
open "rndebugger://set-debugger-loc?host=localhost&port=8081"
```

ثم في التطبيق، اضغط `Cmd/Ctrl + D` → Debug

---

### فحص Network Requests

```typescript
// في services/api.ts، أضف interceptor
api.interceptors.request.use(request => {
  console.log('[API Request]', request.method, request.url);
  return request;
});

api.interceptors.response.use(response => {
  console.log('[API Response]', response.status, response.data);
  return response;
});
```

---

## الأمان (Security) 🔒

### 1. عدم تخزين الصور
```typescript
// ✅ صحيح - لا يتم تخزين صور
// الماسح يعالج الباركود فوراً ولا يحفظ الصورة
```

### 2. Validation على الباركود
```typescript
const isValidBarcode = (barcode: string): boolean => {
  // تحقق من الطول والنوع
  return /^[0-9]+$/.test(barcode) && barcode.length >= 8;
};

// استخدام:
if (!isValidBarcode(barcode)) {
  Alert.alert('خطأ', 'الباركود غير صالح');
  return;
}
```

### 3. Rate Limiting (مقترح للـ Backend)
```csharp
// في ProductsController.cs
[RateLimit(requests: 100, perMinute: 1)]
public async Task<IActionResult> GetProducts(...)
```

---

## نصائح التطوير (Development Tips) 💡

### 1. اختبار بدون جهاز حقيقي
```typescript
// أضف زر "Test Mode" للتطوير
{__DEV__ && (
  <Button
    label="Test Barcode: 1234567890123"
    onPress={() => handleScan('1234567890123')}
  />
)}
```

---

### 2. استخدام Mock Data
```typescript
// في development، استخدم mock بدل API
const searchByBarcode = async (barcode: string) => {
  if (__DEV__) {
    return mockProducts.find(p => p.barcode === barcode) || null;
  }
  // Production API call
  return await productsApiService.searchByBarcode(barcode);
};
```

---

### 3. Hot Reload للتطوير السريع
```bash
# تأكد من تشغيل metro bundler
npm start

# في terminal آخر
npm run android  # أو ios
```

---

## مساهمة في التطوير (Contributing) 🤝

### إضافة ميزة جديدة

1. **Fork & Branch**
```bash
git checkout -b feature/barcode-history
```

2. **التطوير**
- أضف الكود الجديد
- اكتب Tests
- حدّث التوثيق

3. **Testing**
```bash
npm run lint
npm run test  # إذا كانت موجودة
```

4. **Pull Request**
- اشرح الميزة الجديدة
- أرفق Screenshots/Videos
- اذكر Breaking Changes إن وجدت

---

## الموارد الإضافية (Resources) 📚

### التوثيق الرسمي
- [Expo Barcode Scanner](https://docs.expo.dev/versions/latest/sdk/bar-code-scanner/)
- [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/)
- [React Native Vibration](https://reactnative.dev/docs/vibration)

### أدوات مفيدة
- [Barcode Generator](https://barcode.tec-it.com/)
- [QR Code Generator](https://www.qr-code-generator.com/)
- [React Native Debugger](https://github.com/jhen0409/react-native-debugger)

### مكتبات ذات صلة
- `react-native-vision-camera` - بديل أقوى للكاميرا
- `react-native-barcode-builder` - لإنشاء الباركود
- `react-native-qrcode-svg` - لعرض QR codes

---

## الخلاصة 🎓

هذا الدليل يغطي:
- ✅ البنية المعمارية الكاملة
- ✅ واجهات البرمجة APIs
- ✅ أمثلة برمجية عملية
- ✅ نصائح الأداء والأمان
- ✅ طرق الاختبار والـ Debugging
- ✅ كيفية المساهمة في التطوير

**للأسئلة أو الاستفسارات، راجع الملفات الأخرى أو تواصل مع الفريق.**

---

**Happy Coding! 💻✨**
