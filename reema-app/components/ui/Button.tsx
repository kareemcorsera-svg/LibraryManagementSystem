/**
 * Button — Primary reusable button component
 * Variants: primary | secondary | outline | ghost | danger
 * Sizes:    sm | md | lg
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  View,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { componentRadius }from '@/theme/radius';
import { shadows }        from '@/theme/shadows';
import { textStyles }     from '@/theme/typography';
import { useAppTheme } from '@/theme/themeContext';

// ── Types ─────────────────────────────────────────────────────
type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size    = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label:        string;
  onPress:      () => void;
  variant?:     Variant;
  size?:        Size;
  icon?:        React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?:     boolean;
  disabled?:    boolean;
  fullWidth?:   boolean;
  style?:       ViewStyle;
  textStyle?:   TextStyle;
}

// ── Style maps ────────────────────────────────────────────────
const sizeStyles: Record<Size, { container: ViewStyle; text: TextStyle }> = {
  sm: {
    container: { paddingHorizontal: 14, paddingVertical: 8,  borderRadius: componentRadius.buttonSm },
    text:      { ...textStyles.buttonSm },
  },
  md: {
    container: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: componentRadius.button },
    text:      { ...textStyles.button },
  },
  lg: {
    container: { paddingHorizontal: 24, paddingVertical: 16, borderRadius: componentRadius.button },
    text:      { fontSize: 17, fontFamily: textStyles.button.fontFamily },
  },
};

// ── Component ─────────────────────────────────────────────────
export function Button({
  label,
  onPress,
  variant     = 'primary',
  size        = 'md',
  icon,
  iconPosition = 'right',
  loading     = false,
  disabled    = false,
  fullWidth   = false,
  style,
  textStyle,
}: ButtonProps) {
  const colors = useAppTheme();

  const containerStyles: Record<Variant, ViewStyle> = {
    primary:   { backgroundColor: colors.primary,   ...shadows.primary },
    secondary: { backgroundColor: colors.secondary, ...shadows.sm },
    outline:   { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
    ghost:     { backgroundColor: 'transparent' },
    danger:    { backgroundColor: colors.error, ...shadows.sm },
  };

  const labelColors: Record<Variant, string> = {
    primary:   colors.primaryContrast,
    secondary: colors.secondaryContrast,
    outline:   colors.primary,
    ghost:     colors.textSecondary,
    danger:    colors.primaryContrast,
  };

  const isDisabled = disabled || loading;
  const color      = labelColors[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
      style={[
        {
          flexDirection:  'row',
          alignItems:     'center',
          justifyContent: 'center',
          gap:            8,
        },
        containerStyles[variant],
        sizeStyles[size].container,
        fullWidth && { width: '100%' },
        isDisabled && { opacity: 0.5 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <>
          {icon && iconPosition === 'left'  && <View>{icon}</View>}
          <Text style={[sizeStyles[size].text, { color }, textStyle]}>
            {label}
          </Text>
          {icon && iconPosition === 'right' && <View>{icon}</View>}
        </>
      )}
    </TouchableOpacity>
  );
}
