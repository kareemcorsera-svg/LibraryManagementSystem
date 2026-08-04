import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons }    from '@expo/vector-icons';
import Animated        from 'react-native-reanimated';
import { useScaleIn }  from '@/utils/animations';
import { useAppTheme } from '@/theme/themeContext';
import { Button }      from './Button';
import { textStyles }  from '@/theme/typography';
import { spacing }     from '@/theme/spacing';

interface EmptyStateProps {
  icon?:        string;
  title:        string;
  message?:     string;
  actionLabel?: string;
  onAction?:    () => void;
}

export function EmptyState({ icon = 'file-tray-outline', title, message, actionLabel, onAction }: EmptyStateProps) {
  const colors   = useAppTheme();
  const animStyle = useScaleIn();
  return (
    <Animated.View style={[animStyle, { alignItems: 'center', justifyContent: 'center', padding: spacing[10], gap: spacing[3] }]}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primaryLighter, alignItems: 'center', justifyContent: 'center', marginBottom: spacing[1] }}>
        <Ionicons name={icon as any} size={36} color={colors.primary} />
      </View>
      <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'center' }]}>{title}</Text>
      {message && <Text style={[textStyles.bodySmall, { color: colors.textSecondary, textAlign: 'center', maxWidth: 260 }]}>{message}</Text>}
      {actionLabel && onAction && <Button label={actionLabel} onPress={onAction} variant="primary" size="md" style={{ marginTop: spacing[2] }} />}
    </Animated.View>
  );
}
