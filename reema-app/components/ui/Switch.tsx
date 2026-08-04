import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
  interpolateColor, useDerivedValue,
} from 'react-native-reanimated';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles }  from '@/theme/typography';
import { spacing }     from '@/theme/spacing';

interface SwitchProps {
  value:     boolean;
  onChange:  (val: boolean) => void;
  label?:    string;
  subtitle?: string;
  disabled?: boolean;
}

export function Switch({ value, onChange, label, subtitle, disabled }: SwitchProps) {
  const colors   = useAppTheme();
  const progress = useSharedValue(value ? 1 : 0);

  React.useEffect(() => {
    progress.value = withSpring(value ? 1 : 0, { damping: 18, stiffness: 200 });
  }, [value]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 20 }],
  }));

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.borderStrong, colors.primary]),
  }));

  return (
    <TouchableOpacity
      onPress={() => !disabled && onChange(!value)}
      disabled={disabled}
      activeOpacity={0.8}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[3], opacity: disabled ? 0.5 : 1 }}
    >
      <Animated.View style={[trackStyle, { width: 48, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center' }]}>
        <Animated.View style={[thumbStyle, { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.surface, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.15, shadowRadius: 2, elevation: 2 }]} />
      </Animated.View>
      {(label || subtitle) && (
        <View style={{ flex: 1, alignItems: 'flex-end', gap: 2 }}>
          {label    && <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>{label}</Text>}
          {subtitle && <Text style={[textStyles.caption,    { color: colors.textSecondary }]}>{subtitle}</Text>}
        </View>
      )}
    </TouchableOpacity>
  );
}
