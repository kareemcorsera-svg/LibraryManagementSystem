/**
 * Inventory Screen — تتبع المخزون وسجل الحركات
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, FlatList, ScrollView,
  TouchableOpacity, RefreshControl, Dimensions, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons }          from '@expo/vector-icons';
import Animated              from 'react-native-reanimated';
import { Header }            from '@/components/ui/Header';
import { SearchInput }       from '@/components/ui/SearchInput';
import { Card }              from '@/components/ui/Card';
import { Badge }             from '@/components/ui/Badge';
import { StatCard }          from '@/components/ui/StatCard';
import { EmptyState }        from '@/components/ui/EmptyState';
import { BottomSheet }       from '@/components/ui/BottomSheet';
import { Button }            from '@/components/ui/Button';
import { SectionTitle }      from '@/components/ui/SectionTitle';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { componentRadius }   from '@/theme/radius';
import { shadows }           from '@/theme/shadows';
import { useSlideUp, useStaggerItem } from '@/utils/animations';
import { useDebounce }       from '@/hooks/useDebounce';
import { formatCurrency, formatRelativeTime, getStockStatus, getStockStatusConfig } from '@/utils';

import { inventoryApiService } from '@/services/inventory.service';
import type { Product, InventoryLog } from '@/types';
import { useAppTheme } from '@/theme/themeContext';
import { notifyLowStock } from '@/store/notificationStore';

const { width: W } = Dimensions.get('window');

type Tab = 'products' | 'logs';

// ── Log type config ───────────────────────────────────────────
function getLogTypeConfig(colors: ReturnType<typeof useAppTheme>) {
  return {
    add:      { label: 'إضافة',    color: colors.success,  bg: colors.successLight,  icon: 'add-circle-outline' },
    remove:   { label: 'سحب',     color: colors.error,    bg: colors.errorLight,    icon: 'remove-circle-outline' },
    adjust:   { label: 'تعديل',   color: colors.warning,  bg: colors.warningLight,  icon: 'create-outline' },
    transfer: { label: 'نقل',     color: colors.info,     bg: colors.infoLight,     icon: 'swap-horizontal-outline' },
  } as const;
}

// ── Inventory product row ─────────────────────────────────────
function InventoryProductRow({
  product,
  index,
  onAdjust,
}: {
  product: Product;
  index:   number;
  onAdjust: (p: Product) => void;
}) {
  const colors      = useAppTheme();
  const animStyle   = useStaggerItem(index, 40);
  const stockStatus = getStockStatus(product.stock, product.minStock);
  const stockCfg    = getStockStatusConfig(colors)[stockStatus];
  const fillPct     = Math.min(100, (product.stock / Math.max(product.minStock * 3, product.stock, 1)) * 100);

  return (
    <Animated.View style={animStyle}>
      <Card style={{ gap: spacing[3] }}>
        {/* Top */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
            <TouchableOpacity
              onPress={() => onAdjust(product)}
              style={{
                paddingHorizontal: spacing[3],
                paddingVertical:   spacing[1.5],
                borderRadius:      componentRadius.buttonSm,
                backgroundColor:   colors.primaryLight,
                flexDirection:     'row',
                alignItems:        'center',
                gap:               spacing[1],
              }}
            >
              <Ionicons name="create-outline" size={14} color={colors.primary} />
              <Text style={[textStyles.labelSmall, { color: colors.primary }]}>تعديل</Text>
            </TouchableOpacity>
            <View style={{
              backgroundColor: stockCfg.bgColor,
              borderRadius:    componentRadius.full,
              paddingHorizontal: spacing[2],
              paddingVertical:  2,
            }}>
              <Text style={[textStyles.labelSmall, { color: stockCfg.color }]}>
                {stockCfg.label}
              </Text>
            </View>
          </View>

          <View style={{ alignItems: 'flex-end', gap: 3 }}>
            <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]} numberOfLines={1}>
              {product.name}
            </Text>
            <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
              {product.sku} · {product.categoryName}
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={{ gap: spacing[1.5] }}>
          <View style={{
            height:          8,
            borderRadius:    4,
            backgroundColor: colors.surfaceMuted,
            overflow:        'hidden',
          }}>
            <View style={{
              width:           `${fillPct}%`,
              height:          '100%',
              borderRadius:    4,
              backgroundColor: stockStatus === 'in_stock' ? colors.success
                : stockStatus === 'low_stock' ? colors.warning
                : colors.error,
            }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
              الحد الأدنى: {product.minStock} {product.unit}
            </Text>
            <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
              {product.stock} {product.unit}
            </Text>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}

