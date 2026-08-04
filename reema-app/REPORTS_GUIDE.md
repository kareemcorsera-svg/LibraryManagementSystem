# دليل التقارير المفصلة - Detailed Reports Guide

## 📊 نظرة عامة

تم إضافة نظام تقارير مفصل ومتقدم لمكتبة ريما يشمل:

### 1️⃣ **تقرير المبيعات التفصيلي (Sales Report)**
📍 المسار: `/reports-detailed/sales`

**الميزات:**
- قائمة تفصيلية بجميع الفواتير
- معلومات العميل والموظف لكل فاتورة
- طريقة الدفع (نقدي، بطاقة، تحويل)
- الخصومات والضرائب
- إجماليات وإحصائيات شاملة

**الإحصائيات المعروضة:**
- إجمالي المبيعات
- عدد الفواتير
- متوسط الفاتورة
- إجمالي الضرائب

---

### 2️⃣ **تقرير الأرباح والخسائر (Profit & Loss)**
📍 المسار: `/reports-detailed/profit-loss`

**الميزات:**
- حساب صافي الربح
- هامش الربح (Profit Margin)
- تقسيم الأرباح حسب الفئة
- مقارنة الإيرادات بالتكاليف

**البيانات المعروضة:**
- إجمالي الإيرادات
- إجمالي التكلفة
- الربح الإجمالي
- الخصومات والضرائب
- صافي الربح
- هامش الربح %

---

### 3️⃣ **تقرير أداء الموظفين (Employee Performance)**
📍 المسار: `/reports-detailed/employees`

**الميزات:**
- ترتيب الموظفين حسب الأداء
- عرض الموظف المتميز (Top Performer)
- إحصائيات تفصيلية لكل موظف

**المقاييس:**
- إجمالي المبيعات
- عدد الفواتير
- إجمالي الأرباح
- متوسط الفاتورة
- عدد القطع المباعة

---

### 4️⃣ **تقرير أفضل العملاء (Top Customers)**
📍 المسار: `/reports-detailed/customers`

**الميزات:**
- ترتيب العملاء حسب الإنفاق
- عرض أفضل 3 عملاء
- مؤشرات العضوية (بلاتيني، ذهبي، فضي، جديد)

**المقاييس:**
- إجمالي الإنفاق
- عدد عمليات الشراء
- متوسط الشراء
- آخر عملية شراء

---

## 🔧 البنية التقنية

### Backend (ASP.NET Core)

#### ✅ Controllers
`ReemaLibrary.API/Controllers/ReportsController.cs`
- `GET /api/reports/sales-detailed`
- `GET /api/reports/profit-loss`
- `GET /api/reports/employees`
- `GET /api/reports/customers-top`
- `GET /api/reports/low-stock`

#### ✅ DTOs
`ReemaLibrary.Core/DTOs/Reports/ReportDto.cs`
- `DetailedSalesReportDto`
- `ProfitLossReportDto`
- `EmployeePerformanceDto`
- `TopCustomerDto`
- `LowStockItemDto`

#### ✅ Repository
`ReemaLibrary.Infrastructure/Repositories/ReportRepository.cs`
- Implementation لجميع الـ methods الجديدة

#### ✅ Stored Procedures
`Database/DetailedReports_StoredProcedures.sql`
- `usp_GetDetailedSalesReport`
- `usp_GetProfitLossReport`
- `usp_GetEmployeePerformance`
- `usp_GetTopCustomers`
- `usp_GetLowStockReport`

---

### Frontend (React Native + Expo)

#### ✅ Screens
```
app/reports-detailed/
├── sales.tsx          - تقرير المبيعات
├── profit-loss.tsx    - تقرير الأرباح
├── employees.tsx      - أداء الموظفين
└── customers.tsx      - أفضل العملاء
```

#### ✅ Services
`services/reports.service.ts`
- `getDetailedSalesReport()`
- `getProfitLossReport()`
- `getEmployeePerformance()`
- `getTopCustomers()`
- `getLowStockReport()`

