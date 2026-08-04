import { CURRENCY_SYMBOL, MEMBERSHIP_CONFIG } from '@/constants';
import type { StockStatus, MembershipType } from '@/types';

// ── Currency ─────────────────────────────────────────────────
export function formatCurrency(amount: number): string {
  return `${amount.toLocaleString('ar-SY')} ${CURRENCY_SYMBOL}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('ar-SY');
}

// ── Date & Time ───────────────────────────────────────────────
// Normalize: ensure UTC dates have 'Z' suffix so JS parses them correctly
function toDate(dateStr: string): Date {
  // If no timezone info, treat as UTC (add Z)
  if (dateStr && !dateStr.endsWith('Z') && !dateStr.includes('+') && !dateStr.includes('-', 10)) {
    return new Date(dateStr + 'Z');
  }
  return new Date(dateStr);
}

export function formatDate(dateStr: string): string {
  return toDate(dateStr).toLocaleDateString('ar-SY', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export function formatTime(dateStr: string): string {
  return toDate(dateStr).toLocaleTimeString('ar-SY', {
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatDateTime(dateStr: string): string {
  return `${formatDate(dateStr)} ${formatTime(dateStr)}`;
}

export function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - toDate(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'الآن';
  if (mins < 60) return `منذ ${mins} دقيقة`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `منذ ${hrs} ساعة`;
  const days = Math.floor(hrs / 24);
  if (days < 7)  return `منذ ${days} يوم`;
  return formatDate(dateStr);
}

// ── Stock ────────────────────────────────────────────────────
export function getStockStatus(stock: number, minStock: number): StockStatus {
  if (stock === 0)        return 'out_of_stock';
  if (stock <= minStock)  return 'low_stock';
  return 'in_stock';
}

// Static config used where theme context isn't available
// Components that render in dark mode should use getStockStatusConfig(colors) instead
export const STOCK_STATUS_CONFIG: Record<StockStatus, { label: string; color: string; bgColor: string }> = {
  in_stock:     { label: 'متوفر',         color: '#10B981', bgColor: '#D1FAE5' },
  low_stock:    { label: 'مخزون منخفض',  color: '#F59E0B', bgColor: '#FEF3C7' },
  out_of_stock: { label: 'نفد المخزون',  color: '#EF4444', bgColor: '#FEE2E2' },
};

// Theme-aware version — use this in components that use useAppTheme()
export function getStockStatusConfig(colors: {
  success: string; successLight: string;
  warning: string; warningLight: string;
  error:   string; errorLight:   string;
}): Record<StockStatus, { label: string; color: string; bgColor: string }> {
  return {
    in_stock:     { label: 'متوفر',         color: colors.success, bgColor: colors.successLight },
    low_stock:    { label: 'مخزون منخفض',  color: colors.warning, bgColor: colors.warningLight },
    out_of_stock: { label: 'نفد المخزون',  color: colors.error,   bgColor: colors.errorLight   },
  };
}

// ── Membership ────────────────────────────────────────────────
export function getMembershipConfig(type: MembershipType) {
  return MEMBERSHIP_CONFIG[type];
}

// ── String helpers ────────────────────────────────────────────
export function truncate(str: string, maxLength: number): string {
  return str.length <= maxLength ? str : `${str.slice(0, maxLength)}...`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
}

// ── Validation ────────────────────────────────────────────────
export function isValidPhone(phone: string): boolean {
  return /^(\+963|0)?[0-9]{9}$/.test(phone.replace(/\s/g, ''));
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ── Array ─────────────────────────────────────────────────────
export function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce((acc, item) => {
    const group = String(item[key]);
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {} as Record<string, T[]>);
}

// ── ID Generator ─────────────────────────────────────────────
export function generateId(prefix = ''): string {
  return `${prefix}${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
