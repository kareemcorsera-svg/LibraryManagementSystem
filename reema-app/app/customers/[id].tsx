import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets }    from 'react-native-safe-area-context';
import { Header }     from '@/components/ui/Header';
import { Card }       from '@/components/ui/Card';
import { Avatar }     from '@/components/ui/Avatar';
import { Badge }      from '@/components/ui/Badge';
import { textStyles } from '@/theme/typography';
import { spacing }    from '@/theme/spacing';
import { formatCurrency, formatDate, getMembershipConfig } from '@/utils';

import { customersApiService } from '@/services/customers.service';
import { useAppTheme }   from '@/theme/themeContext';
import { useAuthStore }  from '@/store/authStore';
import type { Customer } from '@/types';

export default function CustomerDetailScreen() {
  const colors  = useAppTheme();
  const { id }  = useLocalSearchParams<{ id: string }>();
  const insets  = useSafeAreaInsets();
  const router  = useRouter();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'Administrator';

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    customersApiService.getById(id)
      .then(setCustomer)
      .catch(() => {
        // API failed — show empty state
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تفاصيل العميل" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!customer) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تفاصيل العميل" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[textStyles.body, { color: colors.textSecondary }]}>لم يتم العثور على العميل</Text>
        </View>
      </View>
    );
  }

  const membership = getMembershipConfig(customer.membershipType);

  const handleDelete = () => {
    Alert.alert(
      'حذف العميل',
      `هل تريد حذف "${customer.name}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف', style: 'destructive',
          onPress: async () => {
            try {
              await customersApiService.delete(id);
              Alert.alert('تم', 'تم حذف العميل');
              router.back();
            } catch (e: any) {
              Alert.alert('خطأ', e?.response?.data?.message || 'فشل في حذف العميل');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header
        title="تفاصيل العميل"
        showBack
        actions={[
          ...(isAdmin ? [{ icon: 'trash-outline', onPress: handleDelete, color: colors.error }] : []),
          { icon: 'create-outline', onPress: () => router.push(`/customers/form?id=${id}` as any), color: colors.primary },
        ]}
      />
      <ScrollView
        contentContainerStyle={{ padding: spacing[4], gap: spacing[4], paddingBottom: insets.bottom + spacing[6], alignItems: 'center' }}
      >
        <Avatar name={customer.name} size="2xl" />
        <View style={{ alignItems: 'center', gap: spacing[1] }}>
          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>{customer.name}</Text>
          <Badge label={membership.label} style={{ backgroundColor: membership.bgColor }} />
        </View>

        <Card style={{ width: '100%', gap: spacing[3] }}>
          {[
            { label: 'الهاتف',           value: customer.phone ?? 'غير محدد' },
            { label: 'البريد',           value: customer.email ?? 'غير محدد' },
            { label: 'إجمالي المشتريات', value: formatCurrency(customer.totalPurchases) },
            { label: 'نقاط الولاء',     value: `${customer.loyaltyPoints} نقطة` },
            { label: 'تاريخ التسجيل',   value: formatDate(customer.createdAt) },
          ].map(({ label, value }) => (
            <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[textStyles.bodySmall, { color: colors.textPrimary }]}>{value}</Text>
              <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{label}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}
