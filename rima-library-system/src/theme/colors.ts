/**
 * Centralized color tokens for مكتبة ريما
 * Changing a value here updates the entire application.
 * Components must consume colors ONLY from this file (via Tailwind classes that map to these values).
 */
export const colors = {
  // ── Brand Primary (Deep Pink) ─────────────────────────────
  primary: '#b0004a',
  primaryLight: '#ffd9de',
  primaryDim: '#ffb2bf',
  primaryContainer: '#d81b60',
  onPrimary: '#ffffff',
  onPrimaryContainer: '#fff2f3',
  onPrimaryFixed: '#3f0016',
  onPrimaryFixedVariant: '#90003b',
  inversePrimary: '#ffb2bf',

  // ── Brand Secondary (Gold) ────────────────────────────────
  secondary: '#735c00',
  secondaryContainer: '#fed65b',
  secondaryFixed: '#ffe088',
  secondaryFixedDim: '#e9c349',
  onSecondary: '#ffffff',
  onSecondaryContainer: '#745c00',
  onSecondaryFixed: '#241a00',
  onSecondaryFixedVariant: '#574500',

  // ── Tertiary (Neutral Gray) ───────────────────────────────
  tertiary: '#585858',
  tertiaryContainer: '#717070',
  tertiaryFixed: '#e4e2e1',
  tertiaryFixedDim: '#c8c6c6',
  onTertiary: '#ffffff',
  onTertiaryContainer: '#f8f5f4',
  onTertiaryFixed: '#1b1c1c',
  onTertiaryFixedVariant: '#474747',

  // ── Surface Scale ─────────────────────────────────────────
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f3f4f5',
  surfaceContainer: '#edeeef',
  surfaceContainerHigh: '#e7e8e9',
  surfaceContainerHighest: '#e1e3e4',
  surface: '#f8f9fa',
  surfaceDim: '#d9dadb',
  surfaceBright: '#f8f9fa',
  surfaceVariant: '#e1e3e4',
  surfaceTint: '#bc004f',
  onSurface: '#191c1d',
  onSurfaceVariant: '#5a4044',
  inverseSurface: '#2e3132',
  inverseOnSurface: '#f0f1f2',

  // ── Outline ───────────────────────────────────────────────
  outline: '#8e6f74',
  outlineVariant: '#e3bdc3',

  // ── Error ─────────────────────────────────────────────────
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  onErrorContainer: '#93000a',

  // ── Background ────────────────────────────────────────────
  background: '#f8f9fa',
  onBackground: '#191c1d',

  // ── Status ───────────────────────────────────────────────
  success: '#1a7a3f',
  successContainer: '#d4f4e2',
  warning: '#7a5c00',
  warningContainer: '#ffe08a',
} as const

export type ColorToken = keyof typeof colors
