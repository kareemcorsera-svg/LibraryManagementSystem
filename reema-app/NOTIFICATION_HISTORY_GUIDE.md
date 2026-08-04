# دليل سجل الإشعارات - Notification History

## 📜 **نظرة عامة**

تم إضافة سجل شامل للإشعارات يحفظ جميع الإشعارات التي تم إرسالها، حتى لو لم ينتبه لها الموظف أو راحت.

---

## ✨ **الميزات الرئيسية**

### 1️⃣ **حفظ تلقائي**
✅ كل إشعار يرسل يُحفظ تلقائياً في السجل  
✅ يحفظ حتى 100 إشعار  
✅ الإشعارات القديمة تُحذف تلقائياً  

### 2️⃣ **تصنيف الإشعارات**
- 🟡 **مخزون منخفض** (Low Stock)
- 🟢 **مبيعة جديدة** (New Sale)
- 🔵 **ملخص يومي** (Daily Sales)
- 🟣 **تذكير يومي** (Daily Reminder)
- 🔴 **ملخص مخزون** (Low Stock Summary)
- ⚪ **أخرى** (Other)

### 3️⃣ **حالات القراءة**
- **غير مقروء** 🔵 - إشعار جديد لم يُفتح
- **مقروء** ⚪ - تم الاطلاع عليه

### 4️⃣ **إدارة كاملة**
✅ عرض الكل أو غير المقروءة فقط  
✅ وضع علامة مقروء  
✅ وضع علامة مقروء على الكل  
✅ حذف إشعار واحد  
✅ مسح جميع الإشعارات  
✅ Pull to refresh  

### 5️⃣ **Badge Counter**
✅ عداد الإشعارات غير المقروءة في صفحة More  
✅ تحديث تلقائي كل دقيقة  
✅ تحديث عند فتح التطبيق  

---

## 🏗️ **البنية التقنية**

### **Services:**

#### `notification-history.service.ts`
```typescript
// حفظ إشعار في السجل
saveToHistory(notification)

// جلب كل السجل
getHistory()

// عدد غير المقروءة
getUnreadCount()

// وضع علامة مقروء
markAsRead(id)
markAllAsRead()

// حذف
deleteNotification(id)
clearHistory()

// فلترة
getByType(type)
getByDateRange(from, to)
getTodayNotifications()
```

#### `notification.service.ts` (Updated)
- حفظ تلقائي عند إرسال أي إشعار
- الربط مع notification-history

---

## 📱 **واجهة المستخدم**

### **Screens:**

#### `app/notifications-history.tsx`
- قائمة كاملة بالإشعارات
- فلتر (الكل / غير مقروءة)
- Pull to refresh
- Long press للحذف
- قائمة إجراءات

### **Hooks:**

#### `hooks/useUnreadNotifications.ts`
- Hook للحصول على عدد غير المقروءة
- تحديث تلقائي
- استخدام في أي component

---

## 🎨 **التصميم**

### **ألوان حسب النوع:**
```typescript
{
  low_stock: '#f59e0b',        // برتقالي
  new_sale: '#10b981',         // أخضر
  daily_sales: '#3b82f6',      // أزرق
  daily_reminder: '#8b5cf6',   // بنفسجي
  low_stock_summary: '#ef4444', // أحمر
  other: '#6b7280',            // رمادي
}
```

### **أيقونات حسب النوع:**
```typescript
{
  low_stock: 'warning',
  new_sale: 'checkmark-circle',
  daily_sales: 'bar-chart',
  daily_reminder: 'time',
  low_stock_summary: 'alert-circle',
  other: 'notifications',
}
```

### **حالات الإشعار:**
- **غير مقروء**: خلفية ملونة + border أيسر + نقطة زرقاء
- **مقروء**: خلفية عادية + بدون نقطة

---

## 🎯 **كيفية الاستخدام**

### **من التطبيق:**

1. **الوصول للسجل:**
   - افتح التطبيق
   - اذهب لتبويب **المزيد (More)**
   - اضغط على **سجل الإشعارات**
   - ستجد badge بعدد الإشعارات غير المقروءة

2. **عرض الإشعارات:**
   - **الكل** - جميع الإشعارات
   - **غير مقروءة** - الإشعارات الجديدة فقط

3. **وضع علامة مقروء:**
   - اضغط على أي إشعار

4. **حذف إشعار:**
   - Long press على الإشعار
   - أو اضغط أيقونة سلة المهملات

5. **إجراءات جماعية:**
   - اضغط على ⋮ في الأعلى
   - اختر:
     - وضع علامة مقروء على الكل
     - مسح جميع الإشعارات

---

## 💻 **للمطورين**

