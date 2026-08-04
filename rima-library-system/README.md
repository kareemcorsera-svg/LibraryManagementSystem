# مكتبة ريما — Rima Library Management System

نظام إدارة متكامل لمكتبة ريما في الكفر، السويداء، سوريا.  
تأسست عام 2018 — تبيع: قرطاسية، كتب، هدايا، ألعاب، مستحضرات تجميل، عطور، وتقدم خدمات الطباعة.

---

## 🚀 تشغيل المشروع (3 خطوات فقط)

افتح Terminal داخل مجلد `rima-library-system` ثم نفّذ:

```bash
# 1 — تثبيت المكتبات
npm install

# 2 — تشغيل بيئة التطوير
npm run dev

# 3 — افتح المتصفح على
http://localhost:5173
```

### بيانات الدخول التجريبية
| الحقل | القيمة |
|-------|--------|
| اسم المستخدم | أي نص (مثال: `admin`) |
| كلمة المرور  | أي نص (مثال: `123456`) |

---

## 🗂️ هيكل المشروع

```
src/
├── theme/           # نظام الألوان، الظلال، الأنصاف، المسافات، الحركات
│   ├── colors.ts    ← غيّر أي قيمة هنا ليتحدث التطبيق كله
│   ├── shadows.ts
│   ├── radius.ts
│   ├── spacing.ts
│   └── animations.ts
│
├── types/           # جميع تعريفات TypeScript
├── constants/       # بيانات ثابتة (تصنيفات، أدوار، إعدادات المتجر)
├── store/           # Zustand stores (auth, ui, cart)
├── services/        # بيانات تجريبية mock data
├── hooks/           # useDebounce, usePagination, useNotification
├── utils/           # cn(), formatCurrency(), formatDate()...
│
├── components/
│   ├── ui/          # 15+ مكوّن قابل لإعادة الاستخدام
│   │   ├── Button, Input, Select, Switch, Badge
│   │   ├── Card, Modal, Drawer, Pagination
│   │   ├── StatCard, SearchInput, PageHeader
│   │   ├── EmptyState, LoadingState, NotificationToast
│   └── layout/
│       ├── Sidebar.tsx        (RTL, Desktop + Mobile Drawer)
│       ├── Topbar.tsx
│       ├── BottomNavigation.tsx
│       └── AnimatedPage.tsx
│
├── layouts/
│   ├── AuthLayout.tsx
│   └── DashboardLayout.tsx
│
├── pages/
│   ├── auth/        → /login
│   ├── dashboard/   → /dashboard
│   ├── products/    → /products
│   ├── inventory/   → /inventory
│   ├── sales/       → /sales  (POS)
│   ├── customers/   → /customers
│   ├── suppliers/   → /suppliers
│   ├── reports/     → /reports
│   ├── invoices/    → /invoices  &  /invoices/:id
│   ├── roles/       → /roles
│   └── settings/    → /settings
│
└── routes/          # React Router v6 config
```

---

## 🎨 نظام الألوان المركزي

جميع الألوان في `src/theme/colors.ts`.  
تغيير قيمة واحدة يُحدّث كل المكونات لأن Tailwind يقرأ القيم من `tailwind.config.js` الذي يعكس نفس المنظومة.

| Token | القيمة | الاستخدام |
|-------|--------|-----------|
| `primary` | `#b0004a` | الأزرار الرئيسية، الروابط، التأكيدات |
| `primary-light` | `#ffd9de` | خلفيات فاتحة، hover states |
| `secondary` | `#735c00` | الذهبي — VIP، مميّز |
| `secondary-container` | `#fed65b` | شارات الذهب، قائمة التنقل النشطة |
| `surface-container-lowest` | `#ffffff` | البطاقات |
| `background` | `#f8f9fa` | خلفية الصفحة |

---

## 📦 الصفحات والمسارات

| المسار | الصفحة | الوظيفة |
|--------|--------|---------|
| `/login` | تسجيل الدخول | نموذج مزدوج، RTL |
| `/dashboard` | لوحة القيادة | KPIs، رسوم بيانية، آخر المبيعات |
| `/products` | المنتجات | قائمة + شبكة، بحث، تصفية، إضافة/تعديل |
| `/inventory` | المخزون | تتبع الكميات، تنبيهات، سجل الحركة |
| `/sales` | نقطة البيع | POS كامل، سلة، باركود، فاتورة |
| `/customers` | العملاء | جدول + بطاقة تفاصيل، نقاط الولاء |
| `/suppliers` | الموردون | بطاقات، الديون، الحالة |
| `/reports` | التقارير | رسوم بيانية، اتجاهات، توزيع |
| `/invoices` | الفواتير | جدول كامل مع بحث |
| `/invoices/:id` | تفاصيل الفاتورة | طباعة، مشاركة، إرسال |
| `/roles` | الصلاحيات | إدارة الأدوار، checkbox matrix |
| `/settings` | الإعدادات | حساب، متجر، إشعارات، مظهر |

---

## 🔧 التقنيات

| التقنية | الإصدار | الاستخدام |
|---------|---------|-----------|
| React | 18 | واجهة المستخدم |
| Vite | 5 | bundler سريع |
| TypeScript | 5 | type safety كامل |
| Tailwind CSS | 3 | نظام التصميم |
| Framer Motion | 11 | جميع الحركات والانتقالات |
| Zustand | 4 | إدارة الحالة (auth, ui, cart) |
| React Router | 6 | التنقل بين الصفحات |
| React Hook Form | 7 | النماذج |
| Zod | 3 | التحقق من صحة البيانات |
| Recharts | 2 | الرسوم البيانية |
| Lucide React | 0.344 | الأيقونات |

---

## 🌐 دعم RTL

- `dir="rtl"` على `<html>` و كل layout
- جميع الـ flex containers تستخدم `flex-row-reverse`
- الـ Sidebar مثبت على اليمين
- الـ BottomNavigation يعمل RTL
- الخط الأساسي: Noto Sans Arabic + Be Vietnam Pro
