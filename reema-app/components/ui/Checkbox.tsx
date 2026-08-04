import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Ionicons }   from '@expo/vector-icons';
import { useAppTheme } from '@/theme/themeContext';
import { radius }     from '@/theme/radius';
import { textStyles } from '@/theme/typography';
import { spacing }    from '@/theme/spacing';

interface CheckboxProps {
  value:     boolean;
  onChange:  (val: boolean) => void;
  label?:    string;
  disabled?: boolean;
}

export function Checkbox({ value, onChange, label, disabled }: CheckboxProps) {
  const colors = useAppTheme();
  const scale  = useSharedValue(value ? 1 : 0);

  React.useEffect(() => {
    scale.value = withSpring(value ? 1 : 0, { damping: 15, stiffness: 300 });
  }, [value]);

  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <TouchableOpacity
      onPress={() => !disabled && onChange(!value)}
      disabled={disabled} activeOpacity={0.8}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], opacity: disabled ? 0.5 : 1 }}
    >
      <View style={{
        width: 22, height: 22, borderRadius: radius.sm, borderWidth: 2,
        borderColor: value ? colors.primary : colors.borderStrong,
        backgroundColor: value ? colors.primary : 'transparent',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Animated.View style={checkStyle}>
          <Ionicons name="checkmark" size={14} color={colors.primaryContrast} />
        </Animated.View>
      </View>
      {label && <Text style={[textStyles.bodyMedium, { color: colors.textPrimary }]}>{label}</Text>}
    </TouchableOpacity>
  );
}
