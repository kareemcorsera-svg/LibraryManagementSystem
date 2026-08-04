/**
 * AppThemeProvider — Global theme system
 *
 * Strategy: React Context with a real state value.
 * When theme/brandColor changes → new colors object is created →
 * every consumer of useAppTheme() re-renders automatically.
 */

import React, { createContext, useContext, useMemo } from 'react';
import { useSettingsStore, BRAND_COLORS, type BrandColor, type ThemeMode } from '@/store/settingsStore';

// ── Base light colors ─────────────────────────────────────────
const BASE_COLORS = {
  // Brand (overridden per brandColor)
  primary:          '#C7005A',
  primaryLight:     '#F8D5E5',
  primaryLighter:   '#FFF0F6',
  primaryDark:      '#920042',
  primaryContrast:  '#FFFFFF',

  // Secondary
  secondary:        '#EFC84A',
  secondaryLight:   '#FDF3D0',
  secondaryDark:    '#C9A020',
  secondaryContrast: '#1F2937',

  // Backgrounds (overridden in dark mode)
  background:       '#FAFAFB',
  surface:          '#FFFFFF',
  surfaceElevated:  '#FFFFFF',
  surfaceSubtle:    '#F9FAFB',
  surfaceMuted:     '#F3F4F6',

  // Text (overridden in dark mode)
  textPrimary:      '#1F2937',
  textSecondary:    '#6B7280',
  textTertiary:     '#9CA3AF',
  textDisabled:     '#D1D5DB',
  textInverse:      '#FFFFFF',
  textPrimaryBrand: '#C7005A',

  // Borders (overridden in dark mode)
  border:           '#E5E7EB',
  borderLight:      '#F3F4F6',
  borderStrong:     '#D1D5DB',
  borderPrimary:    '#F8D5E5',

  // Status
  success:          '#10B981',
  successLight:     '#D1FAE5',
  successDark:      '#065F46',
  warning:          '#F59E0B',
  warningLight:     '#FEF3C7',
  warningDark:      '#92400E',
  error:            '#EF4444',
  errorLight:       '#FEE2E2',
  errorDark:        '#991B1B',
  info:             '#3B82F6',
  infoLight:        '#DBEAFE',
  infoDark:         '#1E40AF',

  // Misc
  overlay:          'rgba(0, 0, 0, 0.5)',
  overlayLight:     'rgba(0, 0, 0, 0.3)',
  transparent:      'transparent',
};

export type AppColors = typeof BASE_COLORS;

// ── Per-brand palettes ─────────────────────────────────────────
const PALETTES: Record<BrandColor, Partial<AppColors>> = {
  '#C7005A': {
    primary:          '#C7005A',
    primaryLight:     '#F8D5E5',
    primaryLighter:   '#FFF0F6',
    primaryDark:      '#920042',
    primaryContrast:  '#FFFFFF',
    textPrimaryBrand: '#C7005A',
    borderPrimary:    '#F8D5E5',
  },
  '#1a73e8': {
    primary:          '#1a73e8',
    primaryLight:     '#d2e3fc',
    primaryLighter:   '#e8f0fe',
    primaryDark:      '#1558b0',
    primaryContrast:  '#FFFFFF',
    textPrimaryBrand: '#1a73e8',
    borderPrimary:    '#d2e3fc',
  },
  '#2e7d32': {
    primary:          '#2e7d32',
    primaryLight:     '#c8e6c9',
    primaryLighter:   '#e8f5e9',
    primaryDark:      '#1b5e20',
    primaryContrast:  '#FFFFFF',
    textPrimaryBrand: '#2e7d32',
    borderPrimary:    '#c8e6c9',
  },
  '#7b1fa2': {
    primary:          '#7b1fa2',
    primaryLight:     '#e1bee7',
    primaryLighter:   '#f3e5f5',
    primaryDark:      '#4a0072',
    primaryContrast:  '#FFFFFF',
    textPrimaryBrand: '#7b1fa2',
    borderPrimary:    '#e1bee7',
  },
  '#e65100': {
    primary:          '#e65100',
    primaryLight:     '#ffe0cc',
    primaryLighter:   '#fff3e0',
    primaryDark:      '#bf360c',
    primaryContrast:  '#FFFFFF',
    textPrimaryBrand: '#e65100',
    borderPrimary:    '#ffe0cc',
  },
};

// ── Dark mode overrides ────────────────────────────────────────
const DARK_OVERRIDES: Partial<AppColors> = {
  background:      '#111827',
  surface:         '#1F2937',
  surfaceElevated: '#1F2937',
  surfaceSubtle:   '#243040',
  surfaceMuted:    '#2D3748',
  textPrimary:     '#F9FAFB',
  textSecondary:   '#D1D5DB',
  textTertiary:    '#9CA3AF',
  textDisabled:    '#6B7280',
  border:          '#374151',
  borderLight:     '#2D3748',
  borderStrong:    '#4B5563',
};

// ── Build a complete colors object ────────────────────────────
function buildColors(brandColor: BrandColor, mode: ThemeMode): AppColors {
  const palette = PALETTES[brandColor] ?? PALETTES['#C7005A'];
  const modeOverrides = mode === 'dark' ? DARK_OVERRIDES : {};
  return { ...BASE_COLORS, ...palette, ...modeOverrides };
}

// ── Context ───────────────────────────────────────────────────
const ThemeContext = createContext<AppColors>(buildColors('#C7005A', 'light'));

// ── Provider ──────────────────────────────────────────────────
export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, brandColor } = useSettingsStore();

  const themeColors = useMemo(
    () => buildColors(brandColor as BrandColor, theme),
    [brandColor, theme],
  );

  return (
    <ThemeContext.Provider value={themeColors}>
      {children}
    </ThemeContext.Provider>
  );
}

// ── Consumer hook ─────────────────────────────────────────────
/** Use this in every component that needs theme-aware colors */
export function useAppTheme(): AppColors {
  return useContext(ThemeContext);
}

/**
 * Legacy shim — kept for backward compatibility.
 * Components that call useThemeTick() will still compile;
 * they just won't need it anymore since useAppTheme() handles reactivity.
 */
export function useThemeTick() {
  // no-op — reactivity is now handled by Context
  useAppTheme();
}

// ── Mutable colors shim (for components reading colors directly) ──
// We export a proxy so that `import { colors } from '@/theme/colors'`
// still works in components, but they must call useThemeTick() or
// useAppTheme() to get reactive updates.
export { buildColors };
