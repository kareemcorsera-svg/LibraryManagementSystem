/**
 * NotificationBanner — In-app notification banner (works in Expo Go)
 * Appears at the top of the screen like a real notification
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';

export interface BannerNotification {
  id:      string;
  title:   string;
  message: string;
  type:    'warning' | 'error' | 'success' | 'info';
}

interface Props {
  notification: BannerNotification | null;
  onDismiss:    () => void;
}

export function NotificationBanner({ notification, onDismiss }: Props) {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (notification) {
      // Slide in
      Animated.parallel([
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 15, stiffness: 150 }),
        Animated.timing(opacity,    { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();

      // Auto dismiss after 4 seconds
      const timer = setTimeout(() => dismiss(), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification?.id]);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: -120, duration: 250, useNativeDriver: true }),
      Animated.timing(opacity,    { toValue: 0,    duration: 250, useNativeDriver: true }),
    ]).start(() => onDismiss());
  };

  if (!notification) return null;

  const typeConfig = {
    warning: { bg: colors.warningLight,  icon: 'warning-outline',         color: colors.warning  },
    error:   { bg: colors.errorLight,    icon: 'close-circle-outline',     color: colors.error    },
    success: { bg: colors.successLight,  icon: 'checkmark-circle-outline', color: colors.success  },
    info:    { bg: colors.infoLight,     icon: 'information-circle-outline', color: colors.info   },
  }[notification.type];

  return (
    <Animated.View
      style={{
        position:   'absolute',
        top:        insets.top + spacing[2],
        left:       spacing[4],
        right:      spacing[4],
        zIndex:     9999,
        transform:  [{ translateY }],
        opacity,
      }}
    >
      <TouchableOpacity activeOpacity={0.95} onPress={dismiss}>
        <View style={{
          flexDirection:    'row',
          alignItems:       'center',
          gap:              spacing[3],
          backgroundColor:  typeConfig.bg,
          borderRadius:     componentRadius.card,
          padding:          spacing[3],
          borderLeftWidth:  4,
          borderLeftColor:  typeConfig.color,
          ...shadows.xl,
        }}>
          <TouchableOpacity onPress={dismiss} hitSlop={8}>
            <Ionicons name="close" size={18} color={typeConfig.color} />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'flex-end', gap: 2 }}>
            <Text style={[textStyles.labelMedium, { color: typeConfig.color }]}>
              {notification.title}
            </Text>
            <Text style={[textStyles.caption, { color: colors.textSecondary }]} numberOfLines={2}>
              {notification.message}
            </Text>
          </View>
          <View style={{
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: `${typeConfig.color}20`,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Ionicons name={typeConfig.icon as any} size={20} color={typeConfig.color} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