---

## 📝 التثبيت والإعداد

### 1. قاعدة البيانات
```sql
-- تنفيذ Stored Procedures
USE ReemaLibraryDB;
GO

-- قم بتشغيل الملف:
-- Database/DetailedReports_StoredProcedures.sql
```

### 2. Backend
```bash
# لا يوجد تثبيت إضافي - الكود جاهز
# فقط تأكد من تشغيل الـ API
cd ReemaLibraryAPI/ReemaLibrary.API
dotnet run
```

### 3. Frontend
```bash
# لا يوجد packages إضافية
# فقط شغل التطبيق
cd reema-app
npm start
```

---

## 🎯 كيفية الاستخدام

### من التطبيق:
1. اذهب إلى قسم **التقارير** من الـ Tab Bar
2. اضغط على **تقارير مفصلة**
3. اختر التقرير المطلوب:
   - تقرير المبيعات التفصيلي
   - تقرير الأرباح والخسائر
   - أداء الموظفين
   - أفضل العملاء

### المرشحات المتاحة:
- **الفترة الزمنية**: آخر 30 يوم (افتراضي)
- يمكن تخصيص الفترة لاحقاً

---

## 🚀 التطوير المستقبلي

### المخطط إضافته:
- [ ] **تصدير التقارير**
  - PDF
  - Excel
  - CSV

- [ ] **مرشحات متقدمة**
  - اختيار تاريخ البداية والنهاية
  - فلترة حسب الموظف
  - فلترة حسب الفئة
  - فلترة حسب طريقة الدفع

- [ ] **رسوم بيانية (Charts)**
  - Pie Charts للأرباح حسب الفئة
  - Bar Charts لأداء الموظفين
  - Line Charts لاتجاه المبيعات

- [ ] **جدولة التقارير**
  - إرسال تقارير تلقائية عبر البريد
  - تقارير يومية/أسبوعية/شهرية

- [ ] **مقارنات زمنية**
  - مقارنة الشهر الحالي بالشهر السابق
  - مقارنة السنة الحالية بالسنة السابقة

- [ ] **تقارير إضافية**
  - تقرير المرتجعات
  - تقرير المصروفات
  - تقرير الموردين
  - تقرير المخزون التفصيلي

---

## 📊 أمثلة على الاستخدام

### مثال 1: عرض أفضل 10 منتجات
```typescript
const topProducts = await reportsApiService.getTopProducts(10);
```

### مثال 2: تقرير الأرباح لشهر معين
```typescript
const dateFrom = new Date('2024-01-01');
const dateTo = new Date('2024-01-31');
const report = await reportsApiService.getProfitLossReport(dateFrom, dateTo);
```

### مثال 3: أداء موظف معين
```typescript
const performance = await reportsApiService.getEmployeePerformance(dateFrom, dateTo);
const employee = performance.find(e => e.userId === 5);
```

---

## 🎨 واجهة المستخدم

### الألوان المستخدمة:
- **المبيعات**: Primary Color (أزرق)
- **الأرباح**: Success Color (أخضر)
- **الموظفين**: Info Color (أزرق فاتح)
- **العملاء**: Secondary Color (برتقالي)

### المكونات:
- `Card` - عرض المعلومات
- `Badge` - التصنيفات والحالات
- `Avatar` - صور الموظفين والعملاء
- `LoadingState` - حالة التحميل
- `EmptyState` - حالة عدم وجود بيانات

---

## 🔐 الصلاحيات

جميع التقارير تحتاج:
- ✅ Authentication (JWT Token)
- ✅ Role: Admin أو Manager

---

## 📞 الدعم

للمساعدة أو الاستفسارات:
- Email: admin@reema-library.sy
- Phone: +963 11 123 4567

---

**تم التطوير بواسطة:** فريق مكتبة ريما  
**التاريخ:** 2026
**الإصدار:** 1.0.0
