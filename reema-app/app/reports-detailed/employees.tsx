/**
 * Employee Performance Report Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { formatCurrency } from '@/utils';
import { useAppTheme } from '@/theme/themeContext';
import { reportsApiService } from '@/services/reports.service';

interface EmployeePerformance {
  userId: number;
  employeeName: string;
  invoiceCount: number;
  totalSales: number;
  totalProfit: number;
  averageInvoice: number;
  itemsSold: number;
}

export default function EmployeePerformanceScreen() {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<EmployeePerformance[]>([]);
  const [dateFrom] = useState<Date>(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const [dateTo] = useState<Date>(new Date());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await reportsApiService.getEmployeePerformance(dateFrom, dateTo);
      setEmployees(data || []);
    } catch (error) {
      console.error('Error loading employee performance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="أداء الموظفين" showBack />
        <LoadingState message="جاري تحميل التقرير..." />
      </View>
    );
  }

  const maxSales = employees.length > 0 ? Math.max(...employees.map(e => e.totalSales)) : 0;
  const topPerformer = employees[0];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="أداء الموظفين" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: spacing[4],
          gap: spacing[4],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {employees.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="لا توجد بيانات"
            subtitle="لم يتم تسجيل أي مبيعات من الموظفين"
          />
        ) : (
          <>
            {/* Top Performer */}
            {topPerformer && (
              <Card style={{
                backgroundColor: colors.primary,
                padding: spacing[5],
                gap: spacing[3],
              }}>
                <View style={{ alignItems: 'center', gap: spacing[3] }}>
                  <View style={{ position: 'relative' }}>
                    <Avatar name={topPerformer.employeeName} size="xl" bgColor="rgba(255,255,255,0.25)" />
                    <View style={{
                      position: 'absolute',
                      bottom: -4,
                      right: -4,
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: colors.secondary,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name="trophy" size={18} color={colors.secondaryDark} />
                    </View>
                  </View>
                  
                  <View style={{ alignItems: 'center', gap: spacing[1] }}>
                    <Text style={[textStyles.caption, { color: 'rgba(255,255,255,0.8)' }]}>
                      الموظف المتميز
                    </Text>
                    <Text style={[textStyles.h3, { color: colors.primaryContrast }]}>
                      {topPerformer.employeeName}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: spacing[4], marginTop: spacing[2] }}>
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <Text style={[textStyles.h4, { color: colors.primaryContrast }]}>
                        {formatCurrency(topPerformer.totalSales)}
                      </Text>
                      <Text style={[textStyles.caption, { color: 'rgba(255,255,255,0.8)' }]}>
                        إجمالي المبيعات
                      </Text>
                    </View>
                    <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.3)' }} />
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <Text style={[textStyles.h4, { color: colors.primaryContrast }]}>
                        {topPerformer.invoiceCount}
                      </Text>
                      <Text style={[textStyles.caption, { color: 'rgba(255,255,255,0.8)' }]}>
                        الفواتير
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            )}

            {/* All Employees List */}
            <Card style={{ gap: spacing[2], padding: spacing[3] }}>
              <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right', marginBottom: spacing[2] }]}>
                جميع الموظفين ({employees.length})
              </Text>
              
              {employees.map((emp, index) => {
                const fillPercentage = maxSales > 0 ? (emp.totalSales / maxSales) * 100 : 0;
                
                return (
                  <View
                    key={emp.userId}
                    style={{
                      paddingVertical: spacing[3],
                      borderBottomWidth: index < employees.length - 1 ? 1 : 0,
                      borderBottomColor: colors.borderLight,
                      gap: spacing[2],
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{ alignItems: 'flex-start', gap: 3 }}>
                        <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
                          {formatCurrency(emp.totalSales)}
                        </Text>
                        <Text style={[textStyles.caption, { color: colors.success }]}>
                          ربح: {formatCurrency(emp.totalProfit)}
                        </Text>
                      </View>

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                        {index < 3 && (
                          <View style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: index === 0 ? colors.secondary
                              : index === 1 ? colors.info
                              : colors.success,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                            <Text style={[textStyles.labelSmall, { color: colors.primaryContrast }]}>
                              {index + 1}
                            </Text>
                          </View>
                        )}
                        <View style={{ alignItems: 'flex-end', gap: 2 }}>
                          <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                            {emp.employeeName}
                          </Text>
                          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                            {emp.invoiceCount} فاتورة · {emp.itemsSold} قطعة
                          </Text>
                        </View>
                        <Avatar name={emp.employeeName} size="md" />
                      </View>
                    </View>

                    {/* Performance Bar */}
                    <View style={{
                      height: 6,
                      backgroundColor: colors.surfaceMuted,
                      borderRadius: 3,
                      overflow: 'hidden',
                    }}>
                      <View style={{
                        width: `${Math.max(4, fillPercentage)}%`,
                        height: '100%',
                        backgroundColor: index === 0 ? colors.secondary
                          : index === 1 ? colors.info
                          : colors.primary,
                        borderRadius: 3,
                      }} />
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        {fillPercentage.toFixed(1)}% من الأفضل
                      </Text>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        متوسط الفاتورة: {formatCurrency(emp.averageInvoice)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </Card>
          </>
        )}
      </ScrollView>
    </View>
  );
}
