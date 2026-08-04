import type { Category, Role, StoreInfo } from '@/types';

// ── Business ──────────────────────────────────────────────────
export const TAX_RATE            = 0.15;   // 15%
export const LOW_STOCK_THRESHOLD = 10;
export const PAGE_SIZE           = 20;
export const CURRENCY_SYMBOL     = 'ل.س';
export const CURRENCY_CODE       = 'SYP';

// ── Store Info ────────────────────────────────────────────────
export const STORE_INFO: StoreInfo = {
  name:      'Reema Library',
  nameAr:    'مكتبة ريما',
  address:   'الكفر، السويداء، سوريا',
  phone:     '+963 15 123 456',
  email:     'info@rima-library.sy',
  taxNumber: '300012345600003',
} as const;

// ── Categories ────────────────────────────────────────────────
export const CATEGORIES: Category[] = [
  { id: 'cat-1',  name: 'Stationery',           nameAr: 'القرطاسية',           icon: 'create-outline',         color: '#8B5CF6', productCount: 320, isActive: true },
  { id: 'cat-2',  name: 'Office Supplies',       nameAr: 'الأدوات المكتبية',    icon: 'briefcase-outline',      color: '#3B82F6', productCount: 185, isActive: true },
  { id: 'cat-3',  name: 'Books',                 nameAr: 'الكتب',               icon: 'book-outline',           color: '#10B981', productCount: 412, isActive: true },
  { id: 'cat-4',  name: 'Educational Materials', nameAr: 'المواد التعليمية',    icon: 'school-outline',         color: '#F59E0B', productCount: 95,  isActive: true },
  { id: 'cat-5',  name: 'Gifts',                 nameAr: 'الهدايا',             icon: 'gift-outline',           color: '#EC4899', productCount: 78,  isActive: true },
  { id: 'cat-6',  name: 'Toys',                  nameAr: 'الألعاب',             icon: 'game-controller-outline',color: '#F97316', productCount: 64,  isActive: true },
  { id: 'cat-7',  name: 'Decorations',           nameAr: 'الزينة',              icon: 'sparkles-outline',       color: '#14B8A6', productCount: 52,  isActive: true },
  { id: 'cat-8',  name: 'Cosmetics',             nameAr: 'مستحضرات التجميل',   icon: 'color-palette-outline',  color: '#A855F7', productCount: 89,  isActive: true },
  { id: 'cat-9',  name: 'Perfumes',              nameAr: 'العطور',              icon: 'flower-outline',         color: '#EF4444', productCount: 43,  isActive: true },
  { id: 'cat-10', name: 'Printing Services',     nameAr: 'خدمات الطباعة',       icon: 'print-outline',          color: '#6B7280', productCount: 12,  isActive: true },
];

// ── Roles ─────────────────────────────────────────────────────
export const DEFAULT_ROLES: Role[] = [
  {
    id: 'role-admin', name: 'Admin', nameAr: 'مدير النظام',
    description: 'الوصول الكامل لجميع وظائف النظام',
    userCount: 2, isSystem: true,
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
    id: 'role-cashier', name: 'Cashier', nameAr: 'كاشير',
    description: 'المبيعات وخدمة العملاء فقط',
    userCount: 5, isSystem: true,
    permissions: [
      { module: 'dashboard', actions: ['view'] },
      { module: 'products',  actions: ['view'] },
      { module: 'sales',     actions: ['view', 'create'] },
      { module: 'customers', actions: ['view', 'create'] },
    ],
  },
  {
    id: 'role-inventory', name: 'Inventory Manager', nameAr: 'مسؤول المخزن',
    description: 'إدارة الأصناف والمخزون والموردين',
    userCount: 3, isSystem: true,
    permissions: [
      { module: 'dashboard', actions: ['view'] },
      { module: 'products',  actions: ['view', 'create', 'edit'] },
      { module: 'inventory', actions: ['view', 'create', 'edit', 'export'] },
      { module: 'suppliers', actions: ['view', 'create', 'edit'] },
    ],
  },
];

// ── Payment Methods ───────────────────────────────────────────
export const PAYMENT_METHODS = [
  { value: 'cash',     labelAr: 'نقداً',   icon: 'cash-outline' },
  { value: 'card',     labelAr: 'بطاقة',   icon: 'card-outline' },
  { value: 'transfer', labelAr: 'تحويل',   icon: 'swap-horizontal-outline' },
] as const;

// ── Membership ────────────────────────────────────────────────
export const MEMBERSHIP_CONFIG = {
  new:      { label: 'عضو جديد',    color: '#6B7280', bgColor: '#F3F4F6', minPoints: 0 },
  silver:   { label: 'عضو فضي',    color: '#6B7280', bgColor: '#F3F4F6', minPoints: 500 },
  gold:     { label: 'عضو ذهبي',   color: '#C9A020', bgColor: '#FDF3D0', minPoints: 1000 },
  platinum: { label: 'عضو بلاتيني',color: '#C7005A', bgColor: '#F8D5E5', minPoints: 2500 },
} as const;

// ── Navigation Routes ─────────────────────────────────────────
export const ROUTES = {
  // Auth
  LOGIN:    '/login',
  // Tabs
  DASHBOARD:  '/(tabs)/',
  PRODUCTS:   '/(tabs)/products',
  SALES:      '/(tabs)/sales',
  CUSTOMERS:  '/(tabs)/customers',
  MORE:       '/(tabs)/more',
  // Modals / Stacks
  PRODUCT_DETAIL:   '/products/[id]',
  PRODUCT_FORM:     '/products/form',
  INVENTORY:        '/inventory',
  SUPPLIERS:        '/suppliers',
  SUPPLIER_DETAIL:  '/suppliers/[id]',
  CUSTOMER_DETAIL:  '/customers/[id]',
  INVOICE_DETAIL:   '/invoices/[id]',
  REPORTS:          '/reports',
  ROLES:            '/roles',
  SETTINGS:         '/settings',
  PROFILE:          '/profile',
} as const;
