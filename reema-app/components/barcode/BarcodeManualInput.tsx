/**
 * Barcode Manual Input Component - خيار بديل لإدخال الباركود يدوياً
 */

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';

interface BarcodeManualInputProps {
  onSubmit: (barcode: string) => void;
  onScanPress?: () => void;
}

export function BarcodeManualInput({ onSubmit, onScanPress }: BarcodeManualInputProps) {
  const colors = useAppTheme();
  const [barcode, setBarcode] = useState('');

  const handleSubmit = () => {
    if (barcode.trim()) {
      onSubmit(barcode.trim());
      setBarcode('');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <Text style={[textStyles.labelMedium, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
        إدخال الباركود يدوياً
      </Text>
      
      <View style={styles.inputContainer}>
        <TextInput
          value={barcode}
          onChangeText={setBarcode}
          placeholder="أدخل رقم الباركود..."
          placeholderTextColor={colors.textTertiary}
          keyboardType="numeric"
          returnKeyType="search"
          onSubmitEditing={handleSubmit}
          style={[
            styles.input,
            textStyles.bodyMedium,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              color: colors.textPrimary,
            },
          ]}
        />
        
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!barcode.trim()}
          style={[
            styles.submitButton,
            {
              backgroundColor: barcode.trim() ? colors.primary : colors.surfaceSubtle,
            },
          ]}
        >
          <Ionicons 
            name="search" 
            size={20} 
            color={barcode.trim() ? colors.primaryContrast : colors.textTertiary} 
          />
        </TouchableOpacity>
      </View>

      {onScanPress && (
        <TouchableOpacity
          onPress={onScanPress}
          style={[
            styles.scanButton,
            {
              backgroundColor: colors.primaryLight,
              borderColor: colors.primary,
            },
          ]}
        >
          <Ionicons name="camera-outline" size={18} color={colors.primary} />
          <Text style={[textStyles.labelSmall, { color: colors.primary, marginRight: spacing[2] }]}>
            أو امسح الباركود
          </Text>
        </TouchableOpacity>
      )}

      <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'center', marginTop: spacing[2] }]}>
        يمكنك إدخال الباركود يدوياً أو استخدام الكاميرا للمسح
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing[4],
    borderRadius: componentRadius.card,
    ...shadows.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  input: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderRadius: componentRadius.input,
    paddingHorizontal: spacing[3],
    textAlign: 'right',
  },
  submitButton: {
    width: 48,
    height: 48,
    borderRadius: componentRadius.buttonSm,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: componentRadius.buttonSm,
    borderWidth: 1,
    marginTop: spacing[3],
  },
});
