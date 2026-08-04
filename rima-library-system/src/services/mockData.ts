import type {
  Product, Customer, Supplier, Sale, InventoryLog,
  DashboardKPI, SalesTrend, TopProduct, CategoryStat,
} from '../types'

// ── Products ──────────────────────────────────────────────────
export const mockProducts: Product[] = [
  {
    id: 'p1', name: 'طقم أقلام رسم احترافي', sku: 'PEN-ART-001',
    barcode: '6281234567890', categoryId: 'cat-1', categoryName: 'القرطاسية',
    price: 85, costPrice: 45, stock: 42, minStock: 10, unit: 'طقم',
    isActive: true, createdAt: '2024-01-10', updatedAt: '2024-03-01',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&q=80',
  },
  {
    id: 'p2', name: 'رواية "أحلام ذهبية"', sku: 'BOOK-NVL-002',
    barcode: '6289876543210', categoryId: 'cat-3', categoryName: 'الكتب',
    price: 60, costPrice: 30, stock: 5, minStock: 8, unit: 'نسخة',
    isActive: true, createdAt: '2024-01-15', updatedAt: '2024-03-05',
    image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=200&q=80',
  },
  {
    id: 'p3', name: 'منظم مكتب ملكي', sku: 'DESK-ORG-003',
    barcode: '6281122334450', categoryId: 'cat-2', categoryName: 'الأدوات المكتبية',
    price: 145, costPrice: 75, stock: 0, minStock: 5, unit: 'قطعة',
    isActive: false, createdAt: '2024-02-01', updatedAt: '2024-04-01',
    image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=200&q=80',
  },
  {
    id: 'p4', name: 'ورق كانسون مائي 300 جرام', sku: 'PAP-WC-004',
    barcode: '6281122334451', categoryId: 'cat-1', categoryName: 'القرطاسية',
    price: 35, costPrice: 18, stock: 45, minStock: 15, unit: 'ورقة',
    isActive: true, createdAt: '2024-01-20', updatedAt: '2024-03-10',
  },
  {
    id: 'p5', name: 'مجموعة مكعبات خشبية تعليمية', sku: 'TOY-W-088',
    barcode: '6281122334452', categoryId: 'cat-6', categoryName: 'الألعاب',
    price: 120, costPrice: 60, stock: 12, minStock: 10, unit: 'مجموعة',
    isActive: true, createdAt: '2024-02-05', updatedAt: '2024-03-12',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=200&q=80',
  },
  {
    id: 'p6', name: 'عطر الورد الدمشقي', sku: 'PRF-ROS-006',
    barcode: '6281122334453', categoryId: 'cat-9', categoryName: 'العطور',
    price: 250, costPrice: 120, stock: 8, minStock: 5, unit: 'زجاجة',
    isActive: true, createdAt: '2024-02-10', updatedAt: '2024-03-15',
    image: 'https://images.unsplash.com/photo-1557053910-d9eadeed1c58?w=200&q=80',
  },
  {
    id: 'p7', name: 'كتاب تطوير الذات', sku: 'BOOK-DEV-007',
    barcode: '6281122334454', categoryId: 'cat-3', categoryName: 'الكتب',
    price: 45, costPrice: 22, stock: 30, minStock: 10, unit: 'نسخة',
    isActive: true, createdAt: '2024-01-25', updatedAt: '2024-02-28',
  },
  {
    id: 'p8', name: 'طقم هدية فاخر', sku: 'GIFT-SET-008',
    barcode: '6281122334455', categoryId: 'cat-5', categoryName: 'الهدايا',
    price: 180, costPrice: 90, stock: 7, minStock: 5, unit: 'طقم',
    isActive: true, createdAt: '2024-03-01', updatedAt: '2024-04-05',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=200&q=80',
  },
  {
    id: 'p9', name: 'ألوان خشبية 48 لون', sku: 'COL-WD-009',
    barcode: '6281122334456', categoryId: 'cat-1', categoryName: 'القرطاسية',
    price: 55, costPrice: 28, stock: 3, minStock: 10, unit: 'علبة',
    isActive: true, createdAt: '2024-03-10', updatedAt: '2024-04-08',
  },
  {
    id: 'p10', name: 'كراسة رسم A3', sku: 'SKB-A3-010',
    barcode: '6281122334457', categoryId: 'cat-1', categoryName: 'القرطاسية',
    price: 25, costPrice: 12, stock: 60, minStock: 20, unit: 'كراسة',
    isActive: true, createdAt: '2024-01-05', updatedAt: '2024-03-20',
  },
  {
    id: 'p11', name: 'لعبة تركيب الأشكال', sku: 'TOY-PZ-011',
    barcode: '6281122334458', categoryId: 'cat-6', categoryName: 'الألعاب',
    price: 95, costPrice: 48, stock: 15, minStock: 8, unit: 'قطعة',
    isActive: true, createdAt: '2024-02-20', updatedAt: '2024-04-01',
  },
  {
    id: 'p12', name: 'كريم ترطيب يومي', sku: 'CSMT-CRM-012',
    barcode: '6281122334459', categoryId: 'cat-8', categoryName: 'مستحضرات التجميل',
    price: 75, costPrice: 38, stock: 22, minStock: 10, unit: 'علبة',
    isActive: true, createdAt: '2024-03-05', updatedAt: '2024-04-10',
  },
]

