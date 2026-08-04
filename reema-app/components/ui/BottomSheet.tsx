import React, { useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, TouchableWithoutFeedback, ScrollView, StyleSheet, type ViewStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons }        from '@expo/vector-icons';
import { useAppTheme }     from '@/theme/themeContext';
import { componentRadius } from '@/theme/radius';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';

interface BottomSheetProps {
  visible:     boolean;
  onClose:     () => void;
  title?:      string;
  children:    React.ReactNode;
  snapHeight?: number | 'auto';
  scrollable?: boolean;
  style?:      ViewStyle;
}

export function BottomSheet({ visible, onClose, title, children, snapHeight = 'auto', scrollable = false, style }: BottomSheetProps) {
  const colors     = useAppTheme();
  const translateY = useSharedValue(600);
  const opacity    = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value    = withTiming(1, { duration: 250 });
      translateY.value = withSpring(0, { damping: 20, stiffness: 200 });
    } else {
      opacity.value    = withTiming(0, { duration: 200 });
      translateY.value = withTiming(600, { duration: 250 });
    }
  }, [visible]);

  const sheetStyle   = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const Content = scrollable ? ScrollView : View;

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[backdropStyle, StyleSheet.absoluteFillObject, { backgroundColor: colors.overlay }]} />
      </TouchableWithoutFeedback>
      <Animated.View style={[sheetStyle, { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.surface, borderTopLeftRadius: componentRadius.bottomSheet, borderTopRightRadius: componentRadius.bottomSheet, maxHeight: snapHeight === 'auto' ? '90%' : snapHeight, overflow: 'hidden' }, style]}>
        <View style={{ alignItems: 'center', paddingTop: spacing[3] }}>
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong }} />
        </View>
        {title && (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing[4], paddingVertical: spacing[3] }}>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
            <Text style={[textStyles.h4, { color: colors.textPrimary }]}>{title}</Text>
            <View style={{ width: 22 }} />
          </View>
        )}
        <Content style={{ padding: spacing[4] }}>{children}</Content>
      </Animated.View>
    </Modal>
  );
}
