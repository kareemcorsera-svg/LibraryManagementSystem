/**
 * Input — Base text input with label, error, and icon support
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { componentRadius } from '@/theme/radius';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';
import { useAppTheme } from '@/theme/themeContext';

export interface InputProps extends TextInputProps {
  label?:          string;
  error?:          string;
  hint?:           string;
  leftIcon?:       React.ReactNode;
  rightIcon?:      React.ReactNode;
  containerStyle?: ViewStyle;
  required?:       boolean;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  required,
  style,
  ...props
}: InputProps) {
  const colors = useAppTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
    ? colors.primary
    : colors.border;

  return (
    <View style={[{ gap: 6 }, containerStyle]}>
      {/* Label */}
      {label && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <Text
            style={[
              textStyles.labelMedium,
              { color: colors.textSecondary, textAlign: 'right' },
            ]}
          >
            {label}
          </Text>
          {required && (
            <Text style={{ color: colors.error, fontSize: 14 }}>*</Text>
          )}
        </View>
      )}

      {/* Input row */}
      <View
        style={{
          flexDirection:     'row',
          alignItems:        'center',
          borderWidth:       1.5,
          borderColor,
          borderRadius:      componentRadius.input,
          backgroundColor:   focused ? colors.surface : colors.surfaceSubtle,
          paddingHorizontal: spacing[3],
          gap:               spacing[2],
        }}
      >
        {leftIcon && (
          <View style={{ opacity: focused ? 1 : 0.5 }}>{leftIcon}</View>
        )}

        <TextInput
          style={[
            {
              flex:             1,
              paddingVertical:  spacing[3],
              color:            colors.textPrimary,
              textAlign:        'right',
              writingDirection: 'rtl',
            },
            textStyles.bodyMedium,
            style,
          ]}
          placeholderTextColor={colors.textTertiary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />

        {rightIcon && (
          <View style={{ opacity: focused ? 1 : 0.5 }}>{rightIcon}</View>
        )}
      </View>

      {/* Error / Hint */}
      {(error || hint) && (
        <Text
          style={[
            textStyles.caption,
            {
              color:     error ? colors.error : colors.textTertiary,
              textAlign: 'right',
            },
          ]}
        >
          {error ?? hint}
        </Text>
      )}
    </View>
  );
}
