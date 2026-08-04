/**
 * مكتبة ريما — Shadow System
 * Cross-platform shadows (iOS + Android)
 */

import { Platform } from 'react-native';

type Shadow = {
  shadowColor:   string;
  shadowOffset:  { width: number; height: number };
  shadowOpacity: number;
  shadowRadius:  number;
  elevation:     number;
};

const createShadow = (
  color: string,
  offsetY: number,
  opacity: number,
  blurRadius: number,
  elevation: number
): Shadow => ({
  shadowColor:   color,
  shadowOffset:  { width: 0, height: offsetY },
  shadowOpacity: Platform.OS === 'ios' ? opacity : 1,
  shadowRadius:  blurRadius,
  elevation,
});

export const shadows = {
  none: {
    shadowColor:   'transparent',
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius:  0,
    elevation:     0,
  },
  xs:  createShadow('#000000', 1,  0.04, 2,  1),
  sm:  createShadow('#000000', 2,  0.06, 4,  2),
  md:  createShadow('#000000', 4,  0.08, 8,  4),
  lg:  createShadow('#000000', 8,  0.10, 16, 8),
  xl:  createShadow('#000000', 12, 0.12, 24, 12),

  // Card shadow
  card:   createShadow('#000000', 2, 0.06, 8,  3),
  cardMd: createShadow('#000000', 4, 0.08, 12, 6),
  cardLg: createShadow('#000000', 8, 0.10, 20, 10),

  // Brand shadow (pink glow)
  primary:      createShadow('#C7005A', 4, 0.30, 12, 8),
  primaryLight: createShadow('#C7005A', 2, 0.15, 8,  4),
} as const;

export type ShadowKey = keyof typeof shadows;
