// ═══════════════════════════════════════════════════════════════
//  Core Domain Types — مكتبة ريما
// ═══════════════════════════════════════════════════════════════

// ── Auth ──────────────────────────────────────────────────────
export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  createdAt: string
}

export type UserRole = 'admin' | 'cashier' | 'inventory_manager'

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterCredentials {
  fullName:     string
  username:     string
  email:        string
  phoneNumber?: string
  password:     string
  roleId?:      number
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

// ── Product / Category ────────────────────────────────────────
export interface Category {
  id: string
  name: string
  nameAr: string
  icon: string
  productCount: number
}

export interface Product {
  id: string
  name: string
  sku: string
  barcode?: string
  categoryId: string
  categoryName: string
  price: number
  costPrice: number
  stock: number
  minStock: number
  unit: string
  description?: string
  image?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

// ── Customer ──────────────────────────────────────────────────
export interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  address?: string
  loyaltyPoints: number
  membershipType: 'new' | 'silver' | 'gold' | 'platinum'
  totalPurchases: number
  isActive: boolean
  createdAt: string
}

// ── Supplier ──────────────────────────────────────────────────
export interface Supplier {
  id: string
  name: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  debtAmount: number
  status: 'active' | 'inactive' | 'suspended'
  tags: string[]
  createdAt: string
}

// ── Sales / POS ───────────────────────────────────────────────
export interface CartItem {
  product: Product
  quantity: number
  unitPrice: number
  discount: number
}

export interface Sale {
  id: string
  invoiceNumber: string
  customerId?: string
  customerName?: string
  employeeId: string
  employeeName: string
  items: SaleItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  paymentMethod: 'cash' | 'card' | 'transfer'
  status: 'completed' | 'refunded' | 'pending'
  createdAt: string
}

export interface SaleItem {
  productId: string
  productName: string
  sku: string
  quantity: number
  unitPrice: number
  discount: number
  taxAmount: number
  total: number
}

// ── Invoice ───────────────────────────────────────────────────
export interface Invoice extends Sale {
  storeInfo: StoreInfo
  notes?: string
  dueDate?: string
}

export interface StoreInfo {
  name: string
  address: string
  phone: string
  email: string
  taxNumber: string
  logo?: string
}

// ── Inventory ─────────────────────────────────────────────────
export interface InventoryLog {
  id: string
  productId: string
  productName: string
  type: 'add' | 'remove' | 'adjust' | 'transfer'
  quantity: number
  previousStock: number
  newStock: number
  reason?: string
  performedBy: string
  createdAt: string
}

// ── Reports ───────────────────────────────────────────────────
export interface DashboardKPI {
  totalProducts: number
  todaySales: number
  todaySalesGrowth: number
  monthSales: number
  monthSalesGrowth: number
  profit: number
  profitGrowth: number
  activeCustomers: number
  suppliers: number
  lowStockProducts: number
}

export interface SalesTrend {
  date: string
  sales: number
  profit: number
}

export interface TopProduct {
  productId: string
  productName: string
  quantitySold: number
  revenue: number
  image?: string
}

export interface CategoryStat {
  categoryId: string
  categoryName: string
  percentage: number
  revenue: number
}

// ── Roles & Permissions ───────────────────────────────────────
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'export'
export type PermissionModule =
  | 'dashboard'
  | 'products'
  | 'inventory'
  | 'sales'
  | 'customers'
  | 'suppliers'
  | 'reports'
  | 'settings'
  | 'roles'

export interface Permission {
  module: PermissionModule
  actions: PermissionAction[]
}

export interface Role {
  id: string
  name: string
  nameAr: string
  description: string
  permissions: Permission[]
  userCount: number
  isSystem: boolean
}

// ── Utility types ─────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface SelectOption {
  value: string
  label: string
}
