/**
 * مكتبة ريما — Spacing System
 * Based on 4px grid
 */

export const spacing = {
  0:    0,
  0.5:  2,
  1:    4,
  1.5:  6,
  2:    8,
  2.5:  10,
  3:    12,
  3.5:  14,
  4:    16,
  5:    20,
  6:    24,
  7:    28,
  8:    32,
  9:    36,
  10:   40,
  11:   44,
  12:   48,
  14:   56,
  16:   64,
  20:   80,
  24:   96,
  28:   112,
  32:   128,
  36:   144,
  40:   160,
  48:   192,
  56:   224,
  64:   256,
} as const;

/** Semantic spacing aliases */
export const layout = {
  screenPaddingH:   spacing[4],   // 16 — horizontal screen padding
  screenPaddingV:   spacing[5],   // 20 — vertical screen padding
  cardPadding:      spacing[4],   // 16
  sectionGap:       spacing[6],   // 24
  itemGap:          spacing[3],   // 12
  tightGap:         spacing[2],   // 8
  looseGap:         spacing[8],   // 32
  headerHeight:     spacing[14],  // 56
  tabBarHeight:     spacing[16],  // 64 + safe area
  fabSize:          spacing[14],  // 56
  iconSize: {
    xs:  16,
    sm:  20,
    md:  24,
    lg:  28,
    xl:  32,
  },
  avatarSize: {
    sm:  32,
    md:  40,
    lg:  48,
    xl:  64,
    '2xl': 80,
  },
} as const;

export type SpacingKey = keyof typeof spacing;
