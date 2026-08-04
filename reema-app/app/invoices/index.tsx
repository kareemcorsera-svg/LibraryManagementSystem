/**
 * Invoices List Screen — قائمة الفواتير
 * Matches the web project logic from InvoicesPage.tsx
 */

import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter }         from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header }            from '@/components/ui/Header';
import { SearchInput }       from '@/components/ui/SearchInput';
import { Badge }             from '@/components/ui/Badge';
import { EmptyState }        from '@/components/ui/EmptyState';
import { useAppTheme }       from '@/theme/themeContext';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { componentRadius }   from '@/theme/radius';
import { shadows }           from '@/theme/shadows';
import { useDebounce }       from '@/hooks/useDebounce';
import { formatCurrency, formatDate } from '@/utils';

import { salesApiService }   from '@/services/sales.service';
import type { Sale }         from '@/types';

// ── Status config ─────────────────────────────────────────────
const STATUS_MAP = {
  completed: { label: 'مكتملة', variant: 'success' as const, icon: 'checkmark-circle-outline' },
  pending:   { label: 'معلقة',  variant: 'warning' as const, icon: 'time-outline'             },
  refunded:  { label: 'مُرجعة', variant: 'error'   as const, icon: 'return-down-back-outline'  },
};

const PAYMENT_LABELS = {
  cash:     'نقداً',
  card:     'بطاقة',
  transfer: 'تحويل',
};

const PAYMENT_ICONS = {
  cash:     'cash-outline',
  card:     'card-outline',
  transfer: 'swap-horizontal-outline',
};

// ── Summary bar ───────────────────────────────────────────────
function SummaryBar({ total, filtered }: { total: number; filtered: number }) {
  const colors = useAppTheme();
  return (
    <View style={{
      flexDirection:     'row',
      alignItems:        'center',
      justifyContent:    'space-between',
      paddingHorizontal: spacing[4],
      paddingVertical:   spacing[2],
      backgroundColor:   colors.surfaceSubtle,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    }}>
      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
        {filtered !== total ? `${filtered} من ${total}` : ''}
      </Text>
      <Text style={[textStyles.caption, { color: colors.textSecondary }]}>
        {total} فاتورة مسجّلة
      </Text>
    </View>
  );
}

