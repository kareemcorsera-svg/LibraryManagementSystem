/**
 * CustomerCard — Customer list item card
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons }        from '@expo/vector-icons';
import Animated            from 'react-native-reanimated';
import { useStaggerItem }  from '@/utils/animations';
import { Avatar }          from '@/components/ui/Avatar';
import { useAppTheme }     from '@/theme/themeContext';
import { componentRadius } from '@/theme/radius';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';
import { shadows }         from '@/theme/shadows';
import { formatCurrency, getMembershipConfig } from '@/utils';
import type { Customer } from '@/types';

interface CustomerCardProps {
  customer: Customer;
  index?:   number;
  onPress?: () => void;
}

export function CustomerCard({ customer, index = 0, onPress }: CustomerCardProps) {
  const colors = useAppTheme();
  const animStyle  = useStaggerItem(index, 60);
  const membership = getMembershipConfig(customer.membershipType);

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={{
          flexDirection:   'row',
          alignItems:      'center',
          backgroundColor: colors.surface,
          borderRadius:    componentRadius.cardSm,
          padding:         spacing[4],
          gap:             spacing[3],
          ...shadows.card,
        }}
      >
        <Avatar name={customer.name} size="lg" />
        <View style={{ flex: 1, alignItems: 'flex-end', gap: spacing[1] }}>
          <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>
            {customer.name}
          </Text>
          <Text style={[textStyles.bodySmall, { color: colors.textTertiary }]}>
            {customer.phone ?? customer.email ?? 'لا يوجد تواصل'}
          </Text>
          <View style={{
            backgroundColor: membership.bgColor, borderRadius: 99,
            paddingHorizontal: spacing[2], paddingVertical: 2,
          }}>
            <Text style={[textStyles.labelSmall, { color: membership.color }]}>
              {membership.label}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end', gap: spacing[1] }}>
          <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
            {formatCurrency(customer.totalPurchases)}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
              {customer.loyaltyPoints}
            </Text>
            <Ionicons name="star" size={11} color={colors.secondary} />
          </View>
          <Ionicons name="chevron-back" size={16} color={colors.textTertiary} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
