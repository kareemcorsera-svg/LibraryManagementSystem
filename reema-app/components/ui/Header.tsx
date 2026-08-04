/**
 * Header — Screen header with back button, title, actions
 */

import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { useRouter }       from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons }        from '@expo/vector-icons';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';
import { shadows }         from '@/theme/shadows';
import { useAppTheme } from '@/theme/themeContext';

interface HeaderAction {
  icon:      string;
  onPress:   () => void;
  badge?:    number;
  label?:    string;
  color?:    string;
}

interface HeaderProps {
  title:           string;
  subtitle?:       string;
  showBack?:       boolean;
  onBack?:         () => void;
  actions?:        HeaderAction[];
  transparent?:    boolean;
  bordered?:       boolean;
}

export function Header({
  title,
  subtitle,
  showBack     = false,
  onBack,
  actions      = [],
  transparent  = false,
  bordered     = true,
}: HeaderProps) {
  const colors  = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const topPad  = Platform.OS === 'ios' ? insets.top : insets.top + spacing[1];

  const handleBack = () => {
    if (onBack) onBack();
    else router.back();
  };

  return (
    <View
      style={{
        paddingTop:        topPad,
        paddingHorizontal: spacing[4],
        paddingBottom:     spacing[3],
        backgroundColor:   transparent ? 'transparent' : colors.surface,
        flexDirection:     'row',
        alignItems:        'center',
        justifyContent:    'space-between',
        ...(bordered && !transparent ? {
          borderBottomWidth: 1,
          borderBottomColor: colors.borderLight,
        } : {}),
        ...(transparent ? {} : shadows.xs),
      }}
    >
      {/* Left: Actions */}
      <View style={{ flexDirection: 'row', gap: spacing[1], minWidth: 80, justifyContent: 'flex-start' }}>
        {actions.map((action, i) => (
          <TouchableOpacity
            key={i}
            onPress={action.onPress}
            hitSlop={8}
            style={{
              width:           36,
              height:          36,
              borderRadius:    18,
              backgroundColor: colors.surfaceMuted,
              alignItems:      'center',
              justifyContent:  'center',
            }}
          >
            <Ionicons name={action.icon as any} size={20} color={action.color ?? colors.textSecondary} />
            {action.badge ? (
              <View style={{
                position:        'absolute',
                top:             2,
                right:           2,
                minWidth:        14,
                height:          14,
                borderRadius:    7,
                backgroundColor: colors.primary,
                alignItems:      'center',
                justifyContent:  'center',
              }}>
                <Text style={{ color: colors.primaryContrast, fontSize: 9, fontWeight: 'bold' }}>
                  {action.badge > 9 ? '9+' : action.badge}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </View>

      {/* Center: Title */}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'center' }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[textStyles.caption, { color: colors.textSecondary }]} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right: Back or spacer */}
      <View style={{ minWidth: 80, alignItems: 'flex-end' }}>
        {showBack && (
          <TouchableOpacity
            onPress={handleBack}
            hitSlop={8}
            style={{
              width:           36,
              height:          36,
              borderRadius:    18,
              backgroundColor: colors.surfaceMuted,
              alignItems:      'center',
              justifyContent:  'center',
            }}
          >
            <Ionicons name="arrow-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
