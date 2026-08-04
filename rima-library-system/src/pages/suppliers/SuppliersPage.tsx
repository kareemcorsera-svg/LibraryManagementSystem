import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Phone, Mail, MapPin, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, SearchInput, Card, PageHeader, Badge, EmptyState, StatCard } from '@/components/ui'
import { staggerContainer, listItem } from '@/theme'
import { formatCurrency } from '@/utils'
import { useDebounce, useApi } from '@/hooks'
import { mockSuppliers } from '@/services/mockData'
import { suppliersService } from '@/services/suppliersService'
import type { Supplier } from '@/types'

const statusVariant: Record<Supplier['status'], 'success' | 'neutral' | 'error'> = {
  active: 'success', inactive: 'neutral', suspended: 'error',
}
const statusLabel: Record<Supplier['status'], string> = {
  active: 'نشط', inactive: 'غير نشط', suspended: 'معلّق',
}

export function SuppliersPage() {
  const [search, setSearch] = useState('')
  const debounced = useDebounce(search, 300)

  const { data: apiData } = useApi(
    () => suppliersService.getSuppliers({ pageSize: 200 }),
    { items: mockSuppliers, total: mockSuppliers.length, totalPages: 1 }
  )
  const allSuppliers = apiData?.items ?? mockSuppliers

  const filtered = useMemo(() =>
    allSuppliers.filter((s) =>
      !debounced || s.name.includes(debounced) || s.contactPerson?.includes(debounced)
    ), [debounced, allSuppliers])

  const totalDebt   = mockSuppliers.reduce((s, sup) => s + sup.debtAmount, 0)
  const activeCount = mockSuppliers.filter(s => s.status === 'active').length

  return (
    <AnimatedPage>
      <PageHeader
        title="إدارة الموردين"
        subtitle={`${mockSuppliers.length} مورد مسجّل`}
        actions={
          <Button variant="primary" size="sm" icon={<Plus size={15} />}>إضافة مورد</Button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="إجمالي الموردين"   value={mockSuppliers.length} icon={<span className="text-lg">🚚</span>}                                         delay={0}    />
        <StatCard title="الموردون النشطون"  value={activeCount}          icon={<span className="text-lg">✅</span>}                                          delay={0.07} />
        <StatCard title="الديون المستحقة"  value={formatCurrency(totalDebt)} icon={<AlertTriangle size={18}/>} variant={totalDebt > 0 ? 'warning' : 'default'} delay={0.14} />
        <StatCard title="توريدات قادمة"    value="8"                    icon={<span className="text-lg">📦</span>}                                          delay={0.21} />
      </div>

      {/* Search */}
      <Card className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="ابحث عن مورد..." className="max-w-sm" />
      </Card>

      {/* Cards grid */}
      {filtered.length === 0 ? (
        <EmptyState title="لا يوجد موردون" description="جرّب تغيير مصطلح البحث" />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          {filtered.map((supplier) => (
            <motion.div key={supplier.id} variants={listItem}>
              <SupplierCard supplier={supplier} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatedPage>
  )
}

function SupplierCard({ supplier }: { supplier: Supplier }) {
  return (
    <Card hover className="relative overflow-hidden">
      {/* Decorative corner */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-bl-[80px] pointer-events-none" />

      <div className="flex items-start justify-between flex-row-reverse mb-4">
        <div className="flex items-center gap-3 flex-row-reverse">
          <div className="w-12 h-12 rounded-2xl bg-primary-light flex items-center justify-center text-primary font-black text-xl flex-shrink-0">
            {supplier.name.charAt(0)}
          </div>
          <div className="text-right">
            <h3 className="font-bold text-surface-on text-sm leading-tight">{supplier.name}</h3>
            <Badge variant={statusVariant[supplier.status]} dot className="mt-1">
              {statusLabel[supplier.status]}
            </Badge>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="space-y-2 mb-4 text-right">
        {supplier.contactPerson && (
          <div className="flex items-center gap-2 flex-row-reverse text-xs text-surface-on-variant">
            <span>👤</span><span>{supplier.contactPerson}</span>
          </div>
        )}
        {supplier.phone && (
          <div className="flex items-center gap-2 flex-row-reverse text-xs text-surface-on-variant">
            <Phone size={12} /><span dir="ltr">{supplier.phone}</span>
          </div>
        )}
        {supplier.email && (
          <div className="flex items-center gap-2 flex-row-reverse text-xs text-surface-on-variant">
            <Mail size={12} /><span>{supplier.email}</span>
          </div>
        )}
        {supplier.address && (
          <div className="flex items-center gap-2 flex-row-reverse text-xs text-surface-on-variant">
            <MapPin size={12} /><span>{supplier.address}</span>
          </div>
        )}
      </div>

      {/* Debt */}
      <div className="bg-surface-container-low rounded-2xl p-3 flex items-center justify-between flex-row-reverse mb-3">
        <div className="text-right">
          <p className="text-xs text-outline">الديون المستحقة</p>
          <p className={`text-base font-black ${supplier.debtAmount > 0 ? 'text-error' : 'text-green-600'}`}>
            {supplier.debtAmount > 0 ? formatCurrency(supplier.debtAmount) : 'لا ديون'}
          </p>
        </div>
        {supplier.debtAmount === 0
          ? <CheckCircle2 size={22} className="text-green-500" />
          : <Button variant="gold" size="sm">سداد دفعة</Button>
        }
      </div>

      {/* Tags */}
      {supplier.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 flex-row-reverse">
          {supplier.tags.map((tag) => (
            <span key={tag} className="text-[10px] bg-primary-light text-primary px-2 py-0.5 rounded-md font-medium">
              {tag}
            </span>
          ))}
        </div>
      )}
    </Card>
  )
}
