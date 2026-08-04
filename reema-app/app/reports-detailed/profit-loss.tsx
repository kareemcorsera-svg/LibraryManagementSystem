/**
 * Profit & Loss Report Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { Card } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/LoadingState';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { formatCurrency } from '@/utils';
import { useAppTheme } from '@/theme/themeContext';
import { reportsApiService } from '@/services/reports.service';

interface CategoryProfit {
  categoryName: string;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
}

interface ProfitLossData {
  totalRevenue: number;
  totalCost: number;
  grossProfit: number;
  totalDiscount: number;
  totalTax: number;
  netProfit: number;
  profitMargin: number;
  itemsSold: number;
  invoiceCount: number;
  byCategory: CategoryProfit[];
}

export default function ProfitLossReportScreen() {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ProfitLossData | null>(null);
  const [dateFrom] = useState<Date>(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const [dateTo] = useState<Date>(new Date());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await reportsApiService.getProfitLossReport(dateFrom, dateTo);
      setData(result);
    } catch (error) {
      console.error('Error loading profit/loss report:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تقرير الأرباح والخسائر" showBack />
        <LoadingState message="جاري تحميل التقرير..." />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تقرير الأرباح والخسائر" showBack />
        <Text style={[textStyles.bodyMedium, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing[6] }]}>
          لا توجد بيانات متاحة
        </Text>
      </View>
    );
  }

  const profitColor = data.netProfit >= 0 ? colors.success : colors.error;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="تقرير الأرباح والخسائر" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: spacing[4],
          gap: spacing[4],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {/* Main Summary */}
        <Card style={{
          backgroundColor: profitColor,
          padding: spacing[5],
          gap: spacing[3],
        }}>
          <View style={{ alignItems: 'center', gap: spacing[2] }}>
            <Ionicons
              name={data.netProfit >= 0 ? 'trending-up' : 'trending-down'}
              size={48}
              color={colors.primaryContrast}
            />
            <Text style={[textStyles.caption, { color: 'rgba(255,255,255,0.8)', textAlign: 'center' }]}>
              صافي الربح
            </Text>
            <Text style={[textStyles.h1, { color: colors.primaryContrast, textAlign: 'center' }]}>
              {formatCurrency(data.netProfit)}
            </Text>
            <Text style={[textStyles.labelMedium, { color: 'rgba(255,255,255,0.9)' }]}>
              هامش الربح: {data.profitMargin.toFixed(1)}%
            </Text>
          </View>
        </Card>

        {/* Financial Details */}
        <Card style={{ gap: spacing[3] }}>
          <SectionTitle title="التفاصيل المالية" />
          
          <View style={{ gap: spacing[2] }}>
            {[
              { label: 'إجمالي الإيرادات', value: data.totalRevenue, color: colors.info, icon: 'cash-outline' },
              { label: 'إجمالي التكلفة', value: data.totalCost, color: colors.error, icon: 'remove-circle-outline' },
              { label: 'الربح الإجمالي', value: data.grossProfit, color: colors.success, icon: 'add-circle-outline' },
              { label: 'الخصومات', value: data.totalDiscount, color: colors.warning, icon: 'pricetag-outline' },
              { label: 'الضرائب', value: data.totalTax, color: colors.textSecondary, icon: 'document-text-outline' },
            ].map((item, index) => (
              <View
                key={item.label}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingVertical: spacing[2.5],
                  borderBottomWidth: index < 4 ? 1 : 0,
                  borderBottomColor: colors.borderLight,
                }}
              >
                <Text style={[textStyles.labelLarge, { color: item.color }]}>
                  {formatCurrency(item.value)}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                  <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                    {item.label}
                  </Text>
                  <View style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: `${item.color}20`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Ionicons name={item.icon as any} size={18} color={item.color} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </Card>

        {/* Statistics */}
        <View style={{ flexDirection: 'row', gap: spacing[3] }}>
          <Card style={{ flex: 1, gap: spacing[2] }}>
            <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
              عدد الفواتير
            </Text>
            <Text style={[textStyles.h3, { color: colors.primary, textAlign: 'right' }]}>
              {data.invoiceCount}
            </Text>
          </Card>
          <Card style={{ flex: 1, gap: spacing[2] }}>
            <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
              عدد الوحدات
            </Text>
            <Text style={[textStyles.h3, { color: colors.secondary, textAlign: 'right' }]}>
              {data.itemsSold}
            </Text>
          </Card>
        </View>

        {/* Category Breakdown */}
        {data.byCategory && data.byCategory.length > 0 && (
          <Card style={{ gap: spacing[3] }}>
            <SectionTitle title="الأرباح حسب الفئة" />
            
            <View style={{ gap: spacing[2] }}>
              {data.byCategory.map((cat, index) => (
                <View
                  key={cat.categoryName}
                  style={{
                    paddingVertical: spacing[2.5],
                    borderBottomWidth: index < data.byCategory.length - 1 ? 1 : 0,
                    borderBottomColor: colors.borderLight,
                    gap: spacing[1.5],
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ alignItems: 'flex-start', gap: 2 }}>
                      <Text style={[textStyles.labelLarge, { color: cat.profit >= 0 ? colors.success : colors.error }]}>
                        {formatCurrency(cat.profit)}
                      </Text>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        هامش: {cat.margin.toFixed(1)}%
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                        {cat.categoryName}
                      </Text>
                      <Text style={[textStyles.caption, { color: colors.textSecondary }]}>
                        إيراد: {formatCurrency(cat.revenue)}
                      </Text>
                    </View>
                  </View>

                  {/* Progress bar */}
                  <View style={{
                    height: 6,
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: 3,
                    overflow: 'hidden',
                  }}>
                    <View style={{
                      width: `${Math.min(100, Math.max(4, (cat.profit / data.grossProfit) * 100))}%`,
                      height: '100%',
                      backgroundColor: cat.profit >= 0 ? colors.success : colors.error,
                      borderRadius: 3,
                    }} />
                  </View>
                </View>
              ))}
            </View>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}