### **استخدام programmatically:**

```typescript
import { 
  saveToHistory,
  getHistory,
  markAsRead,
  getUnreadCount 
} from '@/services/notification-history.service';

// حفظ إشعار
await saveToHistory({
  type: 'new_sale',
  title: 'عملية بيع جديدة',
  body: 'فاتورة #INV-001',
  data: { invoiceId: '123' },
});

// جلب السجل
const history = await getHistory();

// عدد غير المقروءة
const count = await getUnreadCount();

// وضع علامة مقروء
await markAsRead('notif_123');
```

### **استخدام Hook:**

```typescript
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';

function MyComponent() {
  const { count, loading, refresh } = useUnreadNotifications();
  
  return (
    <View>
      <Text>إشعارات غير مقروءة: {count}</Text>
      <Button onPress={refresh}>تحديث</Button>
    </View>
  );
}
```

---

## 📊 **مثال على البيانات المحفوظة**

```typescript
{
  id: 'notif_1234567890_abc123',
  type: 'low_stock',
  title: '⚠️ تنبيه مخزون منخفض',
  body: 'طقم أقلام رسم: الكمية المتبقية 3 من 10',
  data: {
    type: 'low_stock',
    productName: 'طقم أقلام رسم',
    stock: 3,
    minStock: 10,
  },
  timestamp: '2026-07-24T14:30:00.000Z',
  read: false,
}
```

---

## 🔄 **التحديث التلقائي**

### **متى يتحدث العداد:**
1. عند فتح التطبيق
2. عند الرجوع للـ foreground
3. كل دقيقة (أثناء استخدام التطبيق)
4. عند فتح صفحة السجل

### **حدود التخزين:**
- **الحد الأقصى**: 100 إشعار
- **التنظيف التلقائي**: الإشعارات القديمة تُحذف تلقائياً
- **التخزين**: AsyncStorage محلي (لا يحتاج إنترنت)

---

## 🎨 **مثال مرئي**

```
┌────────────────────────────────────────┐
│   سجل الإشعارات              ←       │
├────────────────────────────────────────┤
│  [الكل: 15]  [غير مقروءة: 3]    ⋮   │
├────────────────────────────────────────┤
│ 🟡 [●] ⚠️ تنبيه مخزون منخفض         │
│    طقم أقلام: 3 من 10               │
│    منذ 5 دقائق                  🗑   │
├────────────────────────────────────────┤
│ 🟢 [●] ✅ عملية بيع جديدة            │
│    فاتورة #INV-001: 15,000 ل.س      │
│    منذ 15 دقيقة                 🗑   │
├────────────────────────────────────────┤
│ 🔵     📊 ملخص المبيعات اليومية     │
│    125,000 ل.س | 45 فاتورة          │
│    أمس 8:00 PM                  🗑   │
└────────────────────────────────────────┘

[●] = غير مقروء
```

---

## 🚀 **التطوير المستقبلي**

### المخطط إضافته:
- [ ] **Notification Categories** - تصنيفات أكثر
- [ ] **Search & Filter** - بحث في السجل
- [ ] **Export History** - تصدير السجل
- [ ] **Cloud Sync** - مزامنة عبر الأجهزة
- [ ] **Archive** - أرشفة الإشعارات القديمة
- [ ] **Rich Content** - صور ومحتوى غني
- [ ] **Action Buttons** - أزرار إجراءات في الإشعار

---

## 🐛 **استكشاف الأخطاء**

### المشكلة: السجل فارغ
```typescript
// تحقق من الحفظ
const history = await getHistory();
console.log('History:', history);
```

### المشكلة: Badge لا يتحدث
```typescript
// تحقق من Hook
const { count, loading } = useUnreadNotifications();
console.log('Unread count:', count);
```

### المشكلة: الإشعارات لا تُحفظ
```typescript
// تأكد من استدعاء saveToHistory في scheduleNotification
// تم إضافته تلقائياً في notification.service.ts
```

---

## 📁 **الملفات المضافة/المعدلة**

```
reema-app/
├── services/
│   ├── notification-history.service.ts    ✅ NEW
│   └── notification.service.ts            ✅ UPDATED
├── hooks/
│   └── useUnreadNotifications.ts          ✅ NEW
├── app/
│   ├── notifications-history.tsx          ✅ NEW
│   ├── _layout.tsx                        ✅ UPDATED
│   └── (tabs)/
│       └── more.tsx                       ✅ UPDATED
└── NOTIFICATION_HISTORY_GUIDE.md          ✅ NEW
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

---

**الآن لن يضيع أي إشعار! كل شيء محفوظ في السجل** 📜✅
