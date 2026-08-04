/** Format a number as Syrian Pounds (SYP) */
export function formatCurrency(amount: number, currency = 'ل.س'): string {
  return `${amount.toLocaleString('ar-SY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${currency}`
}

/** Format a date string to Arabic locale */
export function formatDate(dateStr: string, opts?: Intl.DateTimeFormatOptions): string {
  return new Date(dateStr).toLocaleDateString('ar-SY', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...opts,
  })
}

/** Format relative time (e.g. "منذ 5 دقائق") */
export function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'الآن'
  if (minutes < 60) return `منذ ${minutes} دقيقة`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `منذ ${hours} ساعة`
  const days = Math.floor(hours / 24)
  return `منذ ${days} يوم`
}

/** Pad invoice number */
export function formatInvoiceNumber(n: number): string {
  return `INV-${String(n).padStart(5, '0')}`
}

/** Truncate long text */
export function truncate(text: string, max = 40): string {
  return text.length > max ? text.slice(0, max) + '...' : text
}

/** Get stock status label in Arabic */
export function getStockStatusLabel(stock: number, minStock: number): string {
  if (stock === 0) return 'غير متوفر'
  if (stock <= minStock) return 'مخزون منخفض'
  return 'متوفر'
}
