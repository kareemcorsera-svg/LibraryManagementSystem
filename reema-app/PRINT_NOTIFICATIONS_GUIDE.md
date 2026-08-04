# دليل طباعة الفواتير والإشعارات

## 📋 **طباعة الفواتير (Invoice Printing)**

### الميزات:
✅ تصميم فاتورة احترافي بالعربية  
✅ طباعة PDF على الموبايل  
✅ طباعة مباشرة على الويب  
✅ مشاركة الفاتورة عبر WhatsApp, Email, etc.  
✅ حفظ PDF في الجهاز  

### المكونات المضافة:

#### 1. **Service Layer**
`services/invoice-print.service.ts`

**Functions:**
- `printInvoice(invoice)` - طباعة الفاتورة
- `shareInvoice(invoice)` - مشاركة الفاتورة
- `generateInvoicePDF(invoice)` - إنشاء PDF
- `generateInvoiceHTML(invoice)` - إنشاء HTML للفاتورة

#### 2. **UI Integration**
`app/invoices/[id].tsx`
- زر "طباعة الفاتورة"
- زر "مشاركة الفاتورة"

### تصميم الفاتورة:

```
┌─────────────────────────────────────┐
│         مكتبة ريما                 │
│    العنوان | الهاتف | البريد       │
├─────────────────────────────────────┤
│  رقم الفاتورة  │ التاريخ │ العميل │
├─────────────────────────────────────┤
│  # │ المنتج │ السعر │ الكمية │ الإجمالي │
│  1 │ منتج 1 │ 100  │   2   │   200   │
│  2 │ منتج 2 │ 150  │   1   │   150   │
├─────────────────────────────────────┤
│  المجموع الفرعي:           350    │
│  الخصم:                   - 20     │
│  الضريبة:                  49.5   │
│  ═══════════════════════════════    │
│  الإجمالي النهائي:        379.5   │
├─────────────────────────────────────┤
│  طريقة الدفع: نقدي               │
├─────────────────────────────────────┤
│       شكراً لتعاملكم معنا          │
└─────────────────────────────────────┘
```

### الاستخدام:

```typescript
import { printInvoice, shareInvoice } from '@/services/invoice-print.service';

// طباعة
await printInvoice({
  invoiceNumber: 'INV-001',
  saleDate: new Date().toISOString(),
  customerName: 'أحمد محمد',
  employeeName: 'ريما العلي',
  items: [...],
  subtotal: 350,
  discount: 20,
  tax: 49.5,
  total: 379.5,
  paymentMethod: 'cash',
});

// مشاركة
await shareInvoice({...});
```

---

## 🔔 **الإشعارات (Notifications)**

### الميزات:
✅ إشعارات محلية (Local Notifications)  
✅ إشعارات مجدولة (Scheduled)  
✅ تنبيهات المخزون المنخفض  
✅ تنبيهات المبيعات  
✅ ملخص يومي مجدول  
✅ إدارة الإشعارات من الإعدادات  

### المكونات المضافة:

#### 1. **Service Layer**
`services/notification.service.ts`

**Functions:**
- `requestNotificationPermissions()` - طلب صلاحيات
- `scheduleNotification(title, body, data)` - جدولة إشعار
- `notifyLowStock(product, stock)` - تنبيه مخزون منخفض
- `notifyNewSale(invoice, total)` - تنبيه بيع جديد
- `notifyDailySales(total, count)` - ملخص يومي
- `scheduleDailySalesSummary(hour)` - جدولة ملخص يومي
- `setupNotificationListeners()` - إعداد المستمعين

#### 2. **Settings Component**
`components/settings/NotificationSettings.tsx`
- تفعيل/تعطيل الإشعارات
- إشعارات المبيعات
- تنبيهات المخزون
- ملخص يومي
- اختبار الإشعارات

#### 3. **App Integration**
`app/_layout.tsx`
- إعداد notification listeners
- معالجة الإشعارات المستلمة

### أنواع الإشعارات:

#### 1️⃣ **إشعارات المبيعات**
```typescript
await notifyNewSale('INV-001', 15000);
// ✅ عملية بيع جديدة
// فاتورة #INV-001
// المبلغ: 15,000 ل.س
```

#### 2️⃣ **تنبيهات المخزون**
```typescript
await notifyLowStock('طقم أقلام', 3, 10);
// ⚠️ تنبيه مخزون منخفض
// طقم أقلام: الكمية المتبقية 3 من 10
```

#### 3️⃣ **الملخص اليومي**
```typescript
await scheduleDailySalesSummary(20, 0); // 8:00 PM
// 📊 ملخص المبيعات اليومية
// إجمالي المبيعات: 125,000 ل.س
// عدد الفواتير: 45
```

### الإعدادات:

#### من صفحة الإعدادات:
1. اذهب إلى **الإعدادات**
2. اختر تبويب **الإشعارات**
3. فعّل/عطّل الإشعارات المطلوبة
4. اختبر الإشعارات

#### Programmatically:
```typescript
import { notifyLowStock } from '@/services/notification.service';

// عند إتمام عملية بيع
if (newStock <= minStock) {
  await notifyLowStock(productName, newStock, minStock);
}

// عند إضافة منتج للسلة
await notifyNewSale(invoiceNumber, total);
```

