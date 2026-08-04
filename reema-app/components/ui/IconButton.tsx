import React from 'react';
import { TouchableOpacity, type ViewStyle } from 'react-native';
import Animated        from 'react-native-reanimated';
import { useButtonPress } from '@/utils/animations';
import { useAppTheme }    from '@/theme/themeContext';
import { componentRadius } from '@/theme/radius';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'surface';
type Shape   = 'circle' | 'square';
type Size    = 'sm' | 'md' | 'lg';

interface IconButtonProps {
  icon:       React.ReactNode;
  onPress:    () => void;
  variant?:   Variant;
  shape?:     Shape;
  size?:      Size;
  disabled?:  boolean;
  style?:     ViewStyle;
  accessibilityLabel?: string;
}

const SIZES: Record<Size, number> = { sm: 32, md: 40, lg: 48 };

export function IconButton({ icon, onPress, variant = 'surface', shape = 'circle', size = 'md', disabled = false, style, accessibilityLabel }: IconButtonProps) {
  const colors = useAppTheme();
  const { style: animStyle, onPressIn, onPressOut } = useButtonPress();
  const dim = SIZES[size];

  const BG: Record<Variant, string> = {
    primary: colors.primary, secondary: colors.secondary,
    outline: 'transparent', ghost: 'transparent', surface: colors.surfaceMuted,
  };
  const BORDER: Record<Variant, string | undefined> = {
    primary: undefined, secondary: undefined,
    outline: colors.border, ghost: undefined, surface: undefined,
  };

  return (
    <Animated.View style={animStyle}>
      <AnimatedTouchable
        onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut}
        disabled={disabled} activeOpacity={0.8} accessibilityLabel={accessibilityLabel}
        style={[{
          width: dim, height: dim, alignItems: 'center', justifyContent: 'center',
          backgroundColor: BG[variant],
          borderRadius: shape === 'circle' ? componentRadius.full : componentRadius.md,
          borderWidth: BORDER[variant] ? 1 : 0,
          borderColor: BORDER[variant],
        }, disabled && { opacity: 0.5 }, style]}
      >
        {icon}
      </AnimatedTouchable>
    </Animated.View>
  );
}
