/**
 * ThemeProvider — applies dark class + brand color CSS vars to <html>
 * Mount this once at the app root. No UI rendered.
 */
import { useEffect } from 'react'
import { useThemeStore } from '@/store'

// Pre-compute light values per brand color
const BRAND_PALETTES: Record<string, { light: string; dark: string; glow: string }> = {
  '#b0004a': { light: '#ffd9de', dark: '#920042', glow: 'rgba(176,0,74,0.18)' },
  '#1a73e8': { light: '#d2e3fc', dark: '#1558b0', glow: 'rgba(26,115,232,0.18)' },
  '#2e7d32': { light: '#c8e6c9', dark: '#1b5e20', glow: 'rgba(46,125,50,0.18)' },
  '#7b1fa2': { light: '#e1bee7', dark: '#4a0072', glow: 'rgba(123,31,162,0.18)' },
  '#e65100': { light: '#ffe0cc', dark: '#bf360c', glow: 'rgba(230,81,0,0.18)' },
}

export function ThemeProvider() {
  const { mode, brandColor } = useThemeStore()

  useEffect(() => {
    const html = document.documentElement

    // Toggle dark class
    if (mode === 'dark') {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }
  }, [mode])

  useEffect(() => {
    const html = document.documentElement
    const palette = BRAND_PALETTES[brandColor] ?? BRAND_PALETTES['#b0004a']

    html.style.setProperty('--color-primary',       brandColor)
    html.style.setProperty('--color-primary-light', palette.light)
    html.style.setProperty('--color-primary-dark',  palette.dark)
    html.style.setProperty('--color-primary-glow',  palette.glow)
  }, [brandColor])

  return null
}