---

## 📦 **Dependencies المضافة**

```json
{
  "react-native-print": "^0.11.0",
  "expo-sharing": "~12.0.1",
  "expo-file-system": "~18.0.4",
  "expo-notifications": "~0.30.3"
}
```

---

## 🔧 **التثبيت والإعداد**

### 1. تثبيت الـ Dependencies:
```bash
cd reema-app
npm install react-native-print expo-sharing expo-file-system expo-notifications --legacy-peer-deps
```

### 2. تحديث app.json:
```json
{
  "expo": {
    "plugins": [
      ["expo-notifications", {
        "icon": "./assets/icon.png",
        "color": "#667eea"
      }]
    ]
  }
}
```

### 3. الصلاحيات المطلوبة:

#### iOS (ios/Info.plist):
```xml
<key>NSPhotoLibraryUsageDescription</key>
<string>نحتاج الوصول للصور لحفظ الفواتير</string>
```

#### Android (android/app/src/main/AndroidManifest.xml):
```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
```

---

## 🎯 **أمثلة الاستخدام**

### مثال 1: طباعة فاتورة بعد إتمام البيع
```typescript
// في صفحة POS بعد إتمام البيع
const handleCompleteSale = async () => {
  // 1. حفظ البيع
  const sale = await salesApiService.create(saleData);
  
  // 2. طباعة الفاتورة
  await printInvoice({
    invoiceNumber: sale.invoiceNumber,
    ...saleData
  });
  
  // 3. إرسال إشعار
  await notifyNewSale(sale.invoiceNumber, sale.total);
};
```

### مثال 2: فحص المخزون وإرسال تنبيه
```typescript
// في صفحة المخزون
const checkLowStock = async () => {
  const products = await productsApiService.getAll();
  const lowStock = products.filter(p => p.stock <= p.minStock);
  
  if (lowStock.length > 0) {
    await checkAndNotifyLowStock(lowStock);
  }
};
```

### مثال 3: جدولة ملخص يومي
```typescript
// في الإعدادات أو عند تسجيل الدخول
useEffect(() => {
  scheduleDailySalesSummary(20, 0); // 8:00 PM
}, []);
```

---

## 🎨 **التخصيص**

### تخصيص تصميم الفاتورة:
```typescript
// في invoice-print.service.ts
function generateInvoiceHTML(invoice: InvoiceData): string {
  // عدّل الـ HTML و CSS حسب احتياجاتك
  return `
    <style>
      .header { background: your-color; }
      ...
    </style>
  `;
}
```

### تخصيص الإشعارات:
```typescript
// في notification.service.ts
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    // أضف إعدادات إضافية
  }),
});
```

---

## 🚀 **التطوير المستقبلي**

### المخطط إضافته:

#### للطباعة:
- [ ] **Thermal Printer Support** - دعم الطابعات الحرارية
- [ ] **Bluetooth Printing** - طباعة عبر Bluetooth
- [ ] **Multiple Templates** - قوالب متعددة للفواتير
- [ ] **Custom Branding** - شعار المتجر في الفاتورة
- [ ] **Receipt Size Options** - خيارات حجم الفاتورة (A4, 80mm, 58mm)

#### للإشعارات:
- [ ] **Push Notifications** - إشعارات من السيرفر
- [ ] **Notification History** - سجل الإشعارات
- [ ] **Custom Sounds** - أصوات مخصصة للإشعارات
- [ ] **Rich Notifications** - إشعارات غنية بالمحتوى
- [ ] **Action Buttons** - أزرار في الإشعارات (Reply, View, etc.)

---

## 📱 **اختبار الميزات**

### اختبار الطباعة:
1. افتح التطبيق
2. اذهب لقسم **الفواتير**
3. اختر أي فاتورة
4. اضغط "طباعة الفاتورة"
5. تحقق من ظهور preview الفاتورة

### اختبار الإشعارات:
1. افتح التطبيق
2. اذهب للإعدادات > الإشعارات
3. فعّل الإشعارات
4. اضغط زر "إشعار بيع" أو "إشعار مخزون"
5. تحقق من ظهور الإشعار

---

## 🐛 **استكشاف الأخطاء**

### مشكلة: الإشعارات لا تظهر
```typescript
// تحقق من الصلاحيات
const { status } = await Notifications.getPermissionsAsync();
console.log('Permission status:', status);

// اطلب الصلاحيات
if (status !== 'granted') {
  await Notifications.requestPermissionsAsync();
}
```

### مشكلة: الطباعة لا تعمل على الويب
```typescript
// الطباعة على الويب تفتح نافذة طباعة المتصفح
// تأكد من السماح بالنوافذ المنبثقة (Popups)
```

### مشكلة: PDF لا يُنشأ
```typescript
// تحقق من صلاحيات الملفات
import * as FileSystem from 'expo-file-system';
console.log('Documents directory:', FileSystem.documentDirectory);
```

---

## 📞 **الدعم**

للمساعدة أو الاستفسارات:
- Email: admin@reema-library.sy
- Phone: +963 11 123 4567

---

**تم التطوير بواسطة:** فريق مكتبة ريما  
**التاريخ:** 2026  
**الإصدار:** 1.0.0
