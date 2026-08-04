/**
 * WebTopbar — Desktop topbar
 */

import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons }    from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useAppTheme }  from '@/theme/themeContext';
import { textStyles }   from '@/theme/typography';
import { spacing }      from '@/theme/spacing';
import { ExchangeRateWidget } from '@/components/ui/ExchangeRateWidget';

export function WebTopbar({ title }: { title?: string }) {
  const colors = useAppTheme();
  const { user } = useAuthStore();

  return (
    <View style={{
      height: 64,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing[4],
      gap: spacing[2],
      ...Platform.select({ web: { backdropFilter: 'blur(12px)' } as any }),
    }}>
      {/* Right: Title */}
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        {title && <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>{title}</Text>}
      </View>

      {/* Left: Actions */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1.5] }}>
        {/* Exchange Rate Widget */}
        <ExchangeRateWidget />
        {/* Search */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', gap: spacing[1.5],
          backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border,
          borderRadius: 999, paddingHorizontal: spacing[3], paddingVertical: spacing[1.5], width: 160,
        }}>
          <Ionicons name="search-outline" size={14} color={colors.textTertiary} />
          <TextInput
            placeholder="بحث سريع..." placeholderTextColor={colors.textTertiary}
            style={[{ flex: 1, fontSize: 13, color: colors.textPrimary, textAlign: 'right' }, { outlineStyle: 'none' } as any]}
          />
        </View>

        {/* Notifications */}
        <TouchableOpacity style={{ padding: spacing[2], borderRadius: 12 }}>
          <Ionicons name="notifications-outline" size={18} color={colors.textSecondary} />
          <View style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
        </TouchableOpacity>

        {/* Avatar */}
        <View style={{
          width: 32, height: 32, borderRadius: 16,
          backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={[textStyles.labelMedium, { color: colors.primary }]}>
            {user?.name?.charAt(0) ?? 'ر'}
          </Text>
        </View>
      </View>
    </View>
  );
}
