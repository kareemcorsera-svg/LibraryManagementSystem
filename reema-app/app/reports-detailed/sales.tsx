/**
 * Detailed Sales Report Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { formatCurrency, formatDate } from '@/utils';
import { useAppTheme } from '@/theme/themeContext';
import { reportsApiService } from '@/services/reports.service';

interface SaleItem {
  invoiceNumber: string;
  saleDate: string;
  customerName: string;
  employeeName: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  status: string;
}

interface SalesSummary {
  totalInvoices: number;
  totalSales: number;
  totalDiscount: number;
  totalTax: number;
  totalNet: number;
  averageInvoice: number;
}

export default function DetailedSalesReportScreen() {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  
  const [loading, setLoading] = useState(true);
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [dateFrom, setDateFrom] = useState<Date>(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const [dateTo, setDateTo] = useState<Date>(new Date());

  useEffect(() => {
    loadData();
  }, [dateFrom, dateTo]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await reportsApiService.getDetailedSalesReport(dateFrom, dateTo);
      setSales(data.sales || []);
      setSummary(data.summary || null);
    } catch (error) {
      console.error('Error loading sales report:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      cash: 'نقدي',
      card: 'بطاقة',
      transfer: 'تحويل',
    };
    return methods[method] || method;
  };

  const getPaymentMethodColor = (method: string) => {
    const colorMap: Record<string, string> = {
      cash: colors.success,
      card: colors.info,
      transfer: colors.secondary,
    };
    return colorMap[method] || colors.textSecondary;
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تقرير المبيعات التفصيلي" showBack />
        <LoadingState message="جاري تحميل التقرير..." />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="تقرير المبيعات التفصيلي" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: spacing[4],
          gap: spacing[4],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {/* Summary Cards */}
        {summary && (
          <View style={{ gap: spacing[3] }}>
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <Card style={{ flex: 1, gap: spacing[2] }}>
                <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
                  إجمالي المبيعات
                </Text>
                <Text style={[textStyles.h3, { color: colors.primary, textAlign: 'right' }]}>
                  {formatCurrency(summary.totalSales)}
                </Text>
              </Card>
              <Card style={{ flex: 1, gap: spacing[2] }}>
                <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
                  عدد الفواتير
                </Text>
                <Text style={[textStyles.h3, { color: colors.textPrimary, textAlign: 'right' }]}>
                  {summary.totalInvoices}
                </Text>
              </Card>
            </View>

            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <Card style={{ flex: 1, gap: spacing[2] }}>
                <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
                  متوسط الفاتورة
                </Text>
                <Text style={[textStyles.h4, { color: colors.info, textAlign: 'right' }]}>
                  {formatCurrency(summary.averageInvoice)}
                </Text>
              </Card>
              <Card style={{ flex: 1, gap: spacing[2] }}>
                <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
                  الضرائب
                </Text>
                <Text style={[textStyles.h4, { color: colors.warning, textAlign: 'right' }]}>
                  {formatCurrency(summary.totalTax)}
                </Text>
              </Card>
            </View>
          </View>
        )}

        {/* Sales List */}
        {sales.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="لا توجد مبيعات"
            subtitle="لم يتم تسجيل أي مبيعات في الفترة المحددة"
          />
        ) : (
          <Card style={{ gap: spacing[2], padding: spacing[3] }}>
            <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right', marginBottom: spacing[2] }]}>
              قائمة الفواتير ({sales.length})
            </Text>
            
            {sales.map((sale, index) => (
              <View
                key={sale.invoiceNumber}
                style={{
                  paddingVertical: spacing[3],
                  borderBottomWidth: index < sales.length - 1 ? 1 : 0,
                  borderBottomColor: colors.borderLight,
                  gap: spacing[2],
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                    <Badge
                      label={getPaymentMethodLabel(sale.paymentMethod)}
                      size="sm"
                      style={{ backgroundColor: `${getPaymentMethodColor(sale.paymentMethod)}20` }}
                    />
                    <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                      {formatDate(sale.saleDate)}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                      {sale.invoiceNumber}
                    </Text>
                    <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                      {sale.customerName}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View style={{ gap: 3 }}>
                    <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
                      {formatCurrency(sale.total)}
                    </Text>
                    {sale.discount > 0 && (
                      <Text style={[textStyles.caption, { color: colors.error }]}>
                        خصم: {formatCurrency(sale.discount)}
                      </Text>
                    )}
                  </View>
                  <Text style={[textStyles.caption, { color: colors.textSecondary }]}>
                    {sale.employeeName}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        )}

        {/* Export Buttons */}
        <View style={{ flexDirection: 'row', gap: spacing[3] }}>
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing[2],
              paddingVertical: spacing[3],
              borderRadius: componentRadius.button,
              borderWidth: 1.5,
              borderColor: colors.primary,
              backgroundColor: colors.primaryLighter,
            }}
          >
            <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            <Text style={[textStyles.labelMedium, { color: colors.primary }]}>تصدير PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing[2],
              paddingVertical: spacing[3],
              borderRadius: componentRadius.button,
              borderWidth: 1.5,
              borderColor: colors.success,
              backgroundColor: colors.successLight,
            }}
          >
            <Ionicons name="grid-outline" size={18} color={colors.success} />
            <Text style={[textStyles.labelMedium, { color: colors.success }]}>تصدير Excel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
