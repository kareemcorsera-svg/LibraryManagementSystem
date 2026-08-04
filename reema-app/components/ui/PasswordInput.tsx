import React, { useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons }   from '@expo/vector-icons';
import { Input }      from './Input';
import { useAppTheme } from '@/theme/themeContext';
import type { TextInputProps, ViewStyle } from 'react-native';

interface PasswordInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  label?:          string;
  error?:          string;
  containerStyle?: ViewStyle;
  required?:       boolean;
}

export function PasswordInput({ ...props }: PasswordInputProps) {
  const colors   = useAppTheme();
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      secureTextEntry={!visible}
      leftIcon={
        <TouchableOpacity onPress={() => setVisible((v) => !v)} hitSlop={8}>
          <Ionicons
            name={visible ? 'eye-outline' : 'eye-off-outline'}
            size={20}
            color={colors.textTertiary}
          />
        </TouchableOpacity>
      }
    />
  );
}
