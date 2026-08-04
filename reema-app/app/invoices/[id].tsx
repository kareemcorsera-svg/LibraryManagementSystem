import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter }  from 'expo-router';
import { useSafeAreaInsets }     from 'react-native-safe-area-context';
import { Header }     from '@/components/ui/Header';
import { Card }       from '@/components/ui/Card';
import { Badge }      from '@/components/ui/Badge';
import { Button }     from '@/components/ui/Button';
import { textStyles } from '@/theme/typography';
import { spacing }    from '@/theme/spacing';
import { formatCurrency, formatDateTime } from '@/utils';

import { salesApiService } from '@/services/sales.service';
import { STORE_INFO } from '@/constants';
import { useAppTheme } from '@/theme/themeContext';
import { useAuthStore } from '@/store/authStore';
import { printInvoice, shareInvoice } from '@/services/invoice-print.service';
import type { Sale } from '@/types';

const STATUS_MAP = {
  completed: { label: 'مكتملة', variant: 'success' as const },
  pending:   { label: 'معلقة',  variant: 'warning' as const },
  refunded:  { label: 'مُرجعة', variant: 'error'   as const },
};

export default function InvoiceDetailScreen() {
  const colors  = useAppTheme();
  const { id }  = useLocalSearchParams<{ id: string }>();
  const insets  = useSafeAreaInsets();
  const router  = useRouter();
  const { user } = useAuthStore();
  const isAdminOrManager = user?.role === 'admin' || user?.role === 'Administrator' || user?.role === 'Manager';

  const [sale, setSale]         = useState<Sale | null>(null);
  const [loading, setLoading]   = useState(true);
  const [printing, setPrinting] = useState(false);
  const [sharing, setSharing]   = useState(false);
  const [refunding, setRefunding] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    salesApiService.getById(id)
      .then(setSale)
      .catch(() => {
        setSale(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // ── handlers defined before any conditional return ──────────
  const handlePrint = useCallback(async () => {
    if (!sale) return;
    setPrinting(true);
    try {
      await printInvoice({
        invoiceNumber: sale.invoiceNumber,
        saleDate:      sale.createdAt,
        customerName:  sale.customerName,
        employeeName:  sale.employeeName,
        items: sale.items.map(item => ({
          productName: item.productName,
          sku:         item.sku,
          quantity:    item.quantity,
          unitPrice:   item.unitPrice,
          discount:    item.discount,
          taxAmount:   item.taxAmount,
          total:       item.total,
        })),
        subtotal:      sale.subtotal,
        discount:      sale.discount,
        tax:           sale.tax,
        total:         sale.total,
        paymentMethod: sale.paymentMethod,
      });
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل في طباعة الفاتورة');
    } finally {
      setPrinting(false);
    }
  }, [sale]);

  const handleShare = useCallback(async () => {
    if (!sale) return;
    setSharing(true);
    try {
      await shareInvoice({
        invoiceNumber: sale.invoiceNumber,
        saleDate:      sale.createdAt,
        customerName:  sale.customerName,
        employeeName:  sale.employeeName,
        items: sale.items.map(item => ({
          productName: item.productName,
          sku:         item.sku,
          quantity:    item.quantity,
          unitPrice:   item.unitPrice,
          discount:    item.discount,
          taxAmount:   item.taxAmount,
          total:       item.total,
        })),
        subtotal:      sale.subtotal,
        discount:      sale.discount,
        tax:           sale.tax,
        total:         sale.total,
        paymentMethod: sale.paymentMethod,
      });
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل في مشاركة الفاتورة');
    } finally {
      setSharing(false);
    }
  }, [sale]);

  const handleRefund = useCallback(() => {
    if (!sale || sale.status === 'refunded') return;
    Alert.alert(
      'إرجاع الفاتورة',
      `هل تريد إرجاع فاتورة #${sale.invoiceNumber}؟\nسيتم إعادة المنتجات للمخزون وتخفيض المبيعات.`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد الإرجاع', style: 'destructive',
          onPress: async () => {
            setRefunding(true);
            try {
              await salesApiService.refund(sale.id);
              // Reload sale to show updated status
              const updated = await salesApiService.getById(sale.id);
              setSale(updated);
              Alert.alert('تم', 'تم إرجاع الفاتورة وإعادة المنتجات للمخزون');
            } catch (e: any) {
              Alert.alert('خطأ', e?.response?.data?.message || 'فشل في إرجاع الفاتورة');
            } finally {
              setRefunding(false);
            }
          },
        },
      ]
    );
  }, [sale]);

  // ── conditional renders ──────────────────────────────────────
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تفاصيل الفاتورة" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!sale) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تفاصيل الفاتورة" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[textStyles.body, { color: colors.textSecondary }]}>لم يتم العثور على الفاتورة</Text>
        </View>
      </View>
    );
  }

  const status = STATUS_MAP[sale.status] ?? STATUS_MAP.completed;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title={`فاتورة #${sale.invoiceNumber}`} showBack />
      <ScrollView
        contentContainerStyle={{
          padding: spacing[4], gap: spacing[4],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {/* Store header */}
        <Card style={{ alignItems: 'center', gap: spacing[2] }}>
          <Text style={[textStyles.h3, { color: colors.primary }]}>{STORE_INFO.nameAr}</Text>
          <Text style={[textStyles.caption, { color: colors.textSecondary }]}>{STORE_INFO.address}</Text>
          <Text style={[textStyles.caption, { color: colors.textSecondary }]}>{STORE_INFO.phone}</Text>
        </Card>

        {/* Meta */}
        <Card style={{ gap: spacing[3] }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Badge label={status.label} variant={status.variant} />
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>#{sale.invoiceNumber}</Text>
              <Text style={[textStyles.caption, { color: colors.textTertiary }]}>{formatDateTime(sale.createdAt)}</Text>
            </View>
          </View>
          {sale.customerName && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[textStyles.bodySmall, { color: colors.textPrimary }]}>{sale.customerName}</Text>
              <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>العميل</Text>
            </View>
          )}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[textStyles.bodySmall, { color: colors.textPrimary }]}>{sale.employeeName}</Text>
            <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>الكاشير</Text>
          </View>
        </Card>

        {/* Items */}
        <Card style={{ gap: spacing[2] }}>
          <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right', marginBottom: spacing[2] }]}>
            الأصناف
          </Text>
          {sale.items.map((item, i) => (
            <View key={i} style={{
              flexDirection: 'row', justifyContent: 'space-between',
              paddingVertical: spacing[2],
              borderBottomWidth: i < sale.items.length - 1 ? 1 : 0,
              borderBottomColor: colors.borderLight,
            }}>
              <Text style={[textStyles.labelMedium, { color: colors.primary }]}>{formatCurrency(item.total)}</Text>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>{item.productName}</Text>
                <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                  {item.quantity} × {formatCurrency(item.unitPrice)}
                </Text>
              </View>
            </View>
          ))}
        </Card>

        {/* Totals */}
        <Card style={{ gap: spacing[2] }}>
          {[
            { label: 'المجموع الفرعي', value: formatCurrency(sale.subtotal) },
            { label: 'الضريبة',        value: formatCurrency(sale.tax) },
            ...(sale.discount > 0 ? [{ label: 'الخصم', value: `-${formatCurrency(sale.discount)}` }] : []),
          ].map(({ label, value }) => (
            <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{value}</Text>
              <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{label}</Text>
            </View>
          ))}
          <View style={{
            flexDirection: 'row', justifyContent: 'space-between',
            paddingTop: spacing[2], borderTopWidth: 2, borderTopColor: colors.primary,
          }}>
            <Text style={[textStyles.h3, { color: colors.primary }]}>{formatCurrency(sale.total)}</Text>
            <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>الإجمالي</Text>
          </View>
        </Card>

        {/* Actions */}
        <View style={{ gap: spacing[3] }}>
          <Button
            label={printing ? 'جارٍ الطباعة...' : 'طباعة الفاتورة'}
            onPress={handlePrint}
            variant="primary"
            fullWidth
            loading={printing}
            disabled={printing}
          />
          <Button
            label={sharing ? 'جارٍ المشاركة...' : 'مشاركة الفاتورة'}
            onPress={handleShare}
            variant="outline"
            fullWidth
            loading={sharing}
            disabled={sharing}
          />
          {/* Refund button — only for admin/manager on completed sales */}
          {isAdminOrManager && sale.status === 'completed' && (
            <Button
              label={refunding ? 'جارٍ الإرجاع...' : 'إرجاع الفاتورة'}
              onPress={handleRefund}
              variant="danger"
              fullWidth
              loading={refunding}
              disabled={refunding}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
