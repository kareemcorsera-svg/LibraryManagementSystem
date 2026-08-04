/**
 * Card — Base card container with press animation
 */

import React from 'react';
import { TouchableOpacity, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useCardLift }     from '@/utils/animations';
import { useAppTheme }     from '@/theme/themeContext';
import { componentRadius } from '@/theme/radius';
import { shadows }         from '@/theme/shadows';
import { spacing }         from '@/theme/spacing';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface CardProps {
  children:   React.ReactNode;
  onPress?:   () => void;
  style?:     ViewStyle;
  padding?:   number;
  shadow?:    'none' | 'sm' | 'card' | 'cardMd';
  radius?:    number;
  border?:    boolean;
}

export function Card({
  children,
  onPress,
  style,
  padding = spacing[4],
  shadow  = 'card',
  radius  = componentRadius.card,
  border  = false,
}: CardProps) {
  const colors = useAppTheme();
  const { style: animStyle, onPressIn, onPressOut } = useCardLift();

  const containerStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderRadius:    radius,
    padding,
    ...(shadow !== 'none' ? shadows[shadow] : {}),
    ...(border ? { borderWidth: 1, borderColor: colors.borderLight } : {}),
  };

  if (onPress) {
    return (
      <Animated.View style={animStyle}>
        <AnimatedTouchable
          onPress={onPress}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          activeOpacity={0.95}
          style={[containerStyle, style]}
        >
          {children}
        </AnimatedTouchable>
      </Animated.View>
    );
  }

  return (
    <View style={[containerStyle, style]}>
      {children}
    </View>
  );
}
