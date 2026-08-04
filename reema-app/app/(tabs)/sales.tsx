/**
 * Sales / POS Screen — نقطة البيع
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, FlatList,
  TouchableOpacity, TextInput, Dimensions, Alert,
} from 'react-native';
import { useRouter }         from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect }    from 'expo-router';
import { Header }            from '@/components/ui/Header';
import { Button }            from '@/components/ui/Button';
import { Badge }             from '@/components/ui/Badge';
import { Modal }             from '@/components/ui/Modal';
import { SearchInput }       from '@/components/ui/SearchInput';
import { ProductCard }       from '@/components/cards/ProductCard';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { componentRadius }   from '@/theme/radius';
import { shadows }           from '@/theme/shadows';
import { useCartStore }      from '@/store/cartStore';
import { useAuthStore }      from '@/store/authStore';
import { useDebounce }       from '@/hooks/useDebounce';
import { formatCurrency }    from '@/utils';

import { productsApiService }  from '@/services/products.service';
import { salesApiService }     from '@/services/sales.service';
import { customersApiService } from '@/services/customers.service';
import { notifyLowStock }      from '@/store/notificationStore';
import { TAX_RATE }          from '@/constants';
import type { CartItem }     from '@/types';
import { useAppTheme }       from '@/theme/themeContext';

const { height: SCREEN_H } = Dimensions.get('window');

// ── Cart item row ─────────────────────────────────────────────
function CartRow({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCartStore();
  const colors = useAppTheme();

  return (
    <View style={{
      flexDirection:  'row',
      alignItems:     'center',
      paddingVertical: spacing[2.5],
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
      gap:             spacing[2],
    }}>
      {/* Product name */}
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]} numberOfLines={1}>
          {item.product.name}
        </Text>
        <Text style={[textStyles.caption, { color: colors.primary }]}>
          {formatCurrency(item.unitPrice)}
        </Text>
      </View>

      {/* Quantity controls */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
        <TouchableOpacity
          onPress={() => removeItem(item.product.id)}
          hitSlop={4}
          style={{
            width: 26, height: 26, borderRadius: 13,
            backgroundColor: colors.errorLight,
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Ionicons name="trash-outline" size={12} color={colors.error} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
          style={{
            width: 26, height: 26, borderRadius: 6,
            borderWidth: 1, borderColor: colors.border,
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Ionicons name="remove" size={14} color={colors.textSecondary} />
        </TouchableOpacity>
        <Text style={[textStyles.labelLarge, { minWidth: 24, textAlign: 'center', color: colors.textPrimary }]}>
          {item.quantity}
        </Text>
        <TouchableOpacity
          onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
          style={{
            width: 26, height: 26, borderRadius: 6,
            backgroundColor: colors.primaryLight,
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Ionicons name="add" size={14} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Total */}
      <Text style={[textStyles.labelMedium, { color: colors.textPrimary, minWidth: 64, textAlign: 'left' }]}>
        {formatCurrency(item.unitPrice * item.quantity)}
      </Text>
    </View>
  );
}

export default function SalesScreen() {
  const colors = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const { user } = useAuthStore();
  const [allProducts, setAllProducts] = useState<import('@/types').Product[]>([]);

  const {
    items, discount, paymentMethod, customerId, customerName,
    addItem, clearCart, setDiscount, setPaymentMethod, setCustomer,
    getSubtotal, getTaxAmount, getTotal, getItemCount,
  } = useCartStore();

  const [search, setSearch]           = useState('');
  const [discountInput, setDiscountInput] = useState('');
  const [confirmOpen, setConfirmOpen]  = useState(false);
  const [cartOpen, setCartOpen]        = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false);
  const [allCustomers, setAllCustomers] = useState<{ id: string; name: string; phone?: string }[]>([]);

  const debouncedSearch = useDebounce(search, 250);

  // Load products & customers from API — reload on every focus
  const loadProductsAndCustomers = () => {
    productsApiService.getAll({ pageSize: 200 })
      .then(res => { setAllProducts(res.items); })
      .catch(() => {});
    customersApiService.getAll({ pageSize: 500 })
      .then(res => { setAllCustomers(res.items.map((c: any) => ({ id: c.id, name: c.name, phone: c.phone }))); })
      .catch(() => {});
  };

  useFocusEffect(
    useCallback(() => {
      loadProductsAndCustomers();
    }, [])
  );

  const filtered = useMemo(() =>
    allProducts.filter((p) =>
      p.isActive && p.stock > 0 &&
      (!debouncedSearch ||
        p.name.includes(debouncedSearch) ||
        p.sku.toLowerCase().includes(debouncedSearch.toLowerCase()))
    ), [debouncedSearch, allProducts]);

  const subtotal   = getSubtotal();
  const taxAmount  = getTaxAmount();
  const total      = getTotal();
  const itemCount  = getItemCount();

  async function handleCheckout() {
    if (items.length === 0) return;
    setCartOpen(false);
    setConfirmOpen(true);
  }

  async function completeCheckout() {
    try {
      const sale = await salesApiService.create({
        employeeId:   user ? parseInt(user.id) : 1,
        employeeName: user?.name ?? 'كاشير',
        customerId:   customerId ? parseInt(customerId) : undefined,
        customerName: customerName ?? undefined,
        items: items.map(i => ({
          productId: parseInt(i.product.id),
          quantity:  i.quantity,
          unitPrice: i.unitPrice,
          discount:  0,
        })),
        discount:      discount,
        paymentMethod: paymentMethod,
        taxRate:       0.15,
      });
      // ✅ Only clear cart on SUCCESS
      clearCart();
      setDiscountInput('');
      setConfirmOpen(false);

      // Check if any sold items now have low/zero stock
      sale.items.forEach((item: any) => {
        const product = allProducts.find(p => p.id === item.productId?.toString());
        if (product) {
          const newStock = product.stock - item.quantity;
          if (newStock <= product.minStock) {
            notifyLowStock(product.name, Math.max(0, newStock), product.minStock);
          }
        }
      });

      // Show success message then navigate to invoice
      Alert.alert(
        '✅ تم البيع بنجاح',
        `فاتورة #${sale.invoiceNumber}\nالإجمالي: ${sale.total.toLocaleString('ar-SY')} ل.س`,
        [
          { text: 'مشاركة الفاتورة', onPress: () => router.push(`/invoices/${sale.id}` as any) },
          { text: 'إغلاق', style: 'cancel' },
        ]
      );
    } catch (error: any) {
      // ✅ Keep cart intact on failure — show error
      setConfirmOpen(false);
      const msg = error?.response?.data?.message || error?.message || 'فشل في إتمام البيع';
      Alert.alert('خطأ في البيع', msg, [{ text: 'حسناً' }]);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="نقطة البيع" />

      {/* Search */}
      <View style={{
        backgroundColor:  colors.surface,
        paddingHorizontal: spacing[4],
        paddingVertical:   spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
      }}>
        <SearchInput
          value={search}
          onChangeText={setSearch}
          placeholder="ابحث أو أدخل الباركود..."
        />
      </View>

      {/* Products grid */}
      <FlatList
        key="sales-grid"
        data={filtered}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={{ gap: spacing[3] }}
        contentContainerStyle={{
          padding:      spacing[3],
          gap:          spacing[3],
          paddingBottom: insets.bottom + 100,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <ProductCard
            product={item}
            layout="grid"
            index={index}
            onAddToCart={() => addItem(item)}
          />
        )}
      />

      {/* Floating cart button */}
      {itemCount > 0 && (
        <TouchableOpacity
          onPress={() => setCartOpen(true)}
          style={{
            position:        'absolute',
            bottom:          insets.bottom + spacing[5],
            left:            spacing[4],
            right:           spacing[4],
            backgroundColor: colors.primary,
            borderRadius:    componentRadius.button,
            flexDirection:   'row',
            alignItems:      'center',
            justifyContent:  'space-between',
            paddingHorizontal: spacing[5],
            paddingVertical:   spacing[4],
            ...shadows.primary,
          }}
        >
          <Text style={[textStyles.labelLarge, { color: colors.primaryContrast }]}>
            {formatCurrency(total)}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
            <View style={{
              backgroundColor: 'rgba(255,255,255,0.25)',
              borderRadius:    99,
              paddingHorizontal: spacing[2],
              paddingVertical: 2,
            }}>
              <Text style={[textStyles.labelSmall, { color: colors.primaryContrast }]}>
                {itemCount}
              </Text>
            </View>
            <Ionicons name="cart-outline" size={22} color={colors.primaryContrast} />
            <Text style={[textStyles.labelLarge, { color: colors.primaryContrast }]}>
              عرض السلة
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {/* ── Barcode FAB — bottom right, easy to reach ──────── */}
      <TouchableOpacity
        onPress={() => router.push('/barcode-scanner' as any)}
        style={{
          position:        'absolute',
          bottom:          itemCount > 0
                             ? insets.bottom + spacing[5] + 72  // above cart bar
                             : insets.bottom + spacing[5],
          right:           spacing[5],
          width:           48,
          height:          48,
          borderRadius:    24,
          backgroundColor: colors.secondary,
          alignItems:      'center',
          justifyContent:  'center',
          ...shadows.sm,
        }}
      >
        <Ionicons name="barcode-outline" size={22} color={colors.secondaryContrast} />
      </TouchableOpacity>

      {/* ── Cart bottom sheet ──────────────────────────────── */}
      <Modal
        visible={cartOpen}
        onClose={() => setCartOpen(false)}
        title="سلة المشتريات"
        size="lg"
        scrollable
      >
        {items.length === 0 ? (
          <View style={{ padding: spacing[8], alignItems: 'center' }}>
            <Ionicons name="cart-outline" size={48} color={colors.textTertiary} />
            <Text style={[textStyles.bodyMedium, { color: colors.textTertiary, marginTop: spacing[2] }]}>
              السلة فارغة
            </Text>
          </View>
        ) : (
          <View style={{ gap: spacing[4] }}>
            {/* Items */}
            {items.map((item) => <CartRow key={item.product.id} item={item} />)}

            {/* Customer picker */}
            <View style={{
              flexDirection:   'row',
              alignItems:      'center',
              justifyContent:  'space-between',
              backgroundColor: colors.surfaceSubtle,
              borderRadius:    componentRadius.buttonSm,
              paddingHorizontal: spacing[3],
              paddingVertical:   spacing[2.5],
            }}>
              <TouchableOpacity
                onPress={() => {
                  if (customerId) {
                    setCustomer(null, null);
                  } else {
                    setCustomerPickerOpen(true);
                  }
                }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}
              >
                {customerId ? (
                  <>
                    <Ionicons name="close-circle" size={16} color={colors.error} />
                    <Text style={[textStyles.labelSmall, { color: colors.error }]}>إزالة</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="person-add-outline" size={16} color={colors.primary} />
                    <Text style={[textStyles.labelSmall, { color: colors.primary }]}>اختيار عميل</Text>
                  </>
                )}
              </TouchableOpacity>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[textStyles.labelSmall, { color: colors.textTertiary }]}>العميل</Text>
                <Text style={[textStyles.labelMedium, { color: customerId ? colors.textPrimary : colors.textTertiary }]}>
                  {customerName ?? 'عميل نقدي'}
                </Text>
              </View>
              <Ionicons name="people-outline" size={18} color={colors.textTertiary} />
            </View>

            {/* Discount */}
            <View style={{
              flexDirection: 'row',
              alignItems:    'center',
              gap:           spacing[2],
              backgroundColor: colors.surfaceSubtle,
              borderRadius:  componentRadius.buttonSm,
              paddingHorizontal: spacing[3],
              paddingVertical: spacing[2],
            }}>
              <TextInput
                value={discountInput}
                onChangeText={(v) => { setDiscountInput(v); setDiscount(Number(v) || 0); }}
                keyboardType="numeric"
                placeholder="0"
                style={[textStyles.labelLarge, { color: colors.textPrimary, minWidth: 60, textAlign: 'center' }]}
                placeholderTextColor={colors.textTertiary}
              />
              <Text style={[textStyles.bodySmall, { color: colors.textSecondary, flex: 1, textAlign: 'right' }]}>
                خصم إجمالي (ل.س)
              </Text>
              <Ionicons name="pricetag-outline" size={18} color={colors.textTertiary} />
            </View>

            {/* Totals */}
            <View style={{ gap: spacing[2] }}>
              {[
                { label: 'المجموع الفرعي', value: formatCurrency(subtotal) },
                { label: `ضريبة (${(TAX_RATE * 100).toFixed(0)}%)`, value: formatCurrency(taxAmount) },
                ...(discount > 0 ? [{ label: 'الخصم', value: `-${formatCurrency(discount)}` }] : []),
              ].map(({ label, value }) => (
                <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{value}</Text>
                  <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{label}</Text>
                </View>
              ))}
              <View style={{
                flexDirection:    'row',
                justifyContent:   'space-between',
                paddingTop:       spacing[2],
                borderTopWidth:   2,
                borderTopColor:   colors.primary,
              }}>
                <Text style={[textStyles.h3, { color: colors.primary }]}>{formatCurrency(total)}</Text>
                <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>الإجمالي</Text>
              </View>
            </View>

            {/* Payment method */}
            <View style={{ flexDirection: 'row', gap: spacing[2] }}>
              {(['cash', 'card', 'transfer'] as const).map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setPaymentMethod(m)}
                  style={{
                    flex:            1,
                    paddingVertical: spacing[2.5],
                    borderRadius:    componentRadius.buttonSm,
                    alignItems:      'center',
                    borderWidth:     1.5,
                    borderColor:     paymentMethod === m ? colors.primary : colors.border,
                    backgroundColor: paymentMethod === m ? colors.primaryLight : 'transparent',
                  }}
                >
                  <Text style={[
                    textStyles.labelSmall,
                    { color: paymentMethod === m ? colors.primary : colors.textSecondary },
                  ]}>
                    {m === 'cash' ? 'نقداً' : m === 'card' ? 'بطاقة' : 'تحويل'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button
              label="إتمام البيع"
              onPress={handleCheckout}
              variant="primary"
              size="lg"
              fullWidth
              icon={<Ionicons name="checkmark-circle-outline" size={20} color={colors.primaryContrast} />}
            />

            <Button
              label="تفريغ السلة"
              onPress={() => { clearCart(); setDiscountInput(''); setCartOpen(false); }}
              variant="ghost"
              size="sm"
              fullWidth
            />
          </View>
        )}
      </Modal>

      {/* ── Confirm modal ──────────────────────────────────── */}
      <Modal
        visible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="تأكيد عملية البيع"
        size="sm"
      >
        <View style={{ gap: spacing[4] }}>
          <Text style={[textStyles.bodyMedium, { color: colors.textSecondary, textAlign: 'right' }]}>
            هل تريد إتمام عملية البيع بقيمة{' '}
            <Text style={{ color: colors.primary, fontWeight: 'bold' }}>{formatCurrency(total)}</Text>؟
          </Text>

          <View style={{
            backgroundColor: colors.surfaceSubtle,
            borderRadius:    componentRadius.buttonSm,
            padding:         spacing[3],
            gap:             spacing[2],
          }}>
            {[
              { label: 'عدد الأصناف',   value: `${items.length}` },
              { label: 'الكمية الكلية', value: `${itemCount}` },
              { label: 'طريقة الدفع',   value: paymentMethod === 'cash' ? 'نقداً' : paymentMethod === 'card' ? 'بطاقة' : 'تحويل' },
            ].map(({ label, value }) => (
              <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>{value}</Text>
                <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{label}</Text>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <Button label="إلغاء"  onPress={() => setConfirmOpen(false)} variant="outline"  style={{ flex: 1 }} />
            <Button label="تأكيد وطباعة" onPress={completeCheckout} variant="primary" style={{ flex: 2 }} />
          </View>
        </View>
      </Modal>

      {/* ── Customer Picker Modal ──────────────────────────── */}
      <Modal
        visible={customerPickerOpen}
        onClose={() => { setCustomerPickerOpen(false); setCustomerSearch(''); }}
        title="اختيار عميل"
        size="md"
        scrollable
      >
        <View style={{ gap: spacing[3] }}>
          {/* Search */}
          <SearchInput
            value={customerSearch}
            onChangeText={setCustomerSearch}
            placeholder="ابحث باسم العميل أو رقم الهاتف..."
          />
          {/* List */}
          {allCustomers
            .filter((c) => {
              const q = customerSearch.toLowerCase();
              return !q || c.name.toLowerCase().includes(q) || c.phone?.includes(q);
            })
            .slice(0, 20)
            .map((c) => (
              <TouchableOpacity
                key={c.id}
                onPress={() => {
                  setCustomer(c.id, c.name);
                  setCustomerPickerOpen(false);
                  setCustomerSearch('');
                }}
                style={{
                  flexDirection:   'row',
                  alignItems:      'center',
                  justifyContent:  'space-between',
                  paddingVertical: spacing[3],
                  paddingHorizontal: spacing[2],
                  borderRadius:    componentRadius.buttonSm,
                  backgroundColor: customerId === c.id ? colors.primaryLight : 'transparent',
                  borderWidth:     customerId === c.id ? 1 : 0,
                  borderColor:     colors.primary,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                  {customerId === c.id && <Ionicons name="checkmark-circle" size={18} color={colors.primary} />}
                </View>
                <View style={{ alignItems: 'flex-end', flex: 1 }}>
                  <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>{c.name}</Text>
                  {c.phone && <Text style={[textStyles.caption, { color: colors.textTertiary }]}>{c.phone}</Text>}
                </View>
                <Ionicons name="person-outline" size={18} color={colors.textTertiary} style={{ marginRight: spacing[1] }} />
              </TouchableOpacity>
            ))
          }
          {allCustomers.length === 0 && (
            <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'center', paddingVertical: spacing[4] }]}>
              لا يوجد عملاء
            </Text>
          )}
        </View>
      </Modal>
    </View>
  );
}