export const mockCategories = [
  { id: 'cat-1', nameAr: 'القرطاسية' },
  { id: 'cat-2', nameAr: 'الأدوات المكتبية' },
  { id: 'cat-3', nameAr: 'الكتب' },
]

// ── Customers ─────────────────────────────────────────────────
export const mockCustomers: Customer[] = [
  {
    id: 'c1', name: 'سارة أحمد', phone: '+963 93 123 4567',
    email: 'sarah@email.com', loyaltyPoints: 2450,
    membershipType: 'platinum', totalPurchases: 12500,
    isActive: true, createdAt: '2021-05-10',
  },
  {
    id: 'c2', name: 'محمد العلي', phone: '+963 99 987 6543',
    email: 'm.ali@email.com', loyaltyPoints: 1120,
    membershipType: 'gold', totalPurchases: 6800,
    isActive: true, createdAt: '2022-01-20',
  },
  {
    id: 'c3', name: 'ليلى خالد', phone: '+963 94 333 2211',
    email: 'laila@email.com', loyaltyPoints: 150,
    membershipType: 'new', totalPurchases: 450,
    isActive: false, createdAt: '2023-09-01',
  },
  {
    id: 'c4', name: 'أحمد درويش', phone: '+963 93 555 6677',
    email: 'a.darwish@email.com', loyaltyPoints: 890,
    membershipType: 'silver', totalPurchases: 3200,
    isActive: true, createdAt: '2022-06-15',
  },
  {
    id: 'c5', name: 'هنا مرعي', phone: '+963 94 111 2233',
    email: 'hana@email.com', loyaltyPoints: 3100,
    membershipType: 'platinum', totalPurchases: 18700,
    isActive: true, createdAt: '2020-11-08',
  },
  {
    id: 'c6', name: 'عمر الحسن', phone: '+963 99 444 8899',
    email: 'omar@email.com', loyaltyPoints: 560,
    membershipType: 'silver', totalPurchases: 2100,
    isActive: true, createdAt: '2022-08-22',
  },
]

