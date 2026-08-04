import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark'

export const BRAND_COLORS = [
  { value: '#b0004a', label: 'وردي — ريما'   },
  { value: '#1a73e8', label: 'أزرق'           },
  { value: '#2e7d32', label: 'أخضر'           },
  { value: '#7b1fa2', label: 'بنفسجي'         },
  { value: '#e65100', label: 'برتقالي'        },
] as const

export type BrandColor = typeof BRAND_COLORS[number]['value']

interface ThemeStore {
  mode:       ThemeMode
  brandColor: BrandColor
  setMode:       (mode: ThemeMode) => void
  setBrandColor: (color: BrandColor) => void
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      mode:       'light',
      brandColor: '#b0004a',
      setMode:       (mode)       => set({ mode }),
      setBrandColor: (brandColor) => set({ brandColor }),
    }),
    { name: 'rima-theme' },
  ),
)
