import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Star, Phone, Mail, ChevronLeft } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, SearchInput, Card, PageHeader, Badge, EmptyState, Pagination, StatCard } from '@/components/ui'
import { staggerContainer, listItem } from '@/theme'
import { formatCurrency, formatDate } from '@/utils'
import { useDebounce, usePagination, useApi } from '@/hooks'
import { mockCustomers } from '@/services/mockData'
import { customersService } from '@/services/customersService'
import { MEMBERSHIP_LABELS } from '@/constants'
import type { Customer } from '@/types'

export function CustomersPage() {
  const [search, setSearch]     = useState('')
  const [selected, setSelected] = useState<Customer | null>(null)
  const debounced               = useDebounce(search, 300)

  const { data: apiData, refetch } = useApi(
    () => customersService.getCustomers({ pageSize: 200 }),
    { items: mockCustomers, total: mockCustomers.length, totalPages: 1 }
  )
  const allCustomers = apiData?.items ?? mockCustomers

  const filtered = useMemo(() =>
    allCustomers.filter((c) =>
      !debounced ||
      c.name.includes(debounced) ||
      c.phone?.includes(debounced) ||
      c.email?.toLowerCase().includes(debounced.toLowerCase())
    ), [debounced, allCustomers])

  const { page, setPage, totalPages, paged, total, pageSize } = usePagination(filtered)

  return (
    <AnimatedPage>
      <PageHeader
        title="إدارة العملاء"
        subtitle={`${mockCustomers.length} عميل مسجّل`}
        actions={
          <Button variant="primary" size="sm" icon={<Plus size={15} />}>إضافة عميل</Button>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="إجمالي العملاء"    value={mockCustomers.length}                                              icon={<span className="text-lg">👥</span>} delay={0}    />
        <StatCard title="العملاء النشطون"    value={mockCustomers.filter(c => c.isActive).length}                     icon={<span className="text-lg">✅</span>} delay={0.07} />
        <StatCard title="نقاط الولاء الكلية" value={mockCustomers.reduce((s,c)=>s+c.loyaltyPoints,0).toLocaleString('ar')} icon={<Star size={18}/>}               delay={0.14} />
        <StatCard title="معدل النمو"         value="+12%"                                                              icon={<span className="text-lg">📈</span>} growth={12}  delay={0.21} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Customer list */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="flex items-center justify-between flex-row-reverse mb-4">
              <h4 className="font-bold text-surface-on text-sm">قائمة العملاء</h4>
              <SearchInput
                value={search}
                onChange={(v) => { setSearch(v); setPage(1) }}
                placeholder="بحث عن عميل..."
                className="w-56"
              />
            </div>

            {paged.length === 0 ? (
              <EmptyState title="لا يوجد عملاء" description="لم يُعثر على عملاء مطابقين" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right">
                  <thead className="bg-surface-container-low">
                    <tr>
                      {['العميل', 'معلومات الاتصال', 'نقاط الولاء', 'الحالة', ''].map((h) => (
                        <th key={h} className="px-4 py-2.5 text-xs font-semibold text-outline">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <motion.tbody
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="divide-y divide-outline-variant/40"
                  >
                    {paged.map((customer) => (
                      <motion.tr
                        key={customer.id}
                        variants={listItem}
                        onClick={() => setSelected(customer)}
                        className={`hover:bg-primary-light/30 transition-colors cursor-pointer ${selected?.id === customer.id ? 'bg-primary-light/40' : ''}`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex flex-row-reverse items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary-light flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                              {customer.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-surface-on">{customer.name}</p>
                              <p className="text-xs text-outline">{MEMBERSHIP_LABELS[customer.membershipType]}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <p className="text-xs text-surface-on">{customer.email}</p>
                          <p className="text-xs text-outline">{customer.phone}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 justify-end flex-row-reverse">
                            <Star size={12} className="text-secondary fill-secondary" />
                            <span className="text-xs font-semibold">{customer.loyaltyPoints.toLocaleString('ar')}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={customer.isActive ? 'success' : 'neutral'} dot>
                            {customer.isActive ? 'نشط' : 'غير نشط'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-left">
                          <ChevronLeft size={14} className="text-outline" />
                        </td>
                      </motion.tr>
                    ))}
                  </motion.tbody>
                </table>
              </div>
            )}
            <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
          </Card>
        </div>

        {/* Detail panel */}
        <div>
          {selected
            ? <CustomerDetail customer={selected} />
            : (
              <Card className="flex items-center justify-center h-64">
                <p className="text-sm text-outline">اختر عميلاً لعرض التفاصيل</p>
              </Card>
            )
          }
        </div>
      </div>
    </AnimatedPage>
  )
}

function CustomerDetail({ customer }: { customer: Customer }) {
  return (
    <motion.div
      key={customer.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card>
        {/* Avatar */}
        <div className="flex flex-col items-center text-center pb-5 border-b border-outline-variant mb-5">
          <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center text-primary font-black text-3xl mb-3 relative">
            {customer.name.charAt(0)}
            <span className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white ${customer.isActive ? 'bg-green-500' : 'bg-outline'}`} />
          </div>
          <h3 className="font-bold text-surface-on">{customer.name}</h3>
          <p className="text-xs text-outline mt-0.5">{MEMBERSHIP_LABELS[customer.membershipType]}</p>
          <div className="flex items-center gap-1 mt-2">
            <Star size={13} className="text-secondary fill-secondary" />
            <span className="text-sm font-bold text-secondary">{customer.loyaltyPoints.toLocaleString('ar')} نقطة</span>
          </div>
          <div className="flex gap-2 mt-3">
            {customer.phone && (
              <a href={`tel:${customer.phone}`}
                className="p-2 rounded-xl bg-primary-light text-primary hover:bg-primary hover:text-white transition-all"
                aria-label="اتصال"
              ><Phone size={15} /></a>
            )}
            {customer.email && (
              <a href={`mailto:${customer.email}`}
                className="p-2 rounded-xl bg-primary-light text-primary hover:bg-primary hover:text-white transition-all"
                aria-label="إرسال بريد"
              ><Mail size={15} /></a>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-surface-container-low rounded-xl p-3 text-center">
            <p className="text-base font-black text-primary">{formatCurrency(customer.totalPurchases)}</p>
            <p className="text-xs text-outline mt-0.5">إجمالي المشتريات</p>
          </div>
          <div className="bg-surface-container-low rounded-xl p-3 text-center">
            <p className="text-base font-black text-secondary">{customer.loyaltyPoints.toLocaleString('ar')}</p>
            <p className="text-xs text-outline mt-0.5">نقاط الولاء</p>
          </div>
        </div>

        {/* Contact */}
        <div className="space-y-2 text-right text-sm mb-5">
          {customer.phone && (
            <div className="flex items-center gap-2 flex-row-reverse text-surface-on-variant">
              <Phone size={13} /><span dir="ltr">{customer.phone}</span>
            </div>
          )}
          {customer.email && (
            <div className="flex items-center gap-2 flex-row-reverse text-surface-on-variant">
              <Mail size={13} /><span>{customer.email}</span>
            </div>
          )}
          <div className="flex items-center gap-2 flex-row-reverse text-surface-on-variant">
            <span className="text-xs">تاريخ الانضمام:</span>
            <span className="text-xs font-medium">{formatDate(customer.createdAt)}</span>
          </div>
        </div>

        <Button variant="outline" size="sm" fullWidth>عرض السجل الكامل</Button>
      </Card>
    </motion.div>
  )
}