// ── Suppliers ─────────────────────────────────────────────────
export const mockSuppliers: Supplier[] = [
  {
    id: 's1', name: 'دار المعرفة للنشر',
    contactPerson: 'أحمد منصور', phone: '+963 11 123 4567',
    email: 'ahmed@almarefa.sy', address: 'دمشق، حي المزة',
    debtAmount: 42000, status: 'active', tags: ['روايات عربية', 'كتب علمية'],
    createdAt: '2019-03-01',
  },
  {
    id: 's2', name: 'مؤسسة القلم للأدوات',
    contactPerson: 'سارة خالد', phone: '+963 94 888 2211',
    email: 'sara@alqalam.sy', address: 'حلب، حي الجميلية',
    debtAmount: 0, status: 'active', tags: ['أقلام فاخرة', 'دفاتر ملاحظات'],
    createdAt: '2018-07-15',
  },
  {
    id: 's3', name: 'عالم القرطاسية',
    contactPerson: 'محمد العبدالله', phone: '+963 96 000 9988',
    email: 'm.abd@stworld.sy', address: 'السويداء',
    debtAmount: 112200, status: 'suspended', tags: ['مستلزمات مكتبية', 'أوراق طباعة'],
    createdAt: '2020-02-10',
  },
  {
    id: 's4', name: 'مكتبة النور للتوزيع',
    contactPerson: 'خالد النور', phone: '+963 93 444 5566',
    email: 'khalid@nour.sy', address: 'درعا',
    debtAmount: 18500, status: 'active', tags: ['كتب أطفال', 'مواد تعليمية'],
    createdAt: '2021-09-20',
  },
]

// ── Recent Sales ──────────────────────────────────────────────
export const mockSales: Sale[] = [
  {
    id: 'sale-1', invoiceNumber: 'INV-99042',
    customerId: 'c1', customerName: 'سارة أحمد',
    employeeId: 'u1', employeeName: 'ريما العلي',
    items: [
      { productId: 'p1', productName: 'طقم أقلام رسم احترافي', sku: 'PEN-ART-001', quantity: 2, unitPrice: 85, discount: 0, taxAmount: 25.5, total: 195.5 },
    ],
    subtotal: 170, discount: 0, tax: 25.5, total: 195.5,
    paymentMethod: 'cash', status: 'completed', createdAt: '2024-06-20T10:30:00',
  },
  {
    id: 'sale-2', invoiceNumber: 'INV-99041',
    customerId: 'c2', customerName: 'محمد العلي',
    employeeId: 'u2', employeeName: 'أحمد محمود',
    items: [
      { productId: 'p7', productName: 'كتاب تطوير الذات', sku: 'BOOK-DEV-007', quantity: 1, unitPrice: 45, discount: 0, taxAmount: 6.75, total: 51.75 },
      { productId: 'p4', productName: 'ورق كانسون', sku: 'PAP-WC-004', quantity: 3, unitPrice: 35, discount: 0, taxAmount: 15.75, total: 120.75 },
    ],
    subtotal: 150, discount: 5, tax: 21.75, total: 166.75,
    paymentMethod: 'card', status: 'completed', createdAt: '2024-06-20T09:15:00',
  },
  {
    id: 'sale-3', invoiceNumber: 'INV-99040',
    customerName: 'عميل نقدي',
    employeeId: 'u2', employeeName: 'أحمد محمود',
    items: [
      { productId: 'p8', productName: 'طقم هدية فاخر', sku: 'GIFT-SET-008', quantity: 1, unitPrice: 180, discount: 20, taxAmount: 24, total: 184 },
    ],
    subtotal: 160, discount: 20, tax: 24, total: 164,
    paymentMethod: 'cash', status: 'completed', createdAt: '2024-06-19T14:45:00',
  },
  {
    id: 'sale-4', invoiceNumber: 'INV-99039',
    customerId: 'c5', customerName: 'هنا مرعي',
    employeeId: 'u1', employeeName: 'ريما العلي',
    items: [
      { productId: 'p6', productName: 'عطر الورد الدمشقي', sku: 'PRF-ROS-006', quantity: 2, unitPrice: 250, discount: 0, taxAmount: 75, total: 575 },
    ],
    subtotal: 500, discount: 0, tax: 75, total: 575,
    paymentMethod: 'card', status: 'completed', createdAt: '2024-06-19T11:20:00',
  },
  {
    id: 'sale-5', invoiceNumber: 'INV-99038',
    customerName: 'عميل نقدي',
    employeeId: 'u2', employeeName: 'أحمد محمود',
    items: [
      { productId: 'p2', productName: 'رواية أحلام ذهبية', sku: 'BOOK-NVL-002', quantity: 1, unitPrice: 60, discount: 0, taxAmount: 9, total: 69 },
    ],
    subtotal: 60, discount: 0, tax: 9, total: 69,
    paymentMethod: 'cash', status: 'pending', createdAt: '2024-06-19T08:00:00',
  },
]

