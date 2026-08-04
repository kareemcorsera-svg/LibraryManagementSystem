import { useParams, Link } from 'react-router-dom'
import { Printer, Share2, Mail, ArrowRight, Receipt } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, Badge, Card } from '@/components/ui'
import { formatCurrency, formatDate } from '@/utils'
import { mockSales } from '@/services/mockData'
import { STORE_INFO, TAX_RATE } from '@/constants'

export function InvoiceDetailPage() {
  const { id } = useParams()
  const sale = mockSales.find((s) => s.id === id) ?? mockSales[0]

  return (
    <AnimatedPage>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 mb-5 no-print flex-row-reverse text-sm">
        <span className="text-primary font-bold">#{sale.invoiceNumber}</span>
        <ArrowRight size={14} className="text-outline" />
        <Link to="/invoices" className="text-outline hover:text-primary transition-colors">الفواتير</Link>
      </nav>

      <div className="max-w-3xl mx-auto">
        <Card padding="none" className="overflow-hidden">

          {/* Invoice header */}
          <div className="bg-primary-light/30 border-b border-outline-variant px-6 py-5 flex flex-col sm:flex-row-reverse justify-between gap-4">
            <div className="text-right">
              <div className="flex items-center gap-2 flex-row-reverse mb-1">
                <Receipt size={20} className="text-primary" />
                <h2 className="text-xl font-black text-primary">فاتورة مبيعات</h2>
              </div>
              <p className="text-sm text-surface-on-variant">
                رقم الفاتورة: <span className="font-bold text-surface-on">#{sale.invoiceNumber}</span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <Badge
                variant={sale.status === 'completed' ? 'success' : sale.status === 'refunded' ? 'error' : 'warning'}
                className="mb-2"
              >
                {sale.status === 'completed' ? 'مدفوعة' : sale.status === 'refunded' ? 'مُرجعة' : 'معلقة'}
              </Badge>
              <p className="text-xs text-surface-on-variant">التاريخ: <span className="font-semibold">{formatDate(sale.createdAt)}</span></p>
              <p className="text-xs text-surface-on-variant">الموظف: <span className="font-semibold">{sale.employeeName}</span></p>
            </div>
          </div>

          {/* Parties */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 px-6 py-5 border-b border-outline-variant">
            <div className="text-right">
              <h4 className="text-sm font-bold text-secondary mb-2">{STORE_INFO.nameAr}</h4>
              <div className="space-y-1 text-xs text-surface-on-variant">
                <p>📍 {STORE_INFO.address}</p>
                <p>📞 {STORE_INFO.phone}</p>
                <p>✉️ {STORE_INFO.email}</p>
                <p>🔢 الرقم الضريبي: {STORE_INFO.taxNumber}</p>
              </div>
            </div>
            <div className="text-right sm:text-left">
              <h4 className="text-sm font-bold text-secondary mb-2">العميل</h4>
              <div className="space-y-1 text-xs text-surface-on-variant">
                <p className="font-semibold text-surface-on">{sale.customerName ?? 'عميل نقدي'}</p>
                <p>طريقة الدفع: {sale.paymentMethod === 'cash' ? 'نقداً' : sale.paymentMethod === 'card' ? 'بطاقة' : 'تحويل'}</p>
              </div>
            </div>
          </div>

          {/* Items table */}
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-surface-container-high">
                <tr>
                  {['المنتج','الكمية','سعر الوحدة',`الضريبة (${(TAX_RATE*100).toFixed(0)}%)`,'الإجمالي'].map((h) => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-outline whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {sale.items.map((item) => (
                  <tr key={item.productId} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-surface-on">{item.productName}</p>
                      <p className="text-xs text-outline font-mono">{item.sku}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-surface-on">{item.quantity}</td>
                    <td className="px-5 py-4 text-sm text-surface-on">{formatCurrency(item.unitPrice)}</td>
                    <td className="px-5 py-4 text-sm text-surface-on-variant">{formatCurrency(item.taxAmount)}</td>
                    <td className="px-5 py-4 text-sm font-bold text-primary">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="bg-surface-container-low px-6 py-5 flex justify-end border-t border-outline-variant">
            <div className="w-full max-w-xs space-y-2 text-right">
              <div className="flex justify-between text-sm text-surface-on-variant flex-row-reverse">
                <span>{formatCurrency(sale.subtotal)}</span><span>المجموع الفرعي</span>
              </div>
              <div className="flex justify-between text-sm text-surface-on-variant flex-row-reverse">
                <span>{formatCurrency(sale.tax)}</span><span>ضريبة القيمة المضافة</span>
              </div>
              {sale.discount > 0 && (
                <div className="flex justify-between text-sm text-error flex-row-reverse">
                  <span>-{formatCurrency(sale.discount)}</span><span>الخصم</span>
                </div>
              )}
              <div className="h-px bg-outline-variant" />
              <div className="flex justify-between items-baseline flex-row-reverse">
                <span className="text-2xl font-black text-primary">{formatCurrency(sale.total)}</span>
                <span className="font-bold text-surface-on">الإجمالي الكلي</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 text-center border-t border-outline-variant bg-surface-container-lowest">
            <p className="text-sm text-outline">شكراً لتسوّقكم من مكتبة ريما — نسعد دائماً بخدمتكم</p>
            <p className="text-xs text-outline mt-1">سياسة الاسترجاع: خلال 7 أيام من تاريخ الشراء بشرط سلامة المنتج</p>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6 no-print">
          <Button variant="primary" icon={<Printer size={16} />} onClick={() => window.print()}>طباعة الفاتورة</Button>
          <Button variant="gold"    icon={<Share2 size={16} />}>مشاركة</Button>
          <Button variant="outline" icon={<Mail size={16} />}>إرسال بالبريد</Button>
        </div>
      </div>
    </AnimatedPage>
  )
}
