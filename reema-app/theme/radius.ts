/**
 * مكتبة ريما — Border Radius System
 */

export const radius = {
  none: 0,
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
} as const;

/** Semantic radius aliases */
export const componentRadius = {
  button:     radius.lg,    // 16
  buttonSm:   radius.md,    // 12
  card:       radius.xl,    // 20
  cardSm:     radius.lg,    // 16
  input:      radius.lg,    // 16
  modal:      radius['2xl'],// 24
  bottomSheet: radius['3xl'],// 32
  badge:      radius.full,
  chip:       radius.full,
  avatar:     radius.full,
  image:      radius.lg,
  tag:        radius.sm,
  // Aliases for convenience
  md:         radius.md,    // 12
  full:       radius.full,  // 9999
} as const;

export type RadiusKey = keyof typeof radius;
