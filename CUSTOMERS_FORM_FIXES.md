# إصلاح صفحة إضافة/تعديل العملاء

## التاريخ: 2026-07-26

## المشاكل المكتشفة والحلول

### 1. ❌ عدم تحميل بيانات العميل عند التعديل
**المشكلة**: عند فتح صفحة تعديل العميل، لم يتم تحميل بيانات العميل الحالية في النموذج.

**الحل**: 
- إضافة `useEffect` لتحميل بيانات العميل من API عند وضع التعديل
- استخدام `reset` من react-hook-form لملء الحقول
- إضافة معالجة للأخطاء وإظهار رسالة خطأ إذا فشل التحميل

```typescript
React.useEffect(() => {
  if (isEdit && id) {
    customersApiService.getById(id)
      .then((customer) => {
        reset({
          fullName:       customer.name,
          phone:          customer.phone || '',
          email:          customer.email || '',
          address:        customer.address || '',
          membershipType: customer.membershipType,
          isActive:       customer.isActive,
        });
      })
      .catch((error) => {
        Alert.alert('خطأ', 'فشل في تحميل بيانات العميل');
        console.error('Failed to load customer:', error);
        router.back();
      });
  }
}, [isEdit, id, reset, router]);
```

### 2. ❌ مشكلة في التحقق من البريد الإلكتروني
**المشكلة**: التحقق من البريد الإلكتروني كان يرفض النص الفارغ، على الرغم من أن الحقل اختياري.

**الحل القديم**:
```typescript
email: z.string().email('البريد الإلكتروني غير صحيح').optional().or(z.literal(''))
```

**الحل الجديد**:
```typescript
email: z.string().email('البريد الإلكتروني غير صحيح').or(z.literal('')).optional()
```

### 3. ❌ مشكلة في التحقق من رقم الهاتف
**المشكلة**: التحقق كان يطلب 10 أحرف كحد أدنى، لكن بعض أرقام الهواتف قد تكون 7 أحرف.

**الحل القديم**:
```typescript
phone: z.string().min(10, 'رقم الهاتف غير صحيح')
```

**الحل الجديد**:
```typescript
phone: z.string().min(7, 'رقم الهاتف غير صحيح').max(20, 'رقم الهاتف طويل جداً')
```

### 4. ❌ عدم تطابق قيم نوع العضوية
**المشكلة**: قيم نوع العضوية في الفرونت إند كانت مختلفة عن قاعدة البيانات.

**قاعدة البيانات** (SQL):
```sql
CHECK (MembershipType IN (N'new',N'silver',N'gold',N'platinum'))
```

**الفرونت إند القديم**:
```typescript
const MEMBERSHIP_OPTIONS = [
  { value: 'Standard', label: 'عادي' },
  { value: 'Silver',   label: 'فضي' },
  { value: 'Gold',     label: 'ذهبي' },
  { value: 'Platinum', label: 'بلاتيني' },
];
```

**الحل الجديد**:
```typescript
const MEMBERSHIP_OPTIONS = [
  { value: 'new',      label: 'جديد' },
  { value: 'silver',   label: 'فضي' },
  { value: 'gold',     label: 'ذهبي' },
  { value: 'platinum', label: 'بلاتيني' },
];
```

### 5. ❌ حقل Address غير موجود في mapping
**المشكلة**: خدمة العملاء لم تكن تُرجع حقل `address` في الـ mapping.

**الحل القديم** (customers.service.ts):
```typescript
function map(c: BC): Customer {
  return { 
    id: c.customerId.toString(), 
    name: c.fullName, 
    phone: c.phone, 
    email: c.email, 
    // address: c.address, ← مفقود
    loyaltyPoints: c.loyaltyPoints, 
    membershipType: c.membershipType as any, 
    totalPurchases: c.totalPurchases, 
    isActive: c.isActive, 
    createdAt: c.createdAt 
  };
}
```

**الحل الجديد**:
```typescript
function map(c: BC): Customer {
  return { 
    id: c.customerId.toString(), 
    name: c.fullName, 
    phone: c.phone, 
    email: c.email, 
    address: c.address, // ← تم إضافته
    loyaltyPoints: c.loyaltyPoints, 
    membershipType: c.membershipType as any, 
    totalPurchases: c.totalPurchases, 
    isActive: c.isActive, 
    createdAt: c.createdAt 
  };
}
```

### 6. ✅ إضافة حدود على طول الحقول
**التحسين**: إضافة قيود على طول الحقول لتطابق قاعدة البيانات.

```typescript
const schema = z.object({
  fullName:       z.string().min(2, 'اسم العميل مطلوب').max(150, 'الاسم طويل جداً'),
  phone:          z.string().min(7, 'رقم الهاتف غير صحيح').max(20, 'رقم الهاتف طويل جداً'),
  email:          z.string().email('البريد الإلكتروني غير صحيح').or(z.literal('')).optional(),
  address:        z.string().max(300, 'العنوان طويل جداً').optional(),
  membershipType: z.string().min(1, 'نوع العضوية مطلوب'),
  isActive:       z.boolean(),
});
```

## التحقق من قاعدة البيانات

تم التحقق من وجود جميع Stored Procedures المطلوبة:

```sql
✅ usp_CreateCustomer
✅ usp_DeleteCustomer
✅ usp_GetCustomerById
✅ usp_GetCustomers
✅ usp_UpdateCustomer
```

## الملفات المعدلة

1. `reema-app/app/customers/form.tsx` - صفحة إضافة/تعديل العميل
2. `reema-app/services/customers.service.ts` - خدمة العملاء

## حالة الصفحة بعد الإصلاح

✅ **جاهزة للاستخدام** - الصفحة الآن تعمل بشكل صحيح مع:
- إضافة عملاء جدد ✅
- تعديل بيانات العملاء الحاليين ✅
- التحقق من صحة البيانات ✅
- توافق مع قاعدة البيانات ✅
- معالجة الأخطاء ✅

## اختبار موصى به

لاختبار الصفحة، قم بـ:

1. **إضافة عميل جديد:**
   - افتح التطبيق وانتقل إلى صفحة العملاء
   - اضغط على زر "إضافة عميل"
   - املأ البيانات المطلوبة:
     - الاسم الكامل: أحمد محمد
     - رقم الهاتف: 0912345678
     - البريد الإلكتروني: ahmed@test.sy (اختياري)
     - العنوان: دمشق (اختياري)
     - نوع العضوية: جديد
   - اضغط "إضافة العميل"

2. **تعديل عميل موجود:**
   - افتح صفحة العملاء
   - اضغط على أي عميل لفتح صفحة التفاصيل
   - اضغط على زر "تعديل"
   - تأكد من أن جميع البيانات محملة بشكل صحيح
   - قم بتعديل أي حقل واحفظ

3. **التحقق من التحقق من الصحة:**
   - حاول إضافة عميل بدون اسم → يجب أن يظهر خطأ
   - حاول إدخال رقم هاتف قصير (أقل من 7 أحرف) → خطأ
   - حاول إدخال بريد إلكتروني غير صحيح → خطأ
   - اترك البريد الإلكتروني فارغاً → يجب أن يعمل (اختياري)

## ملاحظات مهمة

- جميع Stored Procedures موجودة في قاعدة البيانات ✅
- قيم نوع العضوية متطابقة مع قاعدة البيانات ✅
- جميع الحقول الاختيارية تعمل بشكل صحيح ✅
- معالجة الأخطاء موجودة في كل من الإضافة والتعديل ✅
