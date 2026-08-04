/**
 * Top Customers Report Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { formatCurrency, formatDate } from '@/utils';
import { useAppTheme } from '@/theme/themeContext';
import { reportsApiService } from '@/services/reports.service';

interface TopCustomer {
  customerId: number;
  customerName: string;
  phoneNumber: string;
  purchaseCount: number;
  totalSpent: number;
  averagePurchase: number;
  lastPurchase: string;
  membershipType: string;
}

export default function TopCustomersScreen() {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<TopCustomer[]>([]);
  const [dateFrom] = useState<Date>(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const [dateTo] = useState<Date>(new Date());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await reportsApiService.getTopCustomers(20, dateFrom, dateTo);
      setCustomers(data || []);
    } catch (error) {
      console.error('Error loading top customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMembershipBadge = (type: string) => {
    const badges: Record<string, { label: string; color: string }> = {
      platinum: { label: 'بلاتيني', color: colors.secondary },
      gold: { label: 'ذهبي', color: '#FFD700' },
      silver: { label: 'فضي', color: '#C0C0C0' },
      new: { label: 'جديد', color: colors.info },
    };
    return badges[type] || badges.new;
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="أفضل العملاء" showBack />
        <LoadingState message="جاري تحميل التقرير..." />
      </View>
    );
  }

  const maxSpent = customers.length > 0 ? Math.max(...customers.map(c => c.totalSpent)) : 0;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="أفضل العملاء" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: spacing[4],
          gap: spacing[4],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {customers.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="لا توجد بيانات"
            subtitle="لم يتم تسجيل أي عمليات شراء"
          />
        ) : (
          <>
            {/* Summary Stats */}
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <Card style={{ flex: 1, gap: spacing[2] }}>
                <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
                  إجمالي الإيرادات
                </Text>
                <Text style={[textStyles.h3, { color: colors.primary, textAlign: 'right' }]}>
                  {formatCurrency(totalRevenue)}
                </Text>
              </Card>
              <Card style={{ flex: 1, gap: spacing[2] }}>
                <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
                  عدد العملاء
                </Text>
                <Text style={[textStyles.h3, { color: colors.secondary, textAlign: 'right' }]}>
                  {customers.length}
                </Text>
              </Card>
            </View>

            {/* Top 3 Customers */}
            <Card style={{ padding: spacing[4], gap: spacing[3] }}>
              <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right' }]}>
                أفضل 3 عملاء
              </Text>
              
              {customers.slice(0, 3).map((customer, index) => {
                const badge = getMembershipBadge(customer.membershipType);
                const icons = ['trophy', 'medal', 'ribbon'];
                const iconColors = [colors.secondary, colors.info, colors.success];
                
                return (
                  <View
                    key={customer.customerId}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingVertical: spacing[3],
                      borderBottomWidth: index < 2 ? 1 : 0,
                      borderBottomColor: colors.borderLight,
                    }}
                  >
                    <View style={{ alignItems: 'flex-start', gap: 4 }}>
                      <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
                        {formatCurrency(customer.totalSpent)}
                      </Text>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        {customer.purchaseCount} عملية شراء
                      </Text>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                      <View style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        backgroundColor: `${iconColors[index]}20`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Ionicons name={icons[index] as any} size={20} color={iconColors[index]} />
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 2 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
                          <Badge
                            label={badge.label}
                            size="sm"
                            style={{ backgroundColor: `${badge.color}20` }}
                          />
                          <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                            {customer.customerName}
                          </Text>
                        </View>
                        <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                          {customer.phoneNumber}
                        </Text>
                      </View>
                      <Avatar name={customer.customerName} size="md" />
                    </View>
                  </View>
                );
              })}
            </Card>

            {/* All Customers List */}
            <Card style={{ gap: spacing[2], padding: spacing[3] }}>
              <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right', marginBottom: spacing[2] }]}>
                جميع العملاء ({customers.length})
              </Text>
              
              {customers.map((customer, index) => {
                const badge = getMembershipBadge(customer.membershipType);
                const fillPercentage = maxSpent > 0 ? (customer.totalSpent / maxSpent) * 100 : 0;
                
                return (
                  <View
                    key={customer.customerId}
                    style={{
                      paddingVertical: spacing[3],
                      borderBottomWidth: index < customers.length - 1 ? 1 : 0,
                      borderBottomColor: colors.borderLight,
                      gap: spacing[2],
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{ alignItems: 'flex-start', gap: 3 }}>
                        <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
                          {formatCurrency(customer.totalSpent)}
                        </Text>
                        <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                          {customer.purchaseCount} مشتريات
                        </Text>
                      </View>

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                        <View style={{ alignItems: 'flex-end', gap: 2 }}>
                          <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]}>
                            {customer.customerName}
                          </Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
                            <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                              {customer.phoneNumber}
                            </Text>
                            <Badge
                              label={badge.label}
                              size="sm"
                              style={{ backgroundColor: `${badge.color}20` }}
                            />
                          </View>
                        </View>
                        <Avatar name={customer.customerName} size="sm" />
                      </View>
                    </View>

                    {/* Spending Bar */}
                    <View style={{
                      height: 6,
                      backgroundColor: colors.surfaceMuted,
                      borderRadius: 3,
                      overflow: 'hidden',
                    }}>
                      <View style={{
                        width: `${Math.max(4, fillPercentage)}%`,
                        height: '100%',
                        backgroundColor: colors.primary,
                        borderRadius: 3,
                      }} />
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        آخر شراء: {formatDate(customer.lastPurchase)}
                      </Text>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        متوسط: {formatCurrency(customer.averagePurchase)}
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