// ── Invoice row card ──────────────────────────────────────────
function InvoiceRow({ sale, onPress }: { sale: Sale; onPress: () => void }) {
  const colors  = useAppTheme();
  const status  = STATUS_MAP[sale.status];
  const payIcon = PAYMENT_ICONS[sale.paymentMethod];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        backgroundColor: colors.surface,
        borderRadius:    componentRadius.cardSm,
        padding:         spacing[4],
        gap:             spacing[3],
        ...shadows.card,
      }}
    >
      {/* Top row: invoice number + status */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge label={status.label} variant={status.variant} size="sm" />
        <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
          #{sale.invoiceNumber}
        </Text>
      </View>

      {/* Middle row: customer + amount */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={[textStyles.h4, { color: colors.textPrimary }]}>
          {formatCurrency(sale.total)}
        </Text>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
            {sale.customerName ?? 'عميل نقدي'}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
            {sale.employeeName}
          </Text>
        </View>
      </View>

      {/* Bottom row: date + payment method */}
      <View style={{
        flexDirection:    'row',
        alignItems:       'center',
        justifyContent:   'space-between',
        paddingTop:       spacing[2],
        borderTopWidth:   1,
        borderTopColor:   colors.borderLight,
      }}>
        {/* Payment */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
          <Text style={[textStyles.caption, { color: colors.textSecondary }]}>
            {PAYMENT_LABELS[sale.paymentMethod]}
          </Text>
          <Ionicons name={payIcon as any} size={14} color={colors.textTertiary} />
        </View>

        {/* Date + arrow */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
          <View style={{
            width:           28,
            height:          28,
            borderRadius:    14,
            backgroundColor: colors.primaryLighter,
            alignItems:      'center',
            justifyContent:  'center',
          }}>
            <Ionicons name="chevron-back" size={16} color={colors.primary} />
          </View>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
            {formatDate(sale.createdAt)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ── Stats strip ───────────────────────────────────────────────
function StatsStrip({ sales }: { sales: Sale[] }) {
  const colors    = useAppTheme();
  const completed = sales.filter(s => s.status === 'completed').length;
  const pending   = sales.filter(s => s.status === 'pending').length;
  const refunded  = sales.filter(s => s.status === 'refunded').length;
  const totalAmt  = sales.reduce((sum, s) => sum + s.total, 0);

  return (
    <View style={{
      flexDirection:     'row',
      paddingHorizontal: spacing[4],
      paddingVertical:   spacing[3],
      gap:               spacing[3],
    }}>
      {[
        { label: 'إجمالي', value: formatCurrency(totalAmt), color: colors.primary },
        { label: 'مكتملة', value: String(completed),         color: colors.success },
        { label: 'معلقة',  value: String(pending),           color: colors.warning },
        { label: 'مُرجعة', value: String(refunded),          color: colors.error   },
      ].map(({ label, value, color }) => (
        <View key={label} style={{
          flex:            1,
          backgroundColor: colors.surface,
          borderRadius:    componentRadius.cardSm,
          padding:         spacing[3],
          alignItems:      'center',
          gap:             spacing[1],
          borderTopWidth:  3,
          borderTopColor:  color,
          ...shadows.xs,
        }}>
          <Text style={[textStyles.labelLarge, { color }]} numberOfLines={1} adjustsFontSizeToFit>
            {value}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

// ── Main Screen ───────────────────────────────────────────────
export default function InvoicesScreen() {
  const colors  = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();

  const [search, setSearch]         = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [allSales, setAllSales]     = useState<import('@/types').Sale[]>([]);
  const [period, setPeriod]         = useState<'week' | 'month' | '3months' | 'all'>('month');
  const debounced = useDebounce(search, 300);

  const loadSales = async () => {
    try {
      const res = await salesApiService.getAll({ pageSize: 500 });
      setAllSales(res.items);
    } catch { /* API failed */ }
  };

  React.useEffect(() => { loadSales(); }, []);

  // Date filter
  const periodStart = useMemo(() => {
    const now = new Date();
    if (period === 'week')    { const d = new Date(now); d.setDate(d.getDate() - 7);   return d; }
    if (period === 'month')   { const d = new Date(now); d.setMonth(d.getMonth() - 1); return d; }
    if (period === '3months') { const d = new Date(now); d.setMonth(d.getMonth() - 3); return d; }
    return null; // 'all'
  }, [period]);

  const filtered = useMemo(() => {
    return allSales.filter((s) => {
      const matchSearch = !debounced ||
        s.invoiceNumber.toLowerCase().includes(debounced.toLowerCase()) ||
        (s.customerName ?? '').includes(debounced);
      const matchPeriod = !periodStart || new Date(s.createdAt) >= periodStart;
      return matchSearch && matchPeriod;
    });
  }, [debounced, allSales, periodStart]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSales().finally(() => setRefreshing(false));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="الفواتير" showBack />

      {/* Search */}
      <View style={{
        backgroundColor:   colors.surface,
        paddingHorizontal: spacing[4],
        paddingVertical:   spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
      }}>
        <SearchInput
          value={search}
          onChangeText={(v) => setSearch(v)}
          placeholder="بحث برقم الفاتورة أو اسم العميل..."
        />
      </View>

      {/* Period filter */}
      <View style={{
        flexDirection:    'row',
        backgroundColor:  colors.surfaceMuted,
        marginHorizontal: spacing[4],
        marginBottom:     spacing[2],
        borderRadius:     componentRadius.buttonSm,
        padding:          3,
      }}>
        {([
          { key: 'week',    label: 'أسبوع' },
          { key: 'month',   label: 'شهر'   },
          { key: '3months', label: '3 أشهر' },
          { key: 'all',     label: 'الكل'  },
        ] as const).map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            onPress={() => setPeriod(key)}
            style={{
              flex:            1,
              alignItems:      'center',
              paddingVertical: spacing[2],
              borderRadius:    componentRadius.buttonSm - 2,
              backgroundColor: period === key ? colors.primary : 'transparent',
            }}
          >
            <Text style={[textStyles.labelSmall, {
              color: period === key ? colors.primaryContrast : colors.textSecondary,
            }]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats strip */}
      <StatsStrip sales={filtered} />

      {/* Summary bar */}
      <SummaryBar total={allSales.length} filtered={filtered.length} />

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="لا توجد فواتير"
          message="لا توجد نتائج مطابقة للبحث"
          actionLabel="مسح البحث"
          onAction={() => setSearch('')}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{
            padding:       spacing[4],
            gap:           spacing[2],
            paddingBottom: insets.bottom + spacing[6],
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item }) => (
            <InvoiceRow
              sale={item}
              onPress={() => router.push(`/invoices/${item.id}` as any)}
            />
          )}
        />
      )}
    </View>
  );
}
