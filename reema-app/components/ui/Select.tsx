/**
 * Select — Dropdown select using BottomSheet
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons }        from '@expo/vector-icons';
import { BottomSheet }     from './BottomSheet';
import { useAppTheme }     from '@/theme/themeContext';
import { componentRadius } from '@/theme/radius';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';
import type { SelectOption } from '@/types';

interface SelectProps {
  label?:       string;
  placeholder?: string;
  value?:       string;
  options:      SelectOption[];
  onChange:     (value: string) => void;
  error?:       string;
  required?:    boolean;
}

export function Select({
  label, placeholder = 'اختر...', value, options, onChange, error, required,
}: SelectProps) {
  const colors   = useAppTheme();
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={{ gap: 6 }}>
      {label && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <Text style={[textStyles.labelMedium, { color: colors.textSecondary }]}>{label}</Text>
          {required && <Text style={{ color: colors.error, fontSize: 14 }}>*</Text>}
        </View>
      )}

      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={{
          flexDirection:     'row',
          alignItems:        'center',
          justifyContent:    'space-between',
          borderWidth:       1.5,
          borderColor:       error ? colors.error : open ? colors.primary : colors.border,
          borderRadius:      componentRadius.input,
          backgroundColor:   colors.surfaceSubtle,
          paddingHorizontal: spacing[3],
          paddingVertical:   spacing[3],
        }}
      >
        <Ionicons name="chevron-down" size={16} color={colors.textTertiary} />
        <Text style={[textStyles.bodyMedium, { color: selected ? colors.textPrimary : colors.textTertiary }]}>
          {selected?.label ?? placeholder}
        </Text>
      </TouchableOpacity>

      {error && (
        <Text style={[textStyles.caption, { color: colors.error, textAlign: 'right' }]}>
          {error}
        </Text>
      )}

      <BottomSheet visible={open} onClose={() => setOpen(false)} title={label}>
        <FlatList
          data={options}
          keyExtractor={(o) => o.value}
          ItemSeparatorComponent={() => (
            <View style={{ height: 1, backgroundColor: colors.borderLight }} />
          )}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => { onChange(item.value); setOpen(false); }}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing[3] }}
            >
              {value === item.value && <Ionicons name="checkmark" size={18} color={colors.primary} />}
              <Text style={[textStyles.bodyMedium, {
                color: value === item.value ? colors.primary : colors.textPrimary,
                flex: 1, textAlign: 'right',
              }]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </BottomSheet>
    </View>
  );
}
