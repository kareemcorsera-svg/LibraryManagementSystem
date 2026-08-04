import { motion } from 'framer-motion'
import {
  Package, ShoppingCart, TrendingUp, AlertTriangle,
  Users, Truck, DollarSign, Plus, BarChart2,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { Link } from 'react-router-dom'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { StatCard, Card, Badge } from '@/components/ui'
import { staggerContainer, listItem } from '@/theme'
import { formatCurrency, formatRelativeTime } from '@/utils'
import { mockKPIs, mockSalesTrend, mockTopProducts, mockSales } from '@/services/mockData'
import { useAuthStore, useThemeStore } from '@/store'
import { useApi } from '@/hooks'
import { reportsService } from '@/services/reportsService'
import { salesService }   from '@/services/salesService'

function usePrimaryColor() {
  const { brandColor } = useThemeStore()
  return { primary: brandColor, secondary: '#EFC84A' }
}

export function DashboardPage() {
  const { user }             = useAuthStore()
  const { primary, secondary } = usePrimaryColor()

  // Live data from API — falls back to mock if API unreachable
  const { data: kpis }    = useApi(() => reportsService.getDashboardKpis(),   mockKPIs)
  const { data: trend }   = useApi(() => reportsService.getSalesTrend(7),     mockSalesTrend)
  const { data: topProds }= useApi(() => reportsService.getTopProducts(4),    mockTopProducts)
  const { data: salesRes }= useApi(() => salesService.getSales({ pageSize: 5 }), null)

  const displayKpis     = kpis    ?? mockKPIs
  const displayTrend    = trend   ?? mockSalesTrend
  const displayTopProds = topProds ?? mockTopProducts
  const displaySales    = salesRes?.items ?? mockSales

  return (
    <AnimatedPage>
      {/* Welcome bar */}
      <div className="flex flex-col sm:flex-row-reverse sm:items-center justify-between gap-4 mb-6">
        <div className="text-right">
          <h1 className="text-xl md:text-2xl font-bold text-surface-on">
            أهلاً بك، {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-outline mt-0.5">نظرة سريعة على أداء مكتبة ريما اليوم</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/sales"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md hover:opacity-90 transition-all"
          >
            <Plus size={16} /> بيع جديد
          </Link>
          <Link
            to="/products"
            className="flex items-center gap-2 border-2 border-primary text-primary px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-light transition-all"
          >
            <Package size={16} /> منتج جديد
          </Link>
        </div>
      </div>

      {/* KPI grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
      >
        <StatCard title="مبيعات اليوم"              value={formatCurrency(displayKpis.todaySales)}  icon={<ShoppingCart size={20} />} growth={displayKpis.todaySalesGrowth}  delay={0}    />
        <StatCard title="مبيعات الشهر"              value={formatCurrency(displayKpis.monthSales)}  icon={<TrendingUp size={20} />}   growth={displayKpis.monthSalesGrowth}  delay={0.07} />
        <StatCard title="إجمالي المنتجات"           value={displayKpis.totalProducts.toLocaleString('ar')} icon={<Package size={20} />}  delay={0.14} />
        <StatCard title="منتجات منخفضة المخزون"    value={displayKpis.lowStockProducts}             icon={<AlertTriangle size={20} />} variant="warning"                   delay={0.21} />
        <StatCard title="صافي الأرباح"             value={formatCurrency(displayKpis.profit)}       icon={<DollarSign size={20} />}   growth={displayKpis.profitGrowth}      delay={0.28} />
        <StatCard title="العملاء النشطون"          value={displayKpis.activeCustomers.toLocaleString('ar')} icon={<Users size={20} />} delay={0.35} />
        <StatCard title="الموردون"                  value={displayKpis.suppliers}                    icon={<Truck size={20} />}                                              delay={0.42} />
        <StatCard title="إجمالي الإيرادات"         value={formatCurrency(displayKpis.monthSales + displayKpis.todaySales)} icon={<BarChart2 size={20} />} variant="primary" delay={0.49} />
      </motion.div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Area chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between flex-row-reverse mb-5">
            <h3 className="font-bold text-surface-on text-base">اتجاه المبيعات الأسبوعي</h3>
            <div className="flex items-center gap-4 text-xs text-outline">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-primary inline-block" /> المبيعات
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-secondary-container inline-block" /> الأرباح
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={displayTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={primary} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={primary} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={secondary} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={secondary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={primary + '30'} strokeOpacity={0.4} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8e6f74' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8e6f74' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: `1px solid ${primary}30`, fontSize: '12px', direction: 'rtl' }}
                formatter={(v: number) => [formatCurrency(v), '']}
              />
              <Area type="monotone" dataKey="sales"  stroke={primary}    strokeWidth={2.5} fill="url(#salesGrad)"  dot={false} />
              <Area type="monotone" dataKey="profit" stroke={secondary}  strokeWidth={2}   fill="url(#profitGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Top products mini bar */}
        <Card>
          <div className="flex items-center justify-between flex-row-reverse mb-4">
            <h3 className="font-bold text-surface-on text-base">الأكثر مبيعاً</h3>
            <Link to="/reports" className="text-xs text-primary hover:underline font-medium">عرض الكل</Link>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={displayTopProds.slice(0, 4)} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="productName" width={110} tick={{ fontSize: 10, fill: '#5a4044' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), 'الإيراد']} contentStyle={{ borderRadius: '10px', fontSize: '11px' }} />
              <Bar dataKey="revenue" fill={primary} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2">
            {displayTopProds.slice(0, 3).map((p, i) => (
              <div key={p.productId} className="flex items-center justify-between text-xs">
                <span className="text-primary font-bold">{formatCurrency(p.revenue)}</span>
                <div className="flex items-center gap-2">
                  <span className="text-outline">{p.productName}</span>
                  <span className="w-5 h-5 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center text-[10px]">{i + 1}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent transactions */}
      <Card>
        <div className="flex items-center justify-between flex-row-reverse mb-4">
          <h3 className="font-bold text-surface-on text-base">العمليات الأخيرة</h3>
          <Link to="/invoices" className="text-xs text-primary hover:underline font-medium">عرض الكل</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="pb-3 px-2 text-xs font-semibold text-outline">رقم الفاتورة</th>
                <th className="pb-3 px-2 text-xs font-semibold text-outline">العميل</th>
                <th className="pb-3 px-2 text-xs font-semibold text-outline hidden sm:table-cell">التاريخ</th>
                <th className="pb-3 px-2 text-xs font-semibold text-outline">المبلغ</th>
                <th className="pb-3 px-2 text-xs font-semibold text-outline text-center">الحالة</th>
              </tr>
            </thead>
            <motion.tbody variants={staggerContainer} initial="hidden" animate="visible">
              {displaySales.map((sale) => (
                <motion.tr key={sale.id} variants={listItem} className="border-b border-outline-variant/40 hover:bg-surface-container-low transition-colors">
                  <td className="py-3 px-2">
                    <Link to={`/invoices/${sale.id}`} className="text-primary font-bold text-sm hover:underline">
                      #{sale.invoiceNumber}
                    </Link>
                  </td>
                  <td className="py-3 px-2 text-sm text-surface-on">{sale.customerName ?? 'عميل نقدي'}</td>
                  <td className="py-3 px-2 text-xs text-outline hidden sm:table-cell">{formatRelativeTime(sale.createdAt)}</td>
                  <td className="py-3 px-2 text-sm font-semibold text-surface-on">{formatCurrency(sale.total)}</td>
                  <td className="py-3 px-2 text-center">
                    <Badge variant={sale.status === 'completed' ? 'success' : sale.status === 'refunded' ? 'error' : 'warning'}>
                      {sale.status === 'completed' ? 'مكتملة' : sale.status === 'refunded' ? 'مُرجعة' : 'معلقة'}
                    </Badge>
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      </Card>
    </AnimatedPage>
  )
}
