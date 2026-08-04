/**
 * Reports Screen — تقارير وإحصاءات مكتبة ريما
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter }         from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import Animated              from 'react-native-reanimated';
import { Header }            from '@/components/ui/Header';
import { Card }              from '@/components/ui/Card';
import { StatCard }          from '@/components/ui/StatCard';
import { SectionTitle }      from '@/components/ui/SectionTitle';
import { Badge }             from '@/components/ui/Badge';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { componentRadius }   from '@/theme/radius';
import { shadows }           from '@/theme/shadows';
import { useSlideUp }        from '@/utils/animations';
import { formatCurrency }    from '@/utils';

import { reportsApiService } from '@/services/reports.service';
import { useAppTheme }       from '@/theme/themeContext';

const { width: W } = Dimensions.get('window');

type Period = 'today' | 'week' | 'month' | 'year';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'today', label: 'اليوم'  },
  { key: 'week',  label: 'الأسبوع'},
  { key: 'month', label: 'الشهر'  },
  { key: 'year',  label: 'السنة'  },
];

// ── Mini horizontal bar ───────────────────────────────────────
function HBar({
  label, value, max, color, percentage,
}: {
  label: string; value: number; max: number; color: string; percentage: number;
}) {
  const colors = useAppTheme();
  const fill = Math.max(4, (value / max) * 100);
  return (
    <View style={{ gap: spacing[1] }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[textStyles.labelMedium, { color: colors.primary }]}>
          {formatCurrency(value)}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>{percentage}%</Text>
          <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>{label}</Text>
        </View>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, overflow: 'hidden' }}>
        <View style={{
          width:           `${fill}%`,
          height:          '100%',
          borderRadius:    4,
          backgroundColor: color,
        }} />
      </View>
    </View>
  );
}

// ── Sales trend bars ─────────────────────────────────────────
function TrendBars({ trend }: { trend: import('@/types').SalesTrend[] }) {
  const colors = useAppTheme();
  if (!trend.length) return null;
  const maxVal = Math.max(1, ...trend.map((d) => d.sales));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: spacing[1.5] }}>
      {trend.map((d, i) => {
        const h = Math.max(8, (d.sales / maxVal) * 100);
        return (
          <View key={`${d.date}-${i}`} style={{ flex: 1, alignItems: 'center', gap: spacing[1] }}>
            <Text style={[textStyles.caption, { color: colors.textTertiary, fontSize: 8 }]}>
              {formatCurrency(d.sales).replace(' ل.س', '')}
            </Text>
            <View style={{ flex: 1, justifyContent: 'flex-end', width: '100%', alignItems: 'center' }}>
              <View style={{
                width:           '80%',
                height:          h,
                borderRadius:    4,
                backgroundColor: colors.primary,
                opacity:         0.75 + (i / trend.length) * 0.25,
              }} />
            </View>
            <Text style={[textStyles.caption, { color: colors.textTertiary, fontSize: 8 }]}>
              {d.date.slice(0, 2)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ── Category donut (simplified) ───────────────────────────────

function CategoryBreakdown({ catStats }: { catStats: import('@/types').CategoryStat[] }) {
  const colors = useAppTheme();
  const CAT_COLORS = [colors.primary, colors.secondary, colors.success, colors.info, colors.warning];
  if (!catStats.length) return null;
  return (
    <View style={{ gap: spacing[2] }}>
      {catStats.map((cat, i) => (
        <HBar
          key={cat.categoryId}
          label={cat.categoryName}
          value={cat.revenue}
          max={catStats[0].revenue}
          color={CAT_COLORS[i % CAT_COLORS.length]}
          percentage={cat.percentage}
        />
      ))}
    </View>
  );
}

export default function ReportsScreen() {
  const colors = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>('month');
  const [loading, setLoading] = useState(false);

  // Real data from API
  const [kpis,     setKpis]     = useState({ totalSales: 0, profit: 0, invoiceCount: 0, avgInvoice: 0, growth: 0 });
  const [trend,    setTrend]    = useState<import('@/types').SalesTrend[]>([]);
  const [topProds, setTopProds] = useState<import('@/types').TopProduct[]>([]);
  const [catStats, setCatStats] = useState<import('@/types').CategoryStat[]>([]);

  // Calculate dateFrom based on selected period
  function getDateRange(p: Period): { dateFrom: Date; dateTo: Date; trendDays: number } {
    const now = new Date();
    const dateTo = new Date(now);
    let dateFrom = new Date(now);
    let trendDays = 7;

    if (p === 'today') {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      trendDays = 1;
    } else if (p === 'week') {
      dateFrom.setDate(now.getDate() - 7);
      trendDays = 7;
    } else if (p === 'month') {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), 1);
      trendDays = 30;
    } else if (p === 'year') {
      dateFrom = new Date(now.getFullYear(), 0, 1);
      trendDays = 12;
    }

    return { dateFrom, dateTo, trendDays };
  }

  useEffect(() => {
    const { dateFrom, dateTo, trendDays } = getDateRange(period);
    const from = dateFrom.toISOString();
    const to   = dateTo.toISOString();

    setLoading(true);
    Promise.all([
      reportsApiService.getSalesTrend(trendDays),
      reportsApiService.getTopProducts(5),
      reportsApiService.getCategoryStats(),
      reportsApiService.getPeriodStats(from, to),
    ]).then(([trendData, topData, catData, periodData]) => {
      if (trendData?.length) setTrend(trendData.map((d: any) => ({
        date: d.dayName ?? d.saleDate ?? '',
        sales: d.sales ?? 0,
        profit: d.profit ?? 0,
      })));
      if (topData?.length)   setTopProds(topData.map((p: any) => ({
        productId: p.productId.toString(),
        productName: p.productName,
        quantitySold: p.quantitySold,
        revenue: p.revenue,
      })));
      if (catData?.length)   setCatStats(catData.map((c: any) => ({
        categoryId: c.categoryId.toString(),
        categoryName: c.categoryName,
        percentage: c.percentage ?? 0,
        revenue: c.revenue,
      })));
      if (periodData) setKpis({
        totalSales:    periodData.totalSales    ?? 0,
        profit:        periodData.totalProfit   ?? 0,
        invoiceCount:  periodData.invoiceCount  ?? 0,
        avgInvoice:    periodData.avgInvoice    ?? 0,
        growth:        periodData.growth        ?? 0,
      });
    }).catch((e) => { console.error('Reports load error', e); })
      .finally(() => setLoading(false));
  }, [period]);

  const kpiAnim   = useSlideUp(0);
  const chartAnim = useSlideUp(100);
  const prodAnim  = useSlideUp(200);
  const catAnim   = useSlideUp(300);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="التقارير" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding:      spacing[4],
          gap:          spacing[5],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {/* ── Period selector ────────────────────────────── */}
        <Animated.View style={[kpiAnim, {
          flexDirection:    'row',
          backgroundColor:  colors.surfaceMuted,
          borderRadius:     componentRadius.buttonSm,
          padding:          3,
        }]}>
          {PERIODS.map(({ key, label }) => (
            <TouchableOpacity
              key={key}
              onPress={() => setPeriod(key)}
              style={{
                flex:            1,
                alignItems:      'center',
                paddingVertical: spacing[2.5],
                borderRadius:    componentRadius.buttonSm - 2,
                backgroundColor: period === key ? colors.primary : 'transparent',
                ...( period === key ? shadows.xs : {}),
              }}
            >
              <Text style={[
                textStyles.labelSmall,
                { color: period === key ? colors.primaryContrast : colors.textSecondary },
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* ── KPI cards ──────────────────────────────────── */}
        <Animated.View style={kpiAnim}>
          <View style={{ flexDirection: 'row', gap: spacing[3], marginBottom: spacing[3] }}>
            <View style={{ flex: 1 }}>
              <StatCard
                title="إجمالي المبيعات"
                value={formatCurrency(kpis.totalSales)}
                icon="cart-outline"
                growth={kpis.growth}
                delay={0}
              />
            </View>
            <View style={{ flex: 1 }}>
              <StatCard
                title="صافي الأرباح"
                value={formatCurrency(kpis.profit)}
                icon="trending-up-outline"
                growth={0}
                variant="success"
                delay={60}
              />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <View style={{ flex: 1 }}>
              <StatCard
                title="عدد الفواتير"
                value={kpis.invoiceCount}
                icon="receipt-outline"
                delay={120}
              />
            </View>
            <View style={{ flex: 1 }}>
              <StatCard
                title="متوسط الفاتورة"
                value={formatCurrency(kpis.avgInvoice)}
                icon="calculator-outline"
                variant="primary"
                delay={180}
              />
            </View>
          </View>
        </Animated.View>

        {/* ── Sales trend ────────────────────────────────── */}
        <Animated.View style={chartAnim}>
          <Card>
            <SectionTitle title="اتجاه المبيعات الأسبوعي" />
            <TrendBars trend={trend} />

            {/* Profit vs Sales summary */}
            <View style={{
              flexDirection:   'row',
              gap:             spacing[3],
              marginTop:       spacing[4],
              paddingTop:      spacing[3],
              borderTopWidth:  1,
              borderTopColor:  colors.borderLight,
            }}>
              {[
                { label: 'مجموع المبيعات', value: formatCurrency(trend.reduce((s, d) => s + d.sales, 0)), color: colors.primary },
                { label: 'مجموع الأرباح',  value: formatCurrency(trend.reduce((s, d) => s + d.profit, 0)), color: colors.success },
              ].map(({ label, value, color }) => (
                <View key={label} style={{ flex: 1, alignItems: 'center', gap: spacing[1] }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
                  <Text style={[textStyles.labelLarge, { color }]}>{value}</Text>
                  <Text style={[textStyles.caption, { color: colors.textTertiary }]}>{label}</Text>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        {/* ── Top products ───────────────────────────────── */}
        <Animated.View style={prodAnim}>
          <Card>
            <SectionTitle title="الأكثر مبيعاً" />
            <View style={{ gap: spacing[2] }}>
              {topProds.map((p, i) => (
                <View
                  key={p.productId}
                  style={{
                    flexDirection:  'row',
                    alignItems:     'center',
                    justifyContent: 'space-between',
                    paddingVertical: spacing[2.5],
                    borderBottomWidth: i < topProds.length - 1 ? 1 : 0,
                    borderBottomColor: colors.borderLight,
                  }}
                >
                  {/* Rank + revenue */}
                  <View style={{ alignItems: 'flex-start', gap: 3 }}>
                    <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
                      {formatCurrency(p.revenue)}
                    </Text>
                    <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                      {p.quantitySold} قطعة
                    </Text>
                  </View>

                  {/* Product name + rank */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                    <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]} numberOfLines={1}>
                      {p.productName}
                    </Text>
                    <View style={{
                      width:           28,
                      height:          28,
                      borderRadius:    14,
                      backgroundColor: i === 0 ? colors.secondary
                        : i === 1 ? colors.surfaceMuted
                        : colors.surfaceMuted,
                      alignItems:      'center',
                      justifyContent:  'center',
                    }}>
                      <Text style={[textStyles.labelSmall, {
                        color: i === 0 ? colors.secondaryDark : colors.textSecondary,
                      }]}>
                        {i + 1}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        {/* ── Category breakdown ─────────────────────────── */}
        <Animated.View style={catAnim}>
          <Card>
            <SectionTitle title="مبيعات حسب الفئة" />
            <CategoryBreakdown catStats={catStats} />
          </Card>
        </Animated.View>

        {/* ── Export button ───────────────────────────────── */}
        <Animated.View style={catAnim}>
          <Card style={{ gap: spacing[3] }}>
            <SectionTitle title="تقارير مفصلة" />
            
            <TouchableOpacity
              onPress={() => router.push('/reports-detailed/sales' as any)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: spacing[3],
                borderBottomWidth: 1,
                borderBottomColor: colors.borderLight,
              }}
            >
              <Ionicons name="chevron-back" size={18} color={colors.textTertiary} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                  تقرير المبيعات التفصيلي
                </Text>
                <Ionicons name="receipt-outline" size={20} color={colors.primary} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/reports-detailed/profit-loss' as any)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: spacing[3],
                borderBottomWidth: 1,
                borderBottomColor: colors.borderLight,
              }}
            >
              <Ionicons name="chevron-back" size={18} color={colors.textTertiary} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                  تقرير الأرباح والخسائر
                </Text>
                <Ionicons name="analytics-outline" size={20} color={colors.success} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/reports-detailed/employees' as any)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: spacing[3],
                borderBottomWidth: 1,
                borderBottomColor: colors.borderLight,
              }}
            >
              <Ionicons name="chevron-back" size={18} color={colors.textTertiary} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                  أداء الموظفين
                </Text>
                <Ionicons name="people-outline" size={20} color={colors.info} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/reports-detailed/customers' as any)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: spacing[3],
              }}
            >
              <Ionicons name="chevron-back" size={18} color={colors.textTertiary} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                  أفضل العملاء
                </Text>
                <Ionicons name="star-outline" size={20} color={colors.secondary} />
              </View>
            </TouchableOpacity>
          </Card>
        </Animated.View>

        {/* Export buttons */}
        <Animated.View style={catAnim}>
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            {[
              { label: 'تصدير PDF',   icon: 'document-text-outline' },
              { label: 'تصدير Excel', icon: 'grid-outline' },
            ].map(({ label, icon }) => (
              <TouchableOpacity
                key={label}
                style={{
                  flex:            1,
                  flexDirection:   'row',
                  alignItems:      'center',
                  justifyContent:  'center',
                  gap:             spacing[2],
                  paddingVertical: spacing[3],
                  borderRadius:    componentRadius.button,
                  borderWidth:     1.5,
                  borderColor:     colors.primary,
                  backgroundColor: colors.primaryLighter,
                }}
              >
                <Ionicons name={icon as any} size={18} color={colors.primary} />
                <Text style={[textStyles.labelMedium, { color: colors.primary }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
