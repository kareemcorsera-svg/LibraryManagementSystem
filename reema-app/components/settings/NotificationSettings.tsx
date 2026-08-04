/**
 * Notification Settings Component — In-app banners (Expo Go compatible)
 */

import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { Card }         from '@/components/ui/Card';
import { Button }       from '@/components/ui/Button';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Ionicons }     from '@expo/vector-icons';
import { textStyles }   from '@/theme/typography';
import { spacing }      from '@/theme/spacing';
import { useAppTheme }  from '@/theme/themeContext';
import { notifyLowStock, useNotificationStore } from '@/store/notificationStore';

export function NotificationSettings() {
  const colors  = useAppTheme();
  const [loading, setLoading] = useState(false);
  const { show } = useNotificationStore();

  const handleTest = async (type: 'sale' | 'stock') => {
    setLoading(true);
    try {
      if (type === 'sale') {
        show({ type: 'success', title: 'تم البيع بنجاح', message: 'فاتورة TEST-001 — 15,000 ل.س' });
      } else {
        notifyLowStock('طقم أقلام رسم', 3, 10);
      }
      Alert.alert('تم', 'تم إرسال إشعار تجريبي — ستراه في أعلى الشاشة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ gap: spacing[4] }}>
      <SectionTitle title="الإشعارات" />

      <View style={{
        backgroundColor: colors.infoLight,
        borderRadius: 8,
        padding: spacing[3],
        gap: spacing[2],
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
          <Ionicons name="information-circle" size={20} color={colors.info} />
          <Text style={[textStyles.labelMedium, { color: colors.infoDark, flex: 1, textAlign: 'right' }]}>
            إشعارات داخل التطبيق
          </Text>
        </View>
        <Text style={[textStyles.caption, { color: colors.infoDark, textAlign: 'right' }]}>
          تظهر الإشعارات كـ banner في أعلى الشاشة عند انخفاض المخزون أو إتمام البيع
        </Text>
      </View>

      <View style={{ gap: spacing[2], paddingTop: spacing[2] }}>
        <Text style={[textStyles.labelMedium, { color: colors.textSecondary, textAlign: 'right' }]}>
          اختبار الإشعارات
        </Text>
        <View style={{ flexDirection: 'row', gap: spacing[2] }}>
          <Button
            label="إشعار بيع"
            onPress={() => handleTest('sale')}
            variant="outline"
            style={{ flex: 1 }}
            loading={loading}
          />
          <Button
            label="إشعار مخزون"
            onPress={() => handleTest('stock')}
            variant="outline"
            style={{ flex: 1 }}
            loading={loading}
          />
        </View>
      </View>
    </Card>
  );
}
