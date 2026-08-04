import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import Animated       from 'react-native-reanimated';
import { useFadeIn }  from '@/utils/animations';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing }    from '@/theme/spacing';

interface LoadingStateProps {
  message?:    string;
  fullScreen?: boolean;
  size?:       'small' | 'large';
}

export function LoadingState({ message = 'جارٍ التحميل...', fullScreen = false, size = 'large' }: LoadingStateProps) {
  const colors   = useAppTheme();
  const animStyle = useFadeIn();
  return (
    <Animated.View style={[animStyle, { flex: fullScreen ? 1 : undefined, alignItems: 'center', justifyContent: 'center', padding: spacing[10], gap: spacing[3] }]}>
      <ActivityIndicator size={size} color={colors.primary} />
      <Text style={[textStyles.bodySmall, { color: colors.textTertiary }]}>{message}</Text>
    </Animated.View>
  );
}

export function SkeletonBlock({ width = '100%', height = 16, radius = 8 }: { width?: number | string; height?: number; radius?: number }) {
  const colors = useAppTheme();
  return (
    <View style={{ width: width as any, height, borderRadius: radius, backgroundColor: colors.surfaceMuted, overflow: 'hidden' }} />
  );
}
