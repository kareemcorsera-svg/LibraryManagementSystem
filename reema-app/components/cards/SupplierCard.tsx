/**
 * SupplierCard — Supplier list item card
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons }        from '@expo/vector-icons';
import Animated            from 'react-native-reanimated';
import { useStaggerItem }  from '@/utils/animations';
import { Badge }           from '@/components/ui/Badge';
import { useAppTheme }     from '@/theme/themeContext';
import { componentRadius } from '@/theme/radius';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';
import { shadows }         from '@/theme/shadows';
import { formatCurrency }  from '@/utils';
import type { Supplier } from '@/types';

interface SupplierCardProps {
  supplier: Supplier;
  index?:   number;
  onPress?: () => void;
}

const STATUS_MAP = {
  active:    { label: 'نشط',     variant: 'success' as const },
  inactive:  { label: 'غير نشط', variant: 'neutral' as const },
  suspended: { label: 'موقوف',   variant: 'error'   as const },
};

export function SupplierCard({ supplier, index = 0, onPress }: SupplierCardProps) {
  const colors = useAppTheme();
  const animStyle = useStaggerItem(index, 60);
  const status    = STATUS_MAP[supplier.status];

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={{
          backgroundColor: colors.surface,
          borderRadius:    componentRadius.cardSm,
          padding:         spacing[4],
          gap:             spacing[3],
          ...shadows.card,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
            <Badge label={status.label} variant={status.variant} size="sm" />
            <Ionicons name="chevron-back" size={16} color={colors.textTertiary} />
          </View>
          <View style={{ alignItems: 'flex-end', gap: spacing[1] }}>
            <Text style={[textStyles.h4, { color: colors.textPrimary }]}>
              {supplier.name}
            </Text>
            {supplier.contactPerson && (
              <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>
                {supplier.contactPerson}
              </Text>
            )}
          </View>
        </View>
        <View style={{ height: 1, backgroundColor: colors.borderLight }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', gap: spacing[1], flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
            {supplier.tags.slice(0, 2).map((tag) => (
              <View key={tag} style={{
                backgroundColor: colors.primaryLighter, borderRadius: 99,
                paddingHorizontal: spacing[2], paddingVertical: 2,
              }}>
                <Text style={[textStyles.labelSmall, { color: colors.primary }]}>{tag}</Text>
              </View>
            ))}
          </View>
          {supplier.debtAmount > 0 && (
            <View style={{ alignItems: 'flex-start' }}>
              <Text style={[textStyles.caption, { color: colors.textTertiary }]}>الرصيد</Text>
              <Text style={[textStyles.labelLarge, { color: colors.error }]}>
                {formatCurrency(supplier.debtAmount)}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
