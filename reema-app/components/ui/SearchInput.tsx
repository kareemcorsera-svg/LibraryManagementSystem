/**
 * SearchInput — Styled search bar with clear button
 */

import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons }         from '@expo/vector-icons';
import { componentRadius }  from '@/theme/radius';
import { textStyles }       from '@/theme/typography';
import { spacing }          from '@/theme/spacing';
import { shadows }          from '@/theme/shadows';
import { useAppTheme } from '@/theme/themeContext';

interface SearchInputProps {
  value:          string;
  onChangeText:   (text: string) => void;
  placeholder?:   string;
  onClear?:       () => void;
  autoFocus?:     boolean;
}

export function SearchInput({
  value,
  onChangeText,
  placeholder = 'ابحث...',
  onClear,
  autoFocus   = false,
}: SearchInputProps) {
  const colors = useAppTheme();
  return (
    <View
      style={{
        flexDirection:    'row',
        alignItems:       'center',
        backgroundColor:  colors.surface,
        borderRadius:     componentRadius.input,
        borderWidth:      1.5,
        borderColor:      value ? colors.primary : colors.border,
        paddingHorizontal: spacing[3],
        gap:              spacing[2],
        ...shadows.xs,
      }}
    >
      <Ionicons name="search-outline" size={20} color={colors.textTertiary} />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        autoFocus={autoFocus}
        returnKeyType="search"
        style={[
          textStyles.bodyMedium,
          {
            flex:            1,
            paddingVertical: spacing[3],
            color:           colors.textPrimary,
            textAlign:       'right',
            writingDirection: 'rtl',
          },
        ]}
      />

      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => { onChangeText(''); onClear?.(); }}
          hitSlop={8}
        >
          <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
        </TouchableOpacity>
      )}
    </View>
  );
}