// ── Log row ───────────────────────────────────────────────────
function LogRow({ log, index }: { log: InventoryLog; index: number }) {
  const colors    = useAppTheme();
  const animStyle = useStaggerItem(index, 40);
  const cfg       = getLogTypeConfig(colors)[log.type];
  const isAdd     = log.type === 'add';

  return (
    <Animated.View style={animStyle}>
      <View style={{
        flexDirection:   'row',
        alignItems:      'center',
        backgroundColor: colors.surface,
        borderRadius:    componentRadius.cardSm,
        padding:         spacing[3],
        gap:             spacing[3],
        ...shadows.card,
      }}>
        {/* Icon */}
        <View style={{
          width:           40,
          height:          40,
          borderRadius:    componentRadius.md,
          backgroundColor: cfg.bg,
          alignItems:      'center',
          justifyContent:  'center',
        }}>
          <Ionicons name={cfg.icon as any} size={20} color={cfg.color} />
        </View>

        {/* Info */}
        <View style={{ flex: 1, alignItems: 'flex-end', gap: 3 }}>
          <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]} numberOfLines={1}>
            {log.productName}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
            {log.reason ?? 'بدون سبب'} · {log.performedBy}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
            {formatRelativeTime(log.createdAt)}
          </Text>
        </View>

        {/* Quantity delta */}
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={[textStyles.labelLarge, {
            color: log.type === 'add' ? colors.success : log.type === 'remove' ? colors.error : colors.warning,
          }]}>
            {log.type === 'add' ? '+' : log.type === 'remove' ? '-' : '±'}{Math.abs(log.quantity)}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
            {log.previousStock} → {log.newStock}
          </Text>
          <View style={{
            backgroundColor: cfg.bg,
            borderRadius:    componentRadius.full,
            paddingHorizontal: spacing[1.5],
            paddingVertical:  1,
          }}>
            <Text style={[textStyles.labelSmall, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

// ── Adjust Sheet ──────────────────────────────────────────────
function AdjustSheet({
  product,
  visible,
  onClose,
  onSubmit,
}: {
  product: Product | null;
  visible: boolean;
  onClose: () => void;
  onSubmit: (type: 'add' | 'remove' | 'adjust', qty: number, product: Product) => Promise<void>;
}) {
  const colors        = useAppTheme();
  const [type, setType]   = useState<'add' | 'remove' | 'adjust'>('add');
  const [qty, setQty]     = useState(0);
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const handleSubmit = async () => {
    if (qty === 0) return;

    // Client-side validation: cannot remove more than current stock
    if (type === 'remove' && qty > product.stock) {
      Alert.alert(
        'خطأ',
        `لا يمكن سحب ${qty} قطعة\nالمخزون الحالي ${product.stock} قطعة فقط`
      );
      return;
    }

    setLoading(true);
    try {
      await onSubmit(type, qty, product);
      setQty(0);
      setType('add');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="تعديل المخزون">
      <View style={{ gap: spacing[4] }}>
        {/* Product info */}
        <View style={{
          backgroundColor: colors.surfaceSubtle,
          borderRadius:    componentRadius.buttonSm,
          padding:         spacing[3],
          alignItems:      'flex-end',
          gap:             spacing[1],
        }}>
          <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>{product.name}</Text>
          <Text style={[textStyles.caption, { color: colors.textSecondary }]}>
            المخزون الحالي: {product.stock} {product.unit}
          </Text>
        </View>

        {/* Operation type */}
        <View style={{ gap: spacing[2] }}>
          <Text style={[textStyles.labelMedium, { color: colors.textSecondary, textAlign: 'right' }]}>
            نوع العملية
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing[2] }}>
            {(['add', 'remove', 'adjust'] as const).map((t) => {
              const cfg = getLogTypeConfig(colors)[t];
              const selected = type === t;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setType(t)}
                  style={{
                    flex:            1,
                    paddingVertical: spacing[2.5],
                    borderRadius:    componentRadius.buttonSm,
                    alignItems:      'center',
                    gap:             spacing[1],
                    backgroundColor: selected ? cfg.bg : colors.surfaceMuted,
                    borderWidth:     1.5,
                    borderColor:     selected ? cfg.color : 'transparent',
                  }}
                >
                  <Ionicons name={cfg.icon as any} size={18} color={selected ? cfg.color : colors.textTertiary} />
                  <Text style={[textStyles.labelSmall, { color: selected ? cfg.color : colors.textTertiary }]}>
                    {cfg.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Quantity */}
        <View style={{ gap: spacing[2] }}>
          <Text style={[textStyles.labelMedium, { color: colors.textSecondary, textAlign: 'right' }]}>
            الكمية
          </Text>
          <View style={{
            flexDirection:  'row',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            spacing[4],
          }}>
            <TouchableOpacity
              onPress={() => setQty((q) => Math.max(0, q - 1))}
              style={{
                width:  44, height: 44, borderRadius: 22,
                backgroundColor: colors.surfaceMuted,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Ionicons name="remove" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
            <Text style={[textStyles.displayMedium, { color: colors.textPrimary, minWidth: 60, textAlign: 'center' }]}>
              {qty}
            </Text>
            <TouchableOpacity
              onPress={() => setQty((q) => q + 1)}
              style={{
                width:  44, height: 44, borderRadius: 22,
                backgroundColor: colors.primaryLight,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Ionicons name="add" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <Button
          label="تأكيد التعديل"
          onPress={handleSubmit}
          variant="primary"
          fullWidth
          loading={loading}
          disabled={qty === 0}
          icon={<Ionicons name="checkmark-circle-outline" size={18} color={colors.primaryContrast} />}
        />
      </View>
    </BottomSheet>
  );
}

// ── Main Screen ───────────────────────────────────────────────
export default function InventoryScreen() {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab]                     = useState<Tab>('products');
  const [search, setSearch]               = useState('');
  const [refreshing, setRefreshing]       = useState(false);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [adjustVisible, setAdjustVisible] = useState(false);
  const [allProducts, setAllProducts] = useState<import('@/types').Product[]>([]);
  const [allLogs, setAllLogs]         = useState<import('@/types').InventoryLog[]>([]);
  const [logFilter, setLogFilter]     = useState<'all' | 'manual' | 'sale'>('manual');

  const debouncedSearch = useDebounce(search, 300);

  const loadData = async () => {
    try {
      const [prodRes, logRes] = await Promise.all([
        inventoryApiService.getProducts({ search: debouncedSearch }),
        inventoryApiService.getLogs({ pageSize: 50 }),
      ]);
      if (prodRes.items?.length) setAllProducts(prodRes.items);
      if (logRes.items?.length)  setAllLogs(logRes.items.map((l: any) => ({
        id: l.logId.toString(), productId: l.productId.toString(),
        productName: l.productName, type: l.type, quantity: l.quantity,
        previousStock: l.previousStock, newStock: l.newStock,
        reason: l.reason, performedBy: l.performedBy, createdAt: l.createdAt,
      })));
    } catch { /* API failed — list stays empty */ }
  };

  useEffect(() => { loadData(); }, [debouncedSearch]);

  const filteredProducts = useMemo(() =>
    allProducts.filter((p) =>
      !debouncedSearch ||
      p.name.includes(debouncedSearch) ||
      p.sku.toLowerCase().includes(debouncedSearch.toLowerCase())
    ), [debouncedSearch, allProducts]);

  const filteredLogs = useMemo(() => {
    return allLogs.filter((l) => {
      const matchSearch = !debouncedSearch || l.productName.includes(debouncedSearch);
      const reason = l.reason ?? '';
      const matchFilter =
        logFilter === 'all'    ? true :
        logFilter === 'manual' ? reason.toLowerCase().includes('manual') :
        /* sale */               reason.toLowerCase().includes('sale') || reason.toLowerCase().includes('inv-');
      // Filter garbled text — valid reasons are ASCII or contain Arabic letters without encoding artifacts
      const isGarbled = /[\x80-\xBF]/.test(reason) ||
                        (reason.length > 5 && !/[\u0600-\u06FF\w\s\-–—]/.test(reason));
      return matchSearch && matchFilter && !isGarbled;
    });
  }, [debouncedSearch, allLogs, logFilter]);

  const lowStockCount  = allProducts.filter((p) => getStockStatus(p.stock, p.minStock) === 'low_stock').length;
  const outStockCount  = allProducts.filter((p) => getStockStatus(p.stock, p.minStock) === 'out_of_stock').length;
  const totalValue     = allProducts.reduce((s, p) => s + p.stock * (p.costPrice ?? 0), 0);

  const kpiAnim    = useSlideUp(0);
  const tabAnim    = useSlideUp(100);
  const contentAnim = useSlideUp(180);

  function openAdjust(product: Product) {
    setAdjustProduct(product);
    setAdjustVisible(true);
  }

  const handleAdjustSubmit = async (type: 'add' | 'remove' | 'adjust', qty: number, product: Product) => {
    try {
      const productId = parseInt(product.id);
      if (!productId || isNaN(productId)) {
        throw new Error('معرّف المنتج غير صحيح — يرجى إعادة تحميل الصفحة');
      }
      await inventoryApiService.adjustStock({
        productId,
        type,
        quantity: qty,
        reason: `Manual adjustment — ${type === 'add' ? 'Add' : type === 'remove' ? 'Remove' : 'Adjust'}`,
      });

      // Reload data first to get updated stock
      await loadData();

      // Check new stock and notify if low
      const updatedProducts = await inventoryApiService.getProducts({});
      const updated = updatedProducts.items?.find((p: any) => p.productId === productId || p.id === product.id);
      if (updated) {
        const newStock = updated.stock ?? 0;
        const minStock = updated.minStock ?? product.minStock;
        if (newStock <= minStock) {
          notifyLowStock(product.name, newStock, minStock);
        }
      }

      setAdjustVisible(false);
    } catch (error: any) {
      console.error('Adjust stock error:', error);
      Alert.alert('خطأ', error?.response?.data?.message || error?.message || 'فشل في تعديل المخزون');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="إدارة المخزون" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {/* ── KPI strip ──────────────────────────────────── */}
        <Animated.View style={[kpiAnim, {
          flexDirection:    'row',
          gap:              spacing[3],
          padding:          spacing[4],
          paddingBottom:    spacing[2],
        }]}>
          <View style={{ flex: 1 }}>
            <StatCard
              title="منخفض المخزون"
              value={lowStockCount}
              icon="warning-outline"
              variant="warning"
              delay={0}
            />
          </View>
          <View style={{ flex: 1 }}>
            <StatCard
              title="نفد المخزون"
              value={outStockCount}
              icon="close-circle-outline"
              variant="error"
              delay={60}
            />
          </View>
          <View style={{ flex: 1 }}>
            <StatCard
              title="قيمة المخزون"
              value={formatCurrency(totalValue).split(' ')[0]}
              icon="cube-outline"
              variant="default"
              delay={120}
            />
          </View>
        </Animated.View>

        {/* ── Search ─────────────────────────────────────── */}
        <View style={{ paddingHorizontal: spacing[4], paddingBottom: spacing[3] }}>
          <SearchInput
            value={search}
            onChangeText={setSearch}
            placeholder="ابحث عن منتج..."
          />
        </View>

        {/* ── Tabs ───────────────────────────────────────── */}
        <Animated.View style={[tabAnim, {
          flexDirection:    'row',
          marginHorizontal: spacing[4],
          backgroundColor:  colors.surfaceMuted,
          borderRadius:     componentRadius.buttonSm,
          padding:          3,
          marginBottom:     spacing[3],
        }]}>
          {([
            { key: 'products', label: 'المنتجات',   icon: 'cube-outline' },
            { key: 'logs',     label: 'سجل الحركات', icon: 'time-outline' },
          ] as const).map(({ key, label, icon }) => (
            <TouchableOpacity
              key={key}
              onPress={() => setTab(key)}
              style={{
                flex:            1,
                flexDirection:   'row',
                alignItems:      'center',
                justifyContent:  'center',
                gap:             spacing[1.5],
                paddingVertical: spacing[2.5],
                borderRadius:    componentRadius.buttonSm - 2,
                backgroundColor: tab === key ? colors.surface : 'transparent',
                ...( tab === key ? shadows.xs : {}),
              }}
            >
              <Ionicons
                name={icon as any}
                size={16}
                color={tab === key ? colors.primary : colors.textTertiary}
              />
              <Text style={[
                textStyles.labelMedium,
                { color: tab === key ? colors.primary : colors.textTertiary },
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* ── Content ────────────────────────────────────── */}
        <Animated.View style={[contentAnim, { paddingHorizontal: spacing[4], gap: spacing[2] }]}>
          {tab === 'products' ? (
            filteredProducts.length === 0 ? (
              <EmptyState icon="cube-outline" title="لا توجد منتجات" />
            ) : (
              filteredProducts.map((p, i) => (
                <InventoryProductRow
                  key={p.id}
                  product={p}
                  index={i}
                  onAdjust={openAdjust}
                />
              ))
            )
          ) : (
            <>
              {/* Log filter pills */}
              <View style={{ flexDirection: 'row', gap: spacing[2], marginBottom: spacing[1] }}>
                {([
                  { key: 'manual', label: 'يدوي فقط' },
                  { key: 'all',    label: 'الكل'      },
                  { key: 'sale',   label: 'مبيعات'    },
                ] as const).map(({ key, label }) => (
                  <TouchableOpacity
                    key={key}
                    onPress={() => setLogFilter(key)}
                    style={{
                      paddingHorizontal: spacing[3],
                      paddingVertical:   spacing[1],
                      borderRadius:      componentRadius.full,
                      backgroundColor:   logFilter === key ? colors.primary : colors.surfaceElevated,
                      borderWidth:       1,
                      borderColor:       logFilter === key ? colors.primary : colors.borderStrong,
                    }}
                  >
                    <Text style={[textStyles.labelSmall, { color: logFilter === key ? colors.primaryContrast : colors.textPrimary }]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {filteredLogs.length === 0 ? (
                <EmptyState icon="time-outline" title="لا توجد سجلات" />
              ) : (
                filteredLogs.map((log, i) => (
                  <LogRow key={log.id} log={log} index={i} />
                ))
              )}
            </>
          )}
        </Animated.View>
      </ScrollView>

      {/* Adjust sheet */}
      <AdjustSheet
        product={adjustProduct}
        visible={adjustVisible}
        onClose={() => setAdjustVisible(false)}
        onSubmit={handleAdjustSubmit}
      />
    </View>
  );
}
