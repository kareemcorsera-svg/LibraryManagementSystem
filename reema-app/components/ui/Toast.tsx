/**
 * Toast — Animated notification toast
 */

import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
} from 'react-native-reanimated';
import { Ionicons }       from '@expo/vector-icons';
import { useAppTheme }    from '@/theme/themeContext';
import { textStyles }     from '@/theme/typography';
import { spacing }        from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { shadows }        from '@/theme/shadows';
import type { Toast as ToastType } from '@/types';

interface ToastItemProps {
  toast:     ToastType;
  onDismiss: (id: string) => void;
}

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const colors = useAppTheme();

  // Built inside component so it reacts to theme changes
  const TOAST_CONFIG = {
    success: { bg: colors.successLight, text: colors.successDark, icon: 'checkmark-circle',   border: colors.success },
    error:   { bg: colors.errorLight,   text: colors.errorDark,   icon: 'close-circle',        border: colors.error   },
    warning: { bg: colors.warningLight, text: colors.warningDark, icon: 'warning',             border: colors.warning },
    info:    { bg: colors.infoLight,    text: colors.infoDark,    icon: 'information-circle',  border: colors.info    },
  } as const;

  const cfg        = TOAST_CONFIG[toast.type];
  const translateY = useSharedValue(-80);
  const opacity    = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 18, stiffness: 200 });
    opacity.value    = withTiming(1, { duration: 200 });
    return () => {
      translateY.value = withTiming(-80, { duration: 200 });
      opacity.value    = withTiming(0,   { duration: 200 });
    };
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity:   opacity.value,
  }));

  return (
    <Animated.View style={style}>
      <View style={{
        flexDirection:   'row',
        alignItems:      'center',
        gap:             spacing[3],
        backgroundColor: cfg.bg,
        borderRadius:    componentRadius.cardSm,
        padding:         spacing[3],
        borderLeftWidth: 4,
        borderLeftColor: cfg.border,
        ...shadows.md,
      }}>
        <TouchableOpacity onPress={() => onDismiss(toast.id)} hitSlop={8}>
          <Ionicons name="close" size={18} color={cfg.text} />
        </TouchableOpacity>
        <Text style={[textStyles.labelMedium, { color: cfg.text, flex: 1, textAlign: 'right' }]}>
          {toast.message}
        </Text>
        <Ionicons name={cfg.icon as any} size={22} color={cfg.border} />
      </View>
    </Animated.View>
  );
}

interface ToastContainerProps {
  toasts:    ToastType[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;
  return (
    <View style={{
      position:      'absolute',
      top:           60,
      left:          spacing[4],
      right:         spacing[4],
      zIndex:        9999,
      gap:           spacing[2],
      pointerEvents: 'box-none',
    }}>
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </View>
  );
}
