import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons }    from '@expo/vector-icons';
import Animated        from 'react-native-reanimated';
import { useScaleIn }  from '@/utils/animations';
import { useAppTheme } from '@/theme/themeContext';
import { Button }      from './Button';
import { textStyles }  from '@/theme/typography';
import { spacing }     from '@/theme/spacing';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'حدث خطأ، يرجى المحاولة مجدداً', onRetry }: ErrorStateProps) {
  const colors   = useAppTheme();
  const animStyle = useScaleIn();
  return (
    <Animated.View style={[animStyle, { alignItems: 'center', justifyContent: 'center', padding: spacing[10], gap: spacing[3] }]}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.errorLight, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="alert-circle-outline" size={32} color={colors.error} />
      </View>
      <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'center' }]}>حدث خطأ</Text>
      <Text style={[textStyles.bodySmall, { color: colors.textSecondary, textAlign: 'center', maxWidth: 260 }]}>{message}</Text>
      {onRetry && (
        <Button label="إعادة المحاولة" onPress={onRetry} variant="outline" size="md"
          icon={<Ionicons name="refresh-outline" size={16} color={colors.primary} />} iconPosition="right" />
      )}
    </Animated.View>
  );
}
