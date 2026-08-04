/**
 * StatCard — KPI metric card for dashboard
 */

import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons }     from '@expo/vector-icons';
import Animated         from 'react-native-reanimated';
import { useSlideUp }   from '@/utils/animations';
import { Card }         from './Card';
import { textStyles }   from '@/theme/typography';
import { spacing }      from '@/theme/spacing';
import { radius }       from '@/theme/radius';
import { useAppTheme } from '@/theme/themeContext';

type Variant = 'default' | 'primary' | 'success' | 'warning' | 'error';

interface StatCardProps {
  title:     string;
  value:     string | number;
  subtitle?: string;
  icon:      string;   // Ionicons name
  growth?:   number;   // percentage
  variant?:  Variant;
  delay?:    number;
  onPress?:  () => void;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  growth,
  variant = 'default',
  delay   = 0,
  onPress,
}: StatCardProps) {
  const colors = useAppTheme();
  const animStyle = useSlideUp(delay);

  const VARIANTS: Record<Variant, { bg: string; iconBg: string; iconColor: string }> = {
    default: { bg: colors.surface,       iconBg: colors.primaryLighter, iconColor: colors.primary },
    primary: { bg: colors.primaryLight,  iconBg: colors.primary,        iconColor: colors.primaryContrast },
    success: { bg: colors.successLight,  iconBg: colors.success,        iconColor: colors.primaryContrast },
    warning: { bg: colors.warningLight,  iconBg: colors.warning,        iconColor: colors.primaryContrast },
    error:   { bg: colors.errorLight,    iconBg: colors.error,          iconColor: colors.primaryContrast },
  };

  const v         = VARIANTS[variant];
  const isPositive = growth !== undefined && growth >= 0;

  return (
    <Animated.View style={animStyle}>
      <Card onPress={onPress} style={{ backgroundColor: v.bg }} shadow="card">
        {/* Top row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[3] }}>
          {/* Growth badge */}
          {growth !== undefined && (
            <View style={{
              flexDirection:   'row',
              alignItems:      'center',
              gap:             2,
              backgroundColor: isPositive ? colors.successLight : colors.errorLight,
              borderRadius:    radius.full,
              paddingHorizontal: spacing[1.5],
              paddingVertical: 2,
            }}>
              <Ionicons
                name={isPositive ? 'trending-up' : 'trending-down'}
                size={12}
                color={isPositive ? colors.success : colors.error}
              />
              <Text style={[textStyles.labelSmall, { color: isPositive ? colors.success : colors.error }]}>
                {Math.abs(growth)}%
              </Text>
            </View>
          )}

          {/* Icon */}
          <View style={{
            width:           40,
            height:          40,
            borderRadius:    radius.md,
            backgroundColor: v.iconBg,
            alignItems:      'center',
            justifyContent:  'center',
          }}>
            <Ionicons name={icon as any} size={20} color={v.iconColor} />
          </View>
        </View>

        {/* Value */}
        <Text style={[textStyles.h3, { color: colors.textPrimary, textAlign: 'right', marginBottom: 2 }]}>
          {value}
        </Text>

        {/* Title */}
        <Text style={[textStyles.bodySmall, { color: colors.textSecondary, textAlign: 'right' }]}>
          {title}
        </Text>

        {/* Subtitle */}
        {subtitle && (
          <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right', marginTop: 2 }]}>
            {subtitle}
          </Text>
        )}
      </Card>
    </Animated.View>
  );
}
