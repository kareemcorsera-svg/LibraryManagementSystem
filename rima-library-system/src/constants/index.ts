import type { Category, Role } from '../types'

// ── Product Categories ─────────────────────────────────────────
export const CATEGORIES: Category[] = [
  { id: 'cat-1',  name: 'Stationery',           nameAr: 'القرطاسية',            icon: 'PenLine',       productCount: 320 },
  { id: 'cat-2',  name: 'Office Supplies',       nameAr: 'الأدوات المكتبية',     icon: 'Briefcase',     productCount: 185 },
  { id: 'cat-3',  name: 'Books',                 nameAr: 'الكتب',                icon: 'BookOpen',      productCount: 412 },
  { id: 'cat-4',  name: 'Educational Materials', nameAr: 'المواد التعليمية',     icon: 'GraduationCap', productCount: 95  },
  { id: 'cat-5',  name: 'Gifts',                 nameAr: 'الهدايا',              icon: 'Gift',          productCount: 78  },
  { id: 'cat-6',  name: 'Toys',                  nameAr: 'الألعاب',              icon: 'Gamepad2',      productCount: 64  },
  { id: 'cat-7',  name: 'Decorations',           nameAr: 'الزينة',               icon: 'Star',          productCount: 52  },
  { id: 'cat-8',  name: 'Cosmetics',             nameAr: 'مستحضرات التجميل',    icon: 'Sparkles',      productCount: 89  },
  { id: 'cat-9',  name: 'Perfumes',              nameAr: 'العطور',               icon: 'Wind',          productCount: 43  },
  { id: 'cat-10', name: 'Printing Services',     nameAr: 'خدمات الطباعة',        icon: 'Printer',       productCount: 12  },
]

// ── Default Roles ──────────────────────────────────────────────
export const DEFAULT_ROLES: Role[] = [
  {
    id: 'role-admin',
    name: 'Admin',
    nameAr: 'مدير النظام',
    description: 'الوصول الكامل لجميع وظائف النظام',
    userCount: 2,
    isSystem: true,
    permissions: [
      { module: 'dashboard', actions: ['view', 'export'] },
      { module: 'products',  actions: ['view', 'create', 'edit', 'delete', 'export'] },
      { module: 'inventory', actions: ['view', 'create', 'edit', 'delete', 'export'] },
      { module: 'sales',     actions: ['view', 'create', 'edit', 'delete', 'export'] },
      { module: 'customers', actions: ['view', 'create', 'edit', 'delete', 'export'] },
      { module: 'suppliers', actions: ['view', 'create', 'edit', 'delete', 'export'] },
      { module: 'reports',   actions: ['view', 'export'] },
      { module: 'settings',  actions: ['view', 'edit'] },
      { module: 'roles',     actions: ['view', 'create', 'edit', 'delete'] },
    ],
  },
  {
    id: 'role-cashier',
    name: 'Cashier',
    nameAr: 'كاشير',
    description: 'المبيعات وخدمة العملاء فقط',
    userCount: 5,
    isSystem: true,
    permissions: [
      { module: 'dashboard', actions: ['view'] },
      { module: 'products',  actions: ['view'] },
      { module: 'sales',     actions: ['view', 'create'] },
      { module: 'customers', actions: ['view', 'create'] },
    ],
  },
  {
    id: 'role-inventory',
    name: 'Inventory Manager',
    nameAr: 'مسؤول المخزن',
    description: 'إدارة الأصناف والمخزون والموردين',
    userCount: 3,
    isSystem: true,
    permissions: [
      { module: 'dashboard', actions: ['view'] },
      { module: 'products',  actions: ['view', 'create', 'edit'] },
      { module: 'inventory', actions: ['view', 'create', 'edit', 'export'] },
      { module: 'suppliers', actions: ['view', 'create', 'edit'] },
    ],
  },
]

// ── Payment Methods ────────────────────────────────────────────
export const PAYMENT_METHODS = [
  { value: 'cash',     labelAr: 'نقداً'  },
  { value: 'card',     labelAr: 'بطاقة'  },
  { value: 'transfer', labelAr: 'تحويل'  },
] as const

// ── Membership Labels ──────────────────────────────────────────
export const MEMBERSHIP_LABELS: Record<string, string> = {
  new:      'عضو جديد',
  silver:   'عضو فضي',
  gold:     'عضو ذهبي',
  platinum: 'عضو بلاتيني',
}

// ── Store Info ─────────────────────────────────────────────────
export const STORE_INFO = {
  nameAr:      'مكتبة ريما',
  address:     'الكفر، السويداء، سوريا',
  phone:       '+963 15 123 456',
  email:       'info@rima-library.sy',
  taxNumber:   '300012345600003',
  established: '2018',
} as const

// ── Business Constants ─────────────────────────────────────────
export const TAX_RATE          = 0.15
export const LOW_STOCK_THRESHOLD = 10
export const PAGE_SIZE         = 10
