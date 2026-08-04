/**
 * مكتبة ريما — Typography System
 * Cairo font family (Arabic-optimized)
 */

import { Platform } from 'react-native';

export const fontFamily = {
  regular:    Platform.select({ ios: 'Cairo',         android: 'Cairo-Regular',  default: 'Cairo' }),
  medium:     Platform.select({ ios: 'Cairo-Medium',  android: 'Cairo-Medium',   default: 'Cairo-Medium' }),
  semiBold:   Platform.select({ ios: 'Cairo-SemiBold',android: 'Cairo-SemiBold', default: 'Cairo-SemiBold' }),
  bold:       Platform.select({ ios: 'Cairo-Bold',    android: 'Cairo-Bold',     default: 'Cairo-Bold' }),
  extraBold:  Platform.select({ ios: 'Cairo-ExtraBold',android:'Cairo-ExtraBold',default: 'Cairo-ExtraBold' }),
  light:      Platform.select({ ios: 'Cairo-Light',   android: 'Cairo-Light',    default: 'Cairo-Light' }),
} as const;

export const fontSize = {
  xs:   11,
  sm:   13,
  base: 15,
  md:   16,
  lg:   18,
  xl:   20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
} as const;

export const lineHeight = {
  xs:   16,
  sm:   20,
  base: 24,
  md:   26,
  lg:   28,
  xl:   32,
  '2xl': 36,
  '3xl': 40,
  '4xl': 44,
  '5xl': 52,
} as const;

export const letterSpacing = {
  tight:  -0.5,
  normal:  0,
  wide:    0.5,
  wider:   1,
} as const;

/** Semantic text styles */
export const textStyles = {
  // Display
  displayLarge: {
    fontFamily:   fontFamily.extraBold,
    fontSize:     fontSize['5xl'],
    lineHeight:   lineHeight['5xl'],
    letterSpacing: letterSpacing.tight,
  },
  displayMedium: {
    fontFamily:   fontFamily.bold,
    fontSize:     fontSize['4xl'],
    lineHeight:   lineHeight['4xl'],
    letterSpacing: letterSpacing.tight,
  },
  // Headings
  h1: {
    fontFamily:   fontFamily.bold,
    fontSize:     fontSize['3xl'],
    lineHeight:   lineHeight['3xl'],
    letterSpacing: letterSpacing.tight,
  },
  h2: {
    fontFamily:   fontFamily.bold,
    fontSize:     fontSize['2xl'],
    lineHeight:   lineHeight['2xl'],
  },
  h3: {
    fontFamily:   fontFamily.semiBold,
    fontSize:     fontSize.xl,
    lineHeight:   lineHeight.xl,
  },
  h4: {
    fontFamily:   fontFamily.semiBold,
    fontSize:     fontSize.lg,
    lineHeight:   lineHeight.lg,
  },
  // Body
  bodyLarge: {
    fontFamily:   fontFamily.regular,
    fontSize:     fontSize.md,
    lineHeight:   lineHeight.md,
  },
  bodyMedium: {
    fontFamily:   fontFamily.regular,
    fontSize:     fontSize.base,
    lineHeight:   lineHeight.base,
  },
  bodySmall: {
    fontFamily:   fontFamily.regular,
    fontSize:     fontSize.sm,
    lineHeight:   lineHeight.sm,
  },
  // Labels
  labelLarge: {
    fontFamily:   fontFamily.semiBold,
    fontSize:     fontSize.base,
    lineHeight:   lineHeight.base,
  },
  labelMedium: {
    fontFamily:   fontFamily.medium,
    fontSize:     fontSize.sm,
    lineHeight:   lineHeight.sm,
  },
  labelSmall: {
    fontFamily:   fontFamily.medium,
    fontSize:     fontSize.xs,
    lineHeight:   lineHeight.xs,
  },
  // Caption
  caption: {
    fontFamily:   fontFamily.regular,
    fontSize:     fontSize.xs,
    lineHeight:   lineHeight.xs,
  },
  // Button
  button: {
    fontFamily:   fontFamily.semiBold,
    fontSize:     fontSize.base,
    lineHeight:   lineHeight.base,
  },
  buttonSm: {
    fontFamily:   fontFamily.semiBold,
    fontSize:     fontSize.sm,
    lineHeight:   lineHeight.sm,
  },
} as const;
