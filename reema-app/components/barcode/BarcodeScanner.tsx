/**
 * Barcode Scanner Component
 * Note: Disabled in Expo Go - requires Development Build
 */

import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

export function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const colors = useAppTheme();

  // Barcode scanner not available in Expo Go
  return (
    <View style={{ 
      flex: 1, 
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing[6],
    }}>
      <View style={{
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: colors.warningLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing[4],
      }}>
        <Ionicons name="camera-off-outline" size={50} color={colors.warning} />
      </View>

      <Text style={[textStyles.h3, { color: colors.textPrimary, textAlign: 'center', marginBottom: spacing[3] }]}>
        ماسح الباركود غير متاح
      </Text>

      <Text style={[textStyles.body, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[6] }]}>
        ميزة مسح الباركود بالكاميرا تحتاج{'\n'}Development Build وغير متوفرة في Expo Go
      </Text>

      <View style={{ gap: spacing[3], width: '100%' }}>
        <Button
          label="استخدام الإدخال اليدوي"
          onPress={onClose}
          variant="primary"
          fullWidth
          icon={<Ionicons name="keypad-outline" size={18} color={colors.primaryContrast} />}
        />

        <Button
          label="رجوع"
          onPress={onClose}
          variant="outline"
          fullWidth
        />
      </View>

      <View style={{
        marginTop: spacing[8],
        padding: spacing[4],
        backgroundColor: colors.surfaceVariant,
        borderRadius: 12,
        width: '100%',
      }}>
        <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'center' }]}>
          💡 لتفعيل ماسح الباركود:{'\n'}
          قم ببناء Development Build باستخدام:{'\n'}
          npx expo run:android
        </Text>
      </View>
    </View>
  );
}
