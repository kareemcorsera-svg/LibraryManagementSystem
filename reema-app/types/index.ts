/**
 * مكتبة ريما — Core Domain Types
 */

// ── Auth ─────────────────────────────────────────────────────
export type UserRole = 'admin' | 'cashier' | 'inventory_manager';

export interface User {
  id:        string;
  name:      string;
  email:     string;
  phone?:    string;
  role:      UserRole;
  avatar?:   string;
  isActive:  boolean;
  createdAt: string;
}

export interface LoginCredentials {
  email:    string;
  password: string;
}

export interface AuthTokens {
  accessToken:  string;
  refreshToken: string;
}

export interface AuthState {
  user:            User | null;
  tokens:          AuthTokens | null;
  isAuthenticated: boolean;
}

// ── Category ─────────────────────────────────────────────────
export interface Category {
  id:           string;
  name:         string;
  nameAr:       string;
  icon:         string;
  color?:       string;
  productCount: number;
  isActive:     boolean;
}

// ── Product ──────────────────────────────────────────────────
export interface Product {
  id:           string;
  name:         string;
  sku:          string;
  barcode?:     string;
  categoryId:   string;
  categoryName: string;
  price:        number;
  costPrice:    number;
  stock:        number;
  minStock:     number;
  unit:         string;
  description?: string;
  image?:       string;
  images?:      ProductImage[];
  isActive:     boolean;
  createdAt:    string;
  updatedAt:    string;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type ProductImageType = 'main' | 'gallery' | 'variant';

export interface ProductImage {
  imageId:      string;
  productId:    string;
  imageUrl:     string;
  imageType:    ProductImageType;
  displayOrder: number;
  altText?:     string;
  caption?:     string;
  variantName?: string;
  isActive:     boolean;
  createdAt:    string;
  updatedAt:    string;
}

// ── Customer ─────────────────────────────────────────────────
export type MembershipType = 'new' | 'silver' | 'gold' | 'platinum';

export interface Customer {
  id:             string;
  name:           string;
  phone?:         string;
  email?:         string;
  address?:       string;
  loyaltyPoints:  number;
  membershipType: MembershipType;
  totalPurchases: number;
  isActive:       boolean;
  createdAt:      string;
}

// ── Supplier ─────────────────────────────────────────────────
export type SupplierStatus = 'active' | 'inactive' | 'suspended';

export interface Supplier {
  id:             string;
  name:           string;
  contactPerson?: string;
  phone?:         string;
  email?:         string;
  address?:       string;
  debtAmount:     number;
  status:         SupplierStatus;
  tags:           string[];
  createdAt:      string;
}

// ── Cart & Sales ─────────────────────────────────────────────
export interface CartItem {
  product:   Product;
  quantity:  number;
  unitPrice: number;
  discount:  number;
}

export type PaymentMethod = 'cash' | 'card' | 'transfer';
export type SaleStatus    = 'completed' | 'refunded' | 'pending';

export interface SaleItem {
  productId:   string;
  productName: string;
  sku:         string;
  quantity:    number;
  unitPrice:   number;
  discount:    number;
  taxAmount:   number;
  total:       number;
}

export interface Sale {
  id:            string;
  invoiceNumber: string;
  customerId?:   string;
  customerName?: string;
  employeeId:    string;
  employeeName:  string;
  items:         SaleItem[];
  subtotal:      number;
  discount:      number;
  tax:           number;
  total:         number;
  paymentMethod: PaymentMethod;
  status:        SaleStatus;
  notes?:        string;
  createdAt:     string;
}

// ── Invoice ──────────────────────────────────────────────────
export interface StoreInfo {
  name:      string;
  nameAr:    string;
  address:   string;
  phone:     string;
  email:     string;
  taxNumber: string;
  logo?:     string;
}

export interface Invoice extends Sale {
  storeInfo: StoreInfo;
  dueDate?:  string;
}

// ── Inventory ────────────────────────────────────────────────
export type InventoryLogType = 'add' | 'remove' | 'adjust' | 'transfer';

export interface InventoryLog {
  id:            string;
  productId:     string;
  productName:   string;
  type:          InventoryLogType;
  quantity:      number;
  previousStock: number;
  newStock:      number;
  reason?:       string;
  performedBy:   string;
  createdAt:     string;
}

// ── Reports / Dashboard ──────────────────────────────────────
export interface DashboardKPI {
  totalProducts:    number;
  todaySales:       number;
  todaySalesGrowth: number;
  monthSales:       number;
  monthSalesGrowth: number;
  profit:           number;
  profitGrowth:     number;
  activeCustomers:  number;
  suppliers:        number;
  lowStockProducts: number;
}

export interface SalesTrend {
  date:   string;
  sales:  number;
  profit: number;
}

export interface TopProduct {
  productId:    string;
  productName:  string;
  quantitySold: number;
  revenue:      number;
  image?:       string;
}

export interface CategoryStat {
  categoryId:   string;
  categoryName: string;
  percentage:   number;
  revenue:      number;
}

// ── Roles & Permissions ──────────────────────────────────────
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'export';
export type PermissionModule =
  | 'dashboard' | 'products' | 'inventory' | 'sales'
  | 'customers' | 'suppliers' | 'reports' | 'settings' | 'roles';

export interface Permission {
  module:  PermissionModule;
  actions: PermissionAction[];
}

export interface Role {
  id:          string;
  name:        string;
  nameAr:      string;
  description: string;
  permissions: Permission[];
  userCount:   number;
  isSystem:    boolean;
}

// ── API Helpers ──────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data:       T[];
  total:      number;
  page:       number;
  pageSize:   number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data:     T;
  message?: string;
  success:  boolean;
}

export interface SelectOption {
  value: string;
  label: string;
}

// ── UI ───────────────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id:       string;
  type:     ToastType;
  message:  string;
  duration?: number;
}
