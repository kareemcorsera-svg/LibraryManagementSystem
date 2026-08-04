/**
 * SectionTitle — Section header with optional action link
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles }  from '@/theme/typography';
import { spacing }     from '@/theme/spacing';

interface SectionTitleProps {
  title:         string;
  actionLabel?:  string;
  onAction?:     () => void;
}

export function SectionTitle({ title, actionLabel, onAction }: SectionTitleProps) {
  const colors = useAppTheme();
  return (
    <View style={{
      flexDirection:  'row',
      alignItems:     'center',
      justifyContent: 'space-between',
      marginBottom:   spacing[3],
    }}>
      {actionLabel && onAction && (
        <TouchableOpacity onPress={onAction} hitSlop={8}>
          <Text style={[textStyles.labelMedium, { color: colors.primary }]}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
      <Text style={[textStyles.h4, { color: colors.textPrimary }]}>
        {title}
      </Text>
    </View>
  );
}
