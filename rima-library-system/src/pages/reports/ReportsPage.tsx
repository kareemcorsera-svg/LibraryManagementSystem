import { useState } from 'react'
import { Download } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, Card, PageHeader, StatCard } from '@/components/ui'
import { formatCurrency } from '@/utils'
import { useApi } from '@/hooks'
import { reportsService } from '@/services/reportsService'
import { mockSalesTrend, mockTopProducts, mockCategoryStats, mockKPIs } from '@/services/mockData'
import { useThemeStore } from '@/store'

type Period = 'day' | 'week' | 'month'

const MONTHLY_TREND = [
  { month: 'يناير', sales: 28000, profit: 11200, cost: 16800 },
  { month: 'فبراير', sales: 31000, profit: 12400, cost: 18600 },
  { month: 'مارس',  sales: 27500, profit: 11000, cost: 16500 },
  { month: 'أبريل', sales: 35000, profit: 14000, cost: 21000 },
  { month: 'مايو',  sales: 39000, profit: 15600, cost: 23400 },
  { month: 'يونيو', sales: 42800, profit: 17120, cost: 25680 },
]

export function ReportsPage() {
  const [period, setPeriod]       = useState<Period>('week')
  const [activeTab, setActiveTab] = useState<'sales' | 'cost'>('sales')
  const { brandColor }            = useThemeStore()
  const primary   = brandColor
  const secondary = '#EFC84A'

  // Live data
  const { data: kpis }     = useApi(() => reportsService.getDashboardKpis(),  mockKPIs)
  const { data: trend }    = useApi(() => reportsService.getSalesTrend(7),    mockSalesTrend)
  const { data: topProds } = useApi(() => reportsService.getTopProducts(5),   mockTopProducts)
  const { data: catStats } = useApi(() => reportsService.getCategoryStats(),   mockCategoryStats)

  const displayKpis     = kpis     ?? mockKPIs
  const displayTrend    = trend    ?? mockSalesTrend
  const displayTopProds = topProds ?? mockTopProducts
  const displayCatStats = catStats ?? mockCategoryStats

  return (
    <AnimatedPage>
      <PageHeader
        title="التقارير والتحليلات"
        subtitle="نظرة شاملة على أداء مكتبة ريما"
        actions={
          <Button variant="primary" size="sm" icon={<Download size={15} />}>تحميل التقرير</Button>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard title="صافي الأرباح"          value={formatCurrency(displayKpis.profit)}     icon={<span className="text-lg">💰</span>} growth={displayKpis.profitGrowth}     delay={0}    />
        <StatCard title="إجمالي المبيعات اليوم" value={formatCurrency(displayKpis.todaySales)} icon={<span className="text-lg">🛒</span>} growth={displayKpis.todaySalesGrowth} delay={0.07} />
        <StatCard title="العملاء النشطون"        value={displayKpis.activeCustomers}            icon={<span className="text-lg">👥</span>} growth={5}                            delay={0.14} className="col-span-2 lg:col-span-1" />
      </div>

      {/* Period tabs */}
      <div className="flex justify-end mb-4">
        <div className="flex bg-surface-container-high rounded-full p-1 gap-1">
          {(['day', 'week', 'month'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                period === p
                  ? 'bg-surface-container-lowest shadow-sm text-primary'
                  : 'text-outline hover:text-surface-on'
              }`}
            >
              {p === 'day' ? 'يومي' : p === 'week' ? 'أسبوعي' : 'شهري'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

        {/* Weekly bar chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between flex-row-reverse mb-5">
            <h3 className="font-bold text-surface-on text-sm">تحليل المبيعات الأسبوعي</h3>
            <div className="flex items-center gap-4 text-xs text-outline">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />الأسبوع الحالي
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary-container inline-block" />الأرباح
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={displayTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={primary + '30'} strokeOpacity={0.4} />
              <XAxis dataKey="date"   tick={{ fontSize: 11, fill: '#8e6f74' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8e6f74' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(v: number) => [formatCurrency(v), '']}
                contentStyle={{ borderRadius: '12px', border: `1px solid ${primary}30`, fontSize: '12px', direction: 'rtl' }}
              />
              <Bar dataKey="sales"  fill={primary}    radius={[6,6,0,0]} name="المبيعات" />
              <Bar dataKey="profit" fill={secondary}  radius={[6,6,0,0]} name="الأرباح" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Top products list */}
        <Card>
          <h3 className="font-bold text-surface-on text-sm mb-4 text-right">الأكثر مبيعاً</h3>
          <div className="space-y-3">
            {displayTopProds.map((p, i) => (
              <div key={p.productId} className="flex items-center gap-3 flex-row-reverse">
                <span className="w-6 h-6 rounded-full bg-primary-light text-primary text-xs font-black flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0 text-right">
                  <p className="text-xs font-semibold text-surface-on truncate">{p.productName}</p>
                  <p className="text-[10px] text-outline">{p.quantitySold} قطعة مباعة</p>
                </div>
                <span className="text-sm font-bold text-primary flex-shrink-0">{formatCurrency(p.revenue)}</span>
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm" fullWidth className="mt-4">عرض كافة المنتجات</Button>
        </Card>
      </div>

      {/* Monthly area chart */}
      <Card className="mb-6">
        <div className="flex items-center justify-between flex-row-reverse mb-5">
          <h3 className="font-bold text-surface-on text-sm">الاتجاه الشهري للمبيعات</h3>
          <div className="flex bg-surface-container-high rounded-full p-1">
            {(['sales', 'cost'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${activeTab === t ? 'bg-white shadow-sm text-primary' : 'text-outline'}`}
              >
                {t === 'sales' ? 'المبيعات' : 'التكاليف'}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={MONTHLY_TREND} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradMonth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={primary} stopOpacity={0.15} />
                <stop offset="95%" stopColor={primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={primary + '30'} strokeOpacity={0.4} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8e6f74' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#8e6f74' }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v: number) => [formatCurrency(v), '']}
              contentStyle={{ borderRadius: '12px', border: `1px solid ${primary}30`, fontSize: '12px' }}
            />
            <Area type="monotone" dataKey={activeTab === 'sales' ? 'sales' : 'cost'} stroke={primary} strokeWidth={2.5} fill="url(#gradMonth)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Category breakdown */}
      <Card>
        <h3 className="font-bold text-surface-on text-sm mb-4 text-right">توزيع الإيرادات بالتصنيف</h3>
        <div className="space-y-3">
          {displayCatStats.map((cat) => (
            <div key={cat.categoryId}>
              <div className="flex items-center justify-between flex-row-reverse mb-1 text-xs">
                <span className="font-semibold text-surface-on">{cat.categoryName}</span>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-primary">{formatCurrency(cat.revenue)}</span>
                  <span className="text-outline">{cat.percentage}%</span>
                </div>
              </div>
              <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-700"
                  style={{ width: `${cat.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </AnimatedPage>
  )
}
