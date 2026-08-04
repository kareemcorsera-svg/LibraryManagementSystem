/**
 * Dashboard Screen — مكتبة ريما
 * KPIs, charts, recent sales
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Dimensions, RefreshControl,
} from 'react-native';
import { useRouter }         from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated              from 'react-native-reanimated';
import { useFadeIn, useSlideUp } from '@/utils/animations';
import { useAppTheme }           from '@/theme/themeContext';
import { StatCard }          from '@/components/ui/StatCard';
import { Card }              from '@/components/ui/Card';
import { SectionTitle }      from '@/components/ui/SectionTitle';
import { Badge }             from '@/components/ui/Badge';
import { InvoiceCard }       from '@/components/cards/InvoiceCard';
import { ExchangeRateWidget } from '@/components/ui/ExchangeRateWidget';
import { useAuthStore }      from '@/store/authStore';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { shadows }           from '@/theme/shadows';
import { componentRadius }   from '@/theme/radius';
import { formatCurrency }    from '@/utils';
import { STORE_INFO }        from '@/constants';

import { reportsApiService } from '@/services/reports.service';
import { salesApiService }   from '@/services/sales.service';
import { notifyLowStock }    from '@/store/notificationStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import { markAllAsRead } from '@/services/notification-history.service';

const { width: SCREEN_W } = Dimensions.get('window');

// ── Mini bar chart bar ────────────────────────────────────────
function MiniBar({ value, max, day, colors }: { value: number; max: number; day: string; colors: any }) {
  const isActive = value > 0;
  const h = isActive ? Math.max(12, (value / max) * 80) : 4;
  return (
    <View style={{ alignItems: 'center', gap: 4, flex: 1 }}>
      {isActive && (
        <Text style={[textStyles.caption, { color: colors.textTertiary, fontSize: 8 }]}>
          {formatCurrency(value).replace(' ل.س', '')}
        </Text>
      )}
      {!isActive && <View style={{ height: 12 }} />}
      <View style={{
        height:          80,
        justifyContent:  'flex-end',
        width:           '100%',
        alignItems:      'center',
      }}>
        <View style={{
          height:          h,
          width:           '75%',
          borderRadius:    4,
          backgroundColor: isActive ? colors.primary : colors.borderLight,
          opacity:         isActive ? 1 : 0.5,
        }} />
      </View>
      <Text style={[textStyles.caption, { color: isActive ? colors.primary : colors.textTertiary, fontSize: 9, fontWeight: isActive ? '700' : '400' }]}>
        {(day ?? '').slice(0, 3)}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const router   = useRouter();
  const insets   = useSafeAreaInsets();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const colors = useAppTheme();
  const { count: unreadCount, refresh: refreshUnread } = useUnreadNotifications();
  const { unreadCount: storeUnreadCount, refreshCount } = useNotificationStore();
  // Use the max of both to ensure we catch all unread notifications
  const totalUnread = Math.max(unreadCount, storeUnreadCount);

  // Sync notification store count on mount
  useEffect(() => {
    refreshCount();
  }, []);

  // Live data from API
  const [kpis,     setKpis]     = useState({ totalProducts: 0, todaySales: 0, todaySalesGrowth: 0, monthSales: 0, monthSalesGrowth: 0, profit: 0, profitGrowth: 0, activeCustomers: 0, suppliers: 0, lowStockProducts: 0 });
  const [trend,    setTrend]    = useState<import('@/types').SalesTrend[]>([]);
  const [topProds, setTopProds] = useState<import('@/types').TopProduct[]>([]);
  const [sales,    setSales]    = useState<import('@/types').Sale[]>([]);

  const loadData = async () => {
    try {
      const [kpiData, trendData, topData, salesData] = await Promise.all([
        reportsApiService.getDashboard(),
        reportsApiService.getSalesTrend(7),
        reportsApiService.getTopProducts(4),
        salesApiService.getAll({ pageSize: 5 }),
      ]);
      // Always update — even zeros are valid data
      if (kpiData) setKpis({
        totalProducts:    kpiData.totalProducts   ?? 0,
        todaySales:       kpiData.todaySales       ?? 0,
        todaySalesGrowth: kpiData.salesGrowth      ?? 0,
        monthSales:       kpiData.monthSales       ?? 0,
        monthSalesGrowth: kpiData.salesGrowth      ?? 0,
        profit:           kpiData.monthProfit      ?? 0,
        profitGrowth:     0,
        activeCustomers:  kpiData.activeCustomers  ?? 0,
        suppliers:        kpiData.activeSuppliers  ?? 0,
        lowStockProducts: kpiData.lowStockProducts ?? 0,
      });
      setTrend(trendData?.map((d: any) => ({ date: d.dayName ?? '', sales: d.sales ?? 0, profit: d.profit ?? 0 })) ?? []);
      setTopProds(topData?.map((p: any) => ({ productId: p.productId.toString(), productName: p.productName, quantitySold: p.quantitySold, revenue: p.revenue })) ?? []);
      setSales(salesData?.items ?? []);
    } catch (e) { console.error('Dashboard load error', e); }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Check low stock and send in-app notifications
  useEffect(() => {
    if (kpis.lowStockProducts > 0) {
      reportsApiService.getLowStockReport()
        .then((items: any[]) => {
          items?.slice(0, 3).forEach((item: any) => {
            notifyLowStock(item.name, item.stock, item.minStock);
          });
        })
        .catch(() => {});
    }
  }, [kpis.lowStockProducts]);

  const maxSales = Math.max(1, ...trend.map((d) => d.sales));

  const headerAnim = useFadeIn(0);
  const kpiAnim    = useSlideUp(100);
  const chartAnim  = useSlideUp(200);
  const salesAnim  = useSlideUp(300);

  const onRefresh = () => {
    setRefreshing(true);
    loadData().finally(() => setRefreshing(false));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* ── Fixed header ──────────────────────────────────── */}
      <Animated.View style={[headerAnim, {
        backgroundColor:  colors.surface,
        paddingTop:       insets.top + spacing[2],
        paddingHorizontal: spacing[4],
        paddingBottom:    spacing[4],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
        ...shadows.xs,
      }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Right actions */}
          <View style={{ flexDirection: 'row', gap: spacing[2] }}>
            {/* Exchange rate widget */}
            <ExchangeRateWidget />
            <TouchableOpacity
              onPress={() => router.push('/profile')}
              style={{
                width:           36,
                height:          36,
                borderRadius:    18,
                backgroundColor: colors.primaryLight,
                alignItems:      'center',
                justifyContent:  'center',
              }}
            >
              <Ionicons name="person-outline" size={18} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={async () => {
                await markAllAsRead();
                refreshUnread();
                refreshCount();
                router.push('/notifications-history' as any);
              }}
              style={{
                width:           36,
                height:          36,
                borderRadius:    18,
                backgroundColor: colors.surfaceMuted,
                alignItems:      'center',
                justifyContent:  'center',
              }}
            >
              <Ionicons name="notifications-outline" size={18} color={colors.textSecondary} />
              {/* Show dot only when there are unread notifications */}
              {totalUnread > 0 && (
                <View style={{
                  position:        'absolute',
                  top:             6,
                  right:           6,
                  width:           8,
                  height:          8,
                  borderRadius:    4,
                  backgroundColor: colors.primary,
                  borderWidth:     1.5,
                  borderColor:     colors.surface,
                }} />
              )}
            </TouchableOpacity>
          </View>

          {/* Left: greeting */}
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[textStyles.h4, { color: colors.textPrimary }]}>
              أهلاً، {user?.name?.split(' ')[0]} 👋
            </Text>
            <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
              {STORE_INFO.nameAr} · {new Date().toLocaleDateString('ar-SY', { weekday: 'long', month: 'short', day: 'numeric' })}
            </Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding:      spacing[4],
          gap:          spacing[5],
          paddingBottom: insets.bottom + spacing[6],
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* ── Quick actions ──────────────────────────────── */}
        <Animated.View style={[kpiAnim, {
          flexDirection: 'row',
          gap:           spacing[2],
        }]}>
          {[
            { label: 'بيع جديد',   icon: 'cart-outline',      route: '/(tabs)/sales',  color: colors.primary },
            { label: 'منتج جديد',  icon: 'add-circle-outline', route: '/(tabs)/products', color: colors.secondary },
            { label: 'تقارير',     icon: 'bar-chart-outline',  route: '/reports',       color: colors.info },
            { label: 'المخزون',    icon: 'layers-outline',     route: '/inventory',     color: colors.success },
          ].map((a) => (
            <TouchableOpacity
              key={a.label}
              onPress={() => router.push(a.route as any)}
              style={{
                flex:            1,
                alignItems:      'center',
                gap:             spacing[1.5],
                backgroundColor: colors.surface,
                borderRadius:    componentRadius.cardSm,
                paddingVertical: spacing[3],
                ...shadows.card,
              }}
            >
              <View style={{
                width:           40,
                height:          40,
                borderRadius:    20,
                backgroundColor: `${a.color}18`,
                alignItems:      'center',
                justifyContent:  'center',
              }}>
                <Ionicons name={a.icon as any} size={20} color={a.color} />
              </View>
              <Text style={[textStyles.labelSmall, { color: colors.textSecondary, textAlign: 'center' }]}>
                {a.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* ── KPI Grid ───────────────────────────────────── */}
        <Animated.View style={chartAnim}>
          <SectionTitle title="نظرة عامة اليوم" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] }}>
            <View style={{ width: (SCREEN_W - spacing[4] * 2 - spacing[3]) / 2 }}>
              <StatCard
                title="مبيعات اليوم"
                value={formatCurrency(kpis.todaySales)}
                icon="cart-outline"
                growth={kpis.todaySalesGrowth}
                delay={0}
              />
            </View>
            <View style={{ width: (SCREEN_W - spacing[4] * 2 - spacing[3]) / 2 }}>
              <StatCard
                title="مبيعات الشهر"
                value={formatCurrency(kpis.monthSales)}
                icon="trending-up-outline"
                growth={kpis.monthSalesGrowth}
                delay={60}
              />
            </View>
            <View style={{ width: (SCREEN_W - spacing[4] * 2 - spacing[3]) / 2 }}>
              <StatCard
                title="صافي الأرباح"
                value={formatCurrency(kpis.profit)}
                icon="cash-outline"
                growth={kpis.profitGrowth}
                variant="success"
                delay={120}
              />
            </View>
            <View style={{ width: (SCREEN_W - spacing[4] * 2 - spacing[3]) / 2 }}>
              <StatCard
                title="مخزون منخفض"
                value={kpis.lowStockProducts}
                icon="warning-outline"
                variant="warning"
                delay={180}
              />
            </View>
          </View>
        </Animated.View>

        {/* ── Sales trend chart ──────────────────────────── */}
        <Animated.View style={chartAnim}>
          <Card>
            <SectionTitle
              title="اتجاه المبيعات الأسبوعي"
              actionLabel="تفاصيل"
              onAction={() => router.push('/reports')}
            />
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing[1] }}>
              {trend.map((d, i) => (
                <MiniBar key={`${d.date}-${i}`} value={d.sales} max={maxSales} day={d.date} colors={colors} />
              ))}
            </View>
            {/* Legend */}
            <View style={{ flexDirection: 'row', gap: spacing[4], marginTop: spacing[3], justifyContent: 'flex-end' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary }} />
                <Text style={[textStyles.caption, { color: colors.textSecondary }]}>المبيعات</Text>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* ── Top Products ───────────────────────────────── */}
        <Animated.View style={salesAnim}>
          <Card>
            <SectionTitle
              title="الأكثر مبيعاً"
              actionLabel="الكل"
              onAction={() => router.push('/reports')}
            />
            <View style={{ gap: spacing[2] }}>
              {topProds.slice(0, 4).map((p, i) => (
                <View
                  key={p.productId}
                  style={{
                    flexDirection:  'row',
                    alignItems:     'center',
                    justifyContent: 'space-between',
                    paddingVertical: spacing[2],
                    borderBottomWidth: i < 3 ? 1 : 0,
                    borderBottomColor: colors.borderLight,
                  }}
                >
                  <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
                    {formatCurrency(p.revenue)}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]} numberOfLines={1}>
                        {p.productName}
                      </Text>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        {p.quantitySold} قطعة
                      </Text>
                    </View>
                    <View style={{
                      width:           28,
                      height:          28,
                      borderRadius:    14,
                      backgroundColor: colors.primaryLight,
                      alignItems:      'center',
                      justifyContent:  'center',
                    }}>
                      <Text style={[textStyles.labelSmall, { color: colors.primary }]}>
                        {i + 1}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        {/* ── Recent Sales ───────────────────────────────── */}
        <Animated.View style={salesAnim}>
          <SectionTitle
            title="آخر العمليات"
            actionLabel="عرض الكل"
            onAction={() => router.push('/invoices' as any)}
          />
          <View style={{ gap: spacing[2] }}>
            {sales.map((sale, i) => (
              <InvoiceCard
                key={sale.id}
                sale={sale}
                index={i}
                onPress={() => router.push(`/invoices/${sale.id}` as any)}
              />
            ))}
          </View>
        </Animated.View>

        {/* ── Stats Row ──────────────────────────────────── */}
        <Animated.View style={[salesAnim, {
          flexDirection: 'row',
          gap:           spacing[3],
        }]}>
          {[
            { label: 'إجمالي المنتجات', value: kpis.totalProducts.toLocaleString('ar'),  icon: 'cube-outline',     color: colors.info },
            { label: 'العملاء النشطون', value: kpis.activeCustomers.toLocaleString('ar'), icon: 'people-outline',   color: colors.success },
            { label: 'الموردون',        value: kpis.suppliers.toString(),                 icon: 'business-outline', color: colors.secondary },
          ].map((s) => (
            <View key={s.label} style={{
              flex:            1,
              backgroundColor: colors.surface,
              borderRadius:    componentRadius.cardSm,
              padding:         spacing[3],
              alignItems:      'center',
              gap:             spacing[1],
              ...shadows.card,
            }}>
              <Ionicons name={s.icon as any} size={22} color={s.color} />
              <Text style={[textStyles.h4, { color: colors.textPrimary }]}>{s.value}</Text>
              <Text style={[textStyles.caption, { color: colors.textSecondary, textAlign: 'center' }]}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>
      </ScrollView>
    </View>
  );
}
