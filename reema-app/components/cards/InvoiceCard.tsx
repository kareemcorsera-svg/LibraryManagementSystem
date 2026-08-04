/**
 * InvoiceCard — Sale / Invoice list item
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
import { formatCurrency, formatRelativeTime } from '@/utils';
import type { Sale } from '@/types';

interface InvoiceCardProps {
  sale:     Sale;
  index?:   number;
  onPress?: () => void;
}

const STATUS_MAP = {
  completed: { label: 'مكتملة', variant: 'success' as const },
  pending:   { label: 'معلقة',  variant: 'warning' as const },
  refunded:  { label: 'مُرجعة', variant: 'error'   as const },
};

const PAYMENT_ICONS = {
  cash:     'cash-outline',
  card:     'card-outline',
  transfer: 'swap-horizontal-outline',
};

export function InvoiceCard({ sale, index = 0, onPress }: InvoiceCardProps) {
  const colors = useAppTheme();
  const animStyle = useStaggerItem(index, 50);
  const status    = STATUS_MAP[sale.status];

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
        <View style={{
          width: 44, height: 44,
          borderRadius:    componentRadius.md,
          backgroundColor: colors.primaryLighter,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons
            name={PAYMENT_ICONS[sale.paymentMethod] as any}
            size={22}
            color={colors.primary}
          />
        </View>
        <View style={{ flex: 1, alignItems: 'flex-end', gap: spacing[1] }}>
          <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>
            #{sale.invoiceNumber}
          </Text>
          <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>
            {sale.customerName ?? 'عميل نقدي'}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
            {formatRelativeTime(sale.createdAt)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: spacing[1.5] }}>
          <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
            {formatCurrency(sale.total)}
          </Text>
          <Badge label={status.label} variant={status.variant} size="sm" />
          <Ionicons name="chevron-back" size={14} color={colors.textTertiary} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
