import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Download, Filter } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { SearchInput, Card, PageHeader, Badge, Pagination } from '@/components/ui'
import { staggerContainer, listItem } from '@/theme'
import { formatCurrency, formatDate } from '@/utils'
import { useDebounce, usePagination, useApi } from '@/hooks'
import { mockSales } from '@/services/mockData'
import { salesService } from '@/services/salesService'

export function InvoicesPage() {
  const [search, setSearch] = useState('')
  const debounced = useDebounce(search, 300)

  const { data: apiData } = useApi(
    () => salesService.getSales({ pageSize: 100 }),
    { items: mockSales, total: mockSales.length, totalPages: 1 }
  )
  const allSales = apiData?.items ?? mockSales

  const filtered = useMemo(() =>
    allSales.filter((s) =>
      !debounced ||
      s.invoiceNumber.toLowerCase().includes(debounced.toLowerCase()) ||
      (s.customerName ?? '').includes(debounced)
    ), [debounced, allSales])

  const { page, setPage, totalPages, paged, total, pageSize } = usePagination(filtered)

  return (
    <AnimatedPage>
      <PageHeader
        title="الفواتير"
        subtitle={`${total} فاتورة مسجّلة`}
        actions={
          <button className="p-2.5 rounded-xl border border-outline-variant hover:bg-surface-container-high text-outline transition-colors" aria-label="تصدير">
            <Download size={16} />
          </button>
        }
      />

      <Card>
        <div className="flex items-center gap-3 mb-5 flex-row-reverse">
          <SearchInput
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="بحث بالرقم أو العميل..."
            className="flex-1 max-w-sm"
          />
          <button className="p-2.5 rounded-xl border border-outline-variant hover:bg-surface-container-high text-outline transition-colors" aria-label="تصفية">
            <Filter size={15} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-surface-container-low">
              <tr>
                {['رقم الفاتورة','العميل','الموظف','التاريخ','المبلغ','طريقة الدفع','الحالة',''].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-xs font-semibold text-outline whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <motion.tbody
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="divide-y divide-outline-variant/40"
            >
              {paged.map((sale) => (
                <motion.tr key={sale.id} variants={listItem} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-3">
                    <span className="text-primary font-bold text-sm">#{sale.invoiceNumber}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-surface-on">{sale.customerName ?? 'عميل نقدي'}</td>
                  <td className="px-4 py-3 text-sm text-surface-on-variant">{sale.employeeName}</td>
                  <td className="px-4 py-3 text-xs text-outline whitespace-nowrap">
                    {formatDate(sale.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-surface-on">{formatCurrency(sale.total)}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-surface-on-variant">
                    {sale.paymentMethod === 'cash' ? 'نقداً' : sale.paymentMethod === 'card' ? 'بطاقة' : 'تحويل'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={sale.status === 'completed' ? 'success' : sale.status === 'refunded' ? 'error' : 'warning'}>
                      {sale.status === 'completed' ? 'مكتملة' : sale.status === 'refunded' ? 'مُرجعة' : 'معلقة'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-left">
                    <Link
                      to={`/invoices/${sale.id}`}
                      className="p-1.5 rounded-lg hover:bg-surface-container-high text-outline transition-colors inline-flex"
                      aria-label="عرض الفاتورة"
                    >
                      <Eye size={15} />
                    </Link>
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
      </Card>
    </AnimatedPage>
  )
}