// ── Inventory Logs ────────────────────────────────────────────
export const mockInventoryLogs: InventoryLog[] = [
  {
    id: 'log-1', productId: 'p4', productName: 'ورق كانسون مائي',
    type: 'add', quantity: 200, previousStock: 0, newStock: 200,
    reason: 'توريد جديد', performedBy: 'ريما العلي', createdAt: '2024-06-18T10:00:00',
  },
  {
    id: 'log-2', productId: 'p1', productName: 'طقم أقلام رسم',
    type: 'remove', quantity: 50, previousStock: 92, newStock: 42,
    reason: 'بيع - طلبية #INV-99042', performedBy: 'ريما العلي', createdAt: '2024-06-20T10:30:00',
  },
  {
    id: 'log-3', productId: 'p3', productName: 'منظم مكتب ملكي',
    type: 'adjust', quantity: -10, previousStock: 10, newStock: 0,
    reason: 'جرد — بضاعة تالفة', performedBy: 'أحمد محمود', createdAt: '2024-06-17T08:20:00',
  },
  {
    id: 'log-4', productId: 'p6', productName: 'عطر الورد الدمشقي',
    type: 'add', quantity: 30, previousStock: 0, newStock: 30,
    reason: 'توريد من مورد دار المعرفة', performedBy: 'ريما العلي', createdAt: '2024-06-15T09:00:00',
  },
]

// ── Dashboard KPIs ────────────────────────────────────────────
export const mockKPIs: DashboardKPI = {
  totalProducts: 1842,
  todaySales: 2450,
  todaySalesGrowth: 12.5,
  monthSales: 42800,
  monthSalesGrowth: 8.2,
  profit: 24500,
  profitGrowth: 15.3,
  activeCustomers: 1284,
  suppliers: 42,
  lowStockProducts: 24,
}

// ── Sales Trend (last 7 days) ─────────────────────────────────
export const mockSalesTrend: SalesTrend[] = [
  { date: 'الأحد', sales: 1800, profit: 720 },
  { date: 'الاثنين', sales: 2400, profit: 960 },
  { date: 'الثلاثاء', sales: 1350, profit: 540 },
  { date: 'الأربعاء', sales: 2850, profit: 1140 },
  { date: 'الخميس', sales: 2250, profit: 900 },
  { date: 'الجمعة', sales: 1200, profit: 480 },
  { date: 'السبت', sales: 2550, profit: 1020 },
]

// ── Top Products ──────────────────────────────────────────────
export const mockTopProducts: TopProduct[] = [
  { productId: 'p7', productName: 'مفكرة ريما الفاخرة', quantitySold: 85, revenue: 7225 },
  { productId: 'p1', productName: 'طقم أقلام الخط العربي', quantitySold: 62, revenue: 5270 },
  { productId: 'p2', productName: 'مجموعة الأدب الحديث', quantitySold: 48, revenue: 2880 },
  { productId: 'p8', productName: 'طقم هدية فاخر', quantitySold: 31, revenue: 5580 },
  { productId: 'p6', productName: 'عطر الورد الدمشقي', quantitySold: 18, revenue: 4500 },
]

// ── Category Stats ────────────────────────────────────────────
export const mockCategoryStats: CategoryStat[] = [
  { categoryId: 'cat-3', categoryName: 'الكتب', percentage: 35, revenue: 14980 },
  { categoryId: 'cat-1', categoryName: 'القرطاسية', percentage: 28, revenue: 11984 },
  { categoryId: 'cat-5', categoryName: 'الهدايا', percentage: 15, revenue: 6420 },
  { categoryId: 'cat-9', categoryName: 'العطور', percentage: 12, revenue: 5136 },
  { categoryId: 'cat-6', categoryName: 'الألعاب', percentage: 10, revenue: 4280 },
]
