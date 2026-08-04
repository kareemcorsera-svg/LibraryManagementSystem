import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Download, Filter, TrendingUp, TrendingDown, Edit3 } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, SearchInput, Card, PageHeader, Badge, StockBadge, EmptyState, Pagination } from '@/components/ui'
import { staggerContainer, listItem } from '@/theme'
import { formatCurrency, formatRelativeTime } from '@/utils'
import { useDebounce, usePagination } from '@/hooks'
import { mockProducts, mockInventoryLogs } from '@/services/mockData'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const LOW_STOCK   = mockProducts.filter((p) => p.stock > 0 && p.stock <= p.minStock)
const OUT_STOCK   = mockProducts.filter((p) => p.stock === 0)
const PIE_COLORS  = ['#b0004a', '#fed65b', '#585858', '#e3bdc3']

const categoryDistribution = [
  { name: 'القرطاسية', value: 45 },
  { name: 'الكتب',     value: 30 },
  { name: 'الهدايا',  value: 15 },
  { name: 'أخرى',     value: 10 },
]

export function InventoryPage() {
  const [search, setSearch] = useState('')
  const debounced = useDebounce(search, 300)

  const filtered = useMemo(() =>
    mockProducts.filter((p) =>
      !debounced ||
      p.name.toLowerCase().includes(debounced.toLowerCase()) ||
      p.sku.toLowerCase().includes(debounced.toLowerCase())
    ), [debounced])

  const { page, setPage, totalPages, paged, total, pageSize } = usePagination(filtered)

  return (
    <AnimatedPage>
      <PageHeader
        title="إدارة المخزون"
        subtitle={`${total} منتج — ${LOW_STOCK.length} منخفض — ${OUT_STOCK.length} نفذ`}
        actions={
          <>
            <button className="p-2.5 rounded-xl border border-outline-variant hover:bg-surface-container-high transition-colors text-outline" aria-label="تصدير">
              <Download size={16} />
            </button>
            <Button variant="primary" size="sm" icon={<Plus size={15} />}>تسجيل وارد</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left column: alerts + stats + donut ── */}
        <div className="space-y-4">

          {/* Low-stock alert card */}
          {(LOW_STOCK.length > 0 || OUT_STOCK.length > 0) && (
            <Card className="border-r-4 border-r-error bg-error-container/10">
              <div className="flex items-center justify-between flex-row-reverse mb-3">
                <h4 className="font-bold text-error-on-container text-sm">تنبيهات المخزون</h4>
                <Badge variant="error">{LOW_STOCK.length + OUT_STOCK.length} منتج</Badge>
              </div>
              <div className="space-y-2">
                {[...OUT_STOCK, ...LOW_STOCK].slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between flex-row-reverse bg-white/60 rounded-xl px-3 py-2">
                    <span className="text-xs font-medium text-surface-on truncate max-w-[160px]">{p.name}</span>
                    <Badge variant={p.stock === 0 ? 'error' : 'warning'}>
                      {p.stock === 0 ? 'نفذ' : `${p.stock} فقط`}
                    </Badge>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" fullWidth className="mt-3">إعادة طلب الكل</Button>
            </Card>
          )}

          {/* Summary stats */}
          <Card>
            <h4 className="font-bold text-surface-on text-sm mb-3 text-right">نظرة عامة</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'إجمالي المنتجات', value: mockProducts.length,                                      color: 'text-primary' },
                { label: 'متوفر',           value: mockProducts.filter(p => p.stock > p.minStock).length,   color: 'text-green-600' },
                { label: 'منخفض',           value: LOW_STOCK.length,                                        color: 'text-secondary' },
                { label: 'نفذ',             value: OUT_STOCK.length,                                        color: 'text-error' },
              ].map((s) => (
                <div key={s.label} className="bg-surface-container-low rounded-xl p-3 text-center">
                  <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-outline mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Donut chart */}
          <Card>
            <h4 className="font-bold text-surface-on text-sm mb-2 text-right">توزيع المخزون</h4>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={categoryDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                  {categoryDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => [`${v}%`, '']}
                  contentStyle={{ borderRadius: '10px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-1">
              {categoryDistribution.map((d, i) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{d.value}%</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-outline">{d.name}</span>
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i] }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Right column: table + log ── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Inventory table */}
          <Card>
            <div className="flex items-center justify-between flex-row-reverse mb-4">
              <h4 className="font-bold text-surface-on text-sm">قائمة المخزون</h4>
              <div className="flex items-center gap-2">
                <Filter size={15} className="text-outline" />
                <SearchInput
                  value={search}
                  onChange={(v) => { setSearch(v); setPage(1) }}
                  placeholder="بحث عن منتج..."
                  className="w-52"
                />
              </div>
            </div>

            {paged.length === 0 ? (
              <EmptyState title="لا توجد منتجات" description="لم يُعثر على منتجات تطابق البحث" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right">
                  <thead className="bg-surface-container-low">
                    <tr>
                      {['المنتج', 'الفئة', 'الكمية', 'السعر', 'الحالة', ''].map((h) => (
                        <th key={h} className="px-3 py-2.5 text-xs font-semibold text-outline">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <motion.tbody
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="divide-y divide-outline-variant/30"
                  >
                    {paged.map((p) => (
                      <motion.tr key={p.id} variants={listItem} className="hover:bg-surface-container-low transition-colors">
                        <td className="px-3 py-3">
                          <div className="flex flex-row-reverse items-center gap-2">
                            <div className="w-9 h-9 rounded-xl bg-surface-container-high flex-shrink-0 overflow-hidden border border-outline-variant">
                              {p.image
                                ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center text-xs font-bold text-outline">{p.name[0]}</div>
                              }
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-surface-on leading-tight">{p.name}</p>
                              <p className="text-[10px] text-outline font-mono">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-surface-on-variant">{p.categoryName}</td>
                        <td className="px-3 py-3">
                          <span className={`text-sm font-bold ${p.stock === 0 ? 'text-error' : p.stock <= p.minStock ? 'text-secondary' : 'text-surface-on'}`}>
                            {p.stock}
                          </span>
                          <span className="text-xs text-outline mr-1">{p.unit}</span>
                        </td>
                        <td className="px-3 py-3 text-sm font-semibold text-primary">{formatCurrency(p.price)}</td>
                        <td className="px-3 py-3"><StockBadge stock={p.stock} minStock={p.minStock} /></td>
                        <td className="px-3 py-3">
                          <button className="p-1.5 rounded-lg hover:bg-surface-container-high text-outline transition-colors" aria-label="تعديل">
                            <Edit3 size={14} />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </motion.tbody>
                </table>
              </div>
            )}
            <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
          </Card>

          {/* Movement log */}
          <Card>
            <div className="flex items-center justify-between flex-row-reverse mb-4">
              <h4 className="font-bold text-surface-on text-sm">سجل حركة المخزون</h4>
              <button className="text-xs text-primary hover:underline font-medium">عرض الكل</button>
            </div>
            <div className="space-y-2">
              {mockInventoryLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-row-reverse items-center gap-3 p-3 bg-surface-container-low rounded-xl hover:shadow-card transition-all"
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
                    ${log.type === 'add'    ? 'bg-green-100 text-green-600' :
                      log.type === 'remove' ? 'bg-red-100 text-red-600'    :
                                              'bg-blue-100 text-blue-600'}`}
                  >
                    {log.type === 'add'    ? <TrendingUp size={16} /> :
                     log.type === 'remove' ? <TrendingDown size={16} /> :
                                             <Edit3 size={16} />}
                  </div>
                  <div className="flex-1 min-w-0 text-right">
                    <p className="text-sm font-semibold text-surface-on truncate">{log.productName}</p>
                    <p className="text-xs text-outline">
                      {log.reason} · {log.performedBy} · {formatRelativeTime(log.createdAt)}
                    </p>
                  </div>
                  <span className={`text-sm font-bold flex-shrink-0 ${log.type === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                    {log.type === 'add' ? '+' : '-'}{Math.abs(log.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AnimatedPage>
  )
}
