import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets }    from 'react-native-safe-area-context';
import { Header }     from '@/components/ui/Header';
import { Card }       from '@/components/ui/Card';
import { Badge }      from '@/components/ui/Badge';
import { textStyles } from '@/theme/typography';
import { spacing }    from '@/theme/spacing';
import { formatCurrency, formatDate } from '@/utils';

import { suppliersApiService }   from '@/services/suppliers.service';
import { useAppTheme }           from '@/theme/themeContext';
import { useAuthStore }          from '@/store/authStore';
import type { Supplier }         from '@/types';

const STATUS_MAP = {
  active:    { label: 'نشط',     variant: 'success' as const },
  inactive:  { label: 'غير نشط', variant: 'neutral' as const },
  suspended: { label: 'موقوف',   variant: 'error'   as const },
};

export default function SupplierDetailScreen() {
  const colors   = useAppTheme();
  const { id }   = useLocalSearchParams<{ id: string }>();
  const insets   = useSafeAreaInsets();
  const router   = useRouter();
  const { user } = useAuthStore();
  const isAdmin  = user?.role === 'admin' || user?.role === 'Administrator';
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    suppliersApiService.getById(id)
      .then(s => setSupplier(s))
      .catch(() => {
        // API failed — supplier will be null, show empty/null state
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );

  if (!supplier) return null;

  const status = STATUS_MAP[supplier.status] ?? STATUS_MAP.inactive;

  const handleDelete = () => {
    Alert.alert(
      'حذف المورد',
      `هل تريد حذف "${supplier.name}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف', style: 'destructive',
          onPress: async () => {
            try {
              await suppliersApiService.delete(id);
              Alert.alert('تم', 'تم حذف المورد');
              router.back();
            } catch (e: any) {
              Alert.alert('خطأ', e?.response?.data?.message || 'فشل في حذف المورد');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header
        title="تفاصيل المورد"
        showBack
        actions={[
          ...(isAdmin ? [{ icon: 'trash-outline', onPress: handleDelete, color: colors.error }] : []),
          { icon: 'create-outline', onPress: () => router.push(`/suppliers/form?id=${id}` as any), color: colors.primary },
        ]}
      />
      <ScrollView contentContainerStyle={{ padding: spacing[4], gap: spacing[4], paddingBottom: insets.bottom + spacing[6] }}>
        <Card style={{ gap: spacing[3] }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label={status.label} variant={status.variant} />
            <Text style={[textStyles.h3, { color: colors.textPrimary }]}>{supplier.name}</Text>
          </View>
          {[
            { label: 'المسؤول',        value: supplier.contactPerson ?? 'غير محدد' },
            { label: 'الهاتف',         value: supplier.phone ?? 'غير محدد' },
            { label: 'البريد',         value: supplier.email ?? 'غير محدد' },
            { label: 'العنوان',        value: supplier.address ?? 'غير محدد' },
            { label: 'الرصيد المستحق', value: formatCurrency(supplier.debtAmount) },
            { label: 'تاريخ التسجيل', value: formatDate(supplier.createdAt) },
          ].map(({ label, value }) => (
            <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.borderLight, paddingBottom: spacing[2] }}>
              <Text style={[textStyles.bodySmall, { color: colors.textPrimary }]}>{value}</Text>
              <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{label}</Text>
            </View>
          ))}
        </Card>

        {supplier.tags.length > 0 && (
          <Card style={{ gap: spacing[2] }}>
            <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right' }]}>التصنيفات</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[1], justifyContent: 'flex-end' }}>
              {supplier.tags.map((tag) => (
                <View key={tag} style={{ backgroundColor: colors.primaryLighter, borderRadius: 99, paddingHorizontal: spacing[2], paddingVertical: 3 }}>
                  <Text style={[textStyles.caption, { color: colors.primary }]}>{tag}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}
