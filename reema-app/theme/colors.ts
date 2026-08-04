/**
 * مكتبة ريما — Centralized Color System
 * Changing values here updates the entire application.
 */

export const palette = {
  // ── Pink Brand ──────────────────────────────────────────────
  pink50:  '#FFF0F6',
  pink100: '#FFD6E8',
  pink200: '#F8A8C8',
  pink300: '#F07AAA',
  pink400: '#E04D8C',
  pink500: '#C7005A',   // Primary
  pink600: '#A8004C',
  pink700: '#920042',   // Primary Dark
  pink800: '#700033',
  pink900: '#4D0024',

  // ── Gold ────────────────────────────────────────────────────
  gold400: '#F5D87A',
  gold500: '#EFC84A',   // Secondary
  gold600: '#C9A020',
  gold100: '#FDF3D0',

  // ── Neutral ─────────────────────────────────────────────────
  white:   '#FFFFFF',
  gray50:  '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
  black:   '#000000',

  // ── Status ──────────────────────────────────────────────────
  green50:  '#ECFDF5',
  green100: '#D1FAE5',
  green500: '#10B981',
  green700: '#065F46',

  yellow50:  '#FFFBEB',
  yellow100: '#FEF3C7',
  yellow500: '#F59E0B',
  yellow700: '#92400E',

  red50:  '#FFF5F5',
  red100: '#FEE2E2',
  red500: '#EF4444',
  red700: '#991B1B',

  blue50:  '#EFF6FF',
  blue100: '#DBEAFE',
  blue500: '#3B82F6',
  blue700: '#1E40AF',
} as const;

export const colors = {
  // ── Primary Brand ────────────────────────────────────────────
  primary:          palette.pink500,
  primaryLight:     palette.pink100,
  primaryLighter:   palette.pink50,
  primaryDark:      palette.pink700,
  primaryContrast:  palette.white,

  // ── Secondary Brand ─────────────────────────────────────────
  secondary:        palette.gold500,
  secondaryLight:   palette.gold100,
  secondaryDark:    palette.gold600,
  secondaryContrast: palette.gray800,

  // ── Background & Surfaces ───────────────────────────────────
  background:       '#FAFAFB',
  surface:          palette.white,
  surfaceElevated:  palette.white,
  surfaceSubtle:    palette.gray50,
  surfaceMuted:     palette.gray100,

  // ── Text ─────────────────────────────────────────────────────
  textPrimary:      palette.gray800,
  textSecondary:    palette.gray500,
  textTertiary:     palette.gray400,
  textDisabled:     palette.gray300,
  textInverse:      palette.white,
  textPrimaryBrand: palette.pink500,

  // ── Border ──────────────────────────────────────────────────
  border:           palette.gray200,
  borderLight:      palette.gray100,
  borderStrong:     palette.gray300,
  borderPrimary:    palette.pink200,

  // ── Status: Success ─────────────────────────────────────────
  success:          palette.green500,
  successLight:     palette.green100,
  successDark:      palette.green700,

  // ── Status: Warning ─────────────────────────────────────────
  warning:          palette.yellow500,
  warningLight:     palette.yellow100,
  warningDark:      palette.yellow700,

  // ── Status: Error ───────────────────────────────────────────
  error:            palette.red500,
  errorLight:       palette.red100,
  errorDark:        palette.red700,

  // ── Status: Info ────────────────────────────────────────────
  info:             palette.blue500,
  infoLight:        palette.blue100,
  infoDark:         palette.blue700,

  // ── Overlay ─────────────────────────────────────────────────
  overlay:          'rgba(0, 0, 0, 0.5)',
  overlayLight:     'rgba(0, 0, 0, 0.3)',

  // ── Transparent ─────────────────────────────────────────────
  transparent:      'transparent',
} as const;

export type ColorKey = keyof typeof colors;
export type PaletteKey = keyof typeof palette;
