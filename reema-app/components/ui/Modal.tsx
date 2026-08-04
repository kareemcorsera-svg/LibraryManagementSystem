/**
 * Modal — Centered overlay modal with animation
 */

import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  type ViewStyle,
} from 'react-native';
import { Ionicons }        from '@expo/vector-icons';
import { componentRadius } from '@/theme/radius';
import { shadows }         from '@/theme/shadows';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';
import { useAppTheme } from '@/theme/themeContext';

type ModalSize = 'sm' | 'md' | 'lg' | 'full';

interface ModalProps {
  visible:    boolean;
  onClose:    () => void;
  title?:     string;
  children:   React.ReactNode;
  size?:      ModalSize;
  scrollable?: boolean;
  showClose?:  boolean;
  footer?:    React.ReactNode;
  style?:     ViewStyle;
}

const MAX_WIDTHS: Record<ModalSize, string | number> = {
  sm:   340,
  md:   420,
  lg:   560,
  full: '100%',
};

export function Modal({
  visible,
  onClose,
  title,
  children,
  size       = 'md',
  scrollable = false,
  showClose  = true,
  footer,
  style,
}: ModalProps) {
  const colors = useAppTheme();
  const Content = scrollable ? ScrollView : View;

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{
          flex:            1,
          backgroundColor: colors.overlay,
          alignItems:      'center',
          justifyContent:  'center',
          padding:         spacing[4],
        }}>
          <TouchableWithoutFeedback>
            <View style={[
              {
                width:           '100%',
                maxWidth:        MAX_WIDTHS[size] as number,
                backgroundColor: colors.surface,
                borderRadius:    componentRadius.modal,
                ...shadows.xl,
                overflow:        'hidden',
              },
              style,
            ]}>
              {/* Header */}
              {(title || showClose) && (
                <View style={{
                  flexDirection:   'row',
                  alignItems:      'center',
                  justifyContent:  'space-between',
                  padding:         spacing[4],
                  borderBottomWidth: 1,
                  borderBottomColor: colors.borderLight,
                }}>
                  {showClose && (
                    <TouchableOpacity onPress={onClose} hitSlop={8}>
                      <Ionicons name="close" size={22} color={colors.textSecondary} />
                    </TouchableOpacity>
                  )}
                  {title && (
                    <Text style={[textStyles.h4, { color: colors.textPrimary, flex: 1, textAlign: 'right' }]}>
                      {title}
                    </Text>
                  )}
                </View>
              )}

              {/* Body */}
              <Content style={{ padding: spacing[4] }}>
                {children}
              </Content>

              {/* Footer */}
              {footer && (
                <View style={{
                  padding:       spacing[4],
                  borderTopWidth: 1,
                  borderTopColor: colors.borderLight,
                }}>
                  {footer}
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}
