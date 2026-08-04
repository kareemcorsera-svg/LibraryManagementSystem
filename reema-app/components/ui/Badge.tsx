/**
 * Badge — Status / label badge
 * Variants: success | warning | error | info | primary | secondary | neutral
 */

import React from 'react';
import { View, Text, type ViewStyle } from 'react-native';
import { radius }      from '@/theme/radius';
import { textStyles }  from '@/theme/typography';
import { spacing }     from '@/theme/spacing';
import { useAppTheme } from '@/theme/themeContext';

type BadgeVariant =
  | 'success' | 'warning' | 'error' | 'info'
  | 'primary' | 'secondary' | 'neutral';

type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label:     string;
  variant?:  BadgeVariant;
  size?:     BadgeSize;
  dot?:      boolean;
  style?:    ViewStyle;
}

export function Badge({
  label,
  variant = 'neutral',
  size    = 'md',
  dot     = false,
  style,
}: BadgeProps) {
  const colors = useAppTheme();

  const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string }> = {
    primary:   { bg: colors.primaryLight,   text: colors.primaryDark },
    secondary: { bg: colors.secondaryLight, text: colors.secondaryDark },
    success:   { bg: colors.successLight,   text: colors.successDark },
    warning:   { bg: colors.warningLight,   text: colors.warningDark },
    error:     { bg: colors.errorLight,     text: colors.errorDark },
    info:      { bg: colors.infoLight,      text: colors.infoDark },
    neutral:   { bg: colors.surfaceMuted,   text: colors.textSecondary },
  };

  const { bg, text } = VARIANT_STYLES[variant];
  const isSm         = size === 'sm';

  return (
    <View
      style={[
        {
          flexDirection:  'row',
          alignItems:     'center',
          gap:            spacing[1],
          backgroundColor: bg,
          borderRadius:   radius.full,
          paddingHorizontal: isSm ? spacing[1.5] : spacing[2],
          paddingVertical:   isSm ? 2 : spacing[1],
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      {dot && (
        <View
          style={{
            width:         isSm ? 5 : 6,
            height:        isSm ? 5 : 6,
            borderRadius:  radius.full,
            backgroundColor: text,
          }}
        />
      )}
      <Text
        style={[
          isSm ? textStyles.labelSmall : textStyles.labelMedium,
          { color: text },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}
