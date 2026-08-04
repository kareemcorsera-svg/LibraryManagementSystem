/**
 * Avatar — User / entity avatar with fallback initials
 */

import React from 'react';
import { View, Text, Image } from 'react-native';
import { useAppTheme } from '@/theme/themeContext';
import { radius }      from '@/theme/radius';
import { textStyles }  from '@/theme/typography';
import { getInitials } from '@/utils';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface AvatarProps {
  name:     string;
  image?:   string;
  size?:    AvatarSize;
  bgColor?: string;
}

const SIZES: Record<AvatarSize, { dim: number; font: number }> = {
  sm:    { dim: 32, font: 12 },
  md:    { dim: 40, font: 14 },
  lg:    { dim: 48, font: 16 },
  xl:    { dim: 64, font: 20 },
  '2xl': { dim: 80, font: 26 },
};

function colorFromName(name: string): string {
  const hues = [0, 30, 60, 120, 180, 210, 240, 270, 300, 330];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const hue = hues[Math.abs(hash) % hues.length];
  return `hsl(${hue}, 65%, 55%)`;
}

export function Avatar({ name, image, size = 'md', bgColor }: AvatarProps) {
  const colors        = useAppTheme();
  const { dim, font } = SIZES[size];
  const bg            = bgColor ?? colorFromName(name);
  const initials      = getInitials(name);

  return (
    <View
      style={{
        width:           dim,
        height:          dim,
        borderRadius:    radius.full,
        backgroundColor: image ? 'transparent' : bg,
        overflow:        'hidden',
        alignItems:      'center',
        justifyContent:  'center',
      }}
    >
      {image ? (
        <Image
          source={{ uri: image }}
          style={{ width: dim, height: dim }}
          resizeMode="cover"
        />
      ) : (
        <Text style={[textStyles.labelMedium, { color: colors.primaryContrast, fontSize: font }]}>
          {initials}
        </Text>
      )}
    </View>
  );
}
