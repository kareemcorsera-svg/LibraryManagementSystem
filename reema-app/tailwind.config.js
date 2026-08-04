/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // ── Brand ──────────────────────────────────
        primary: {
          DEFAULT: '#C7005A',
          light:   '#F8D5E5',
          dark:    '#920042',
          50:      '#FFF0F6',
          100:     '#FFD6E8',
          200:     '#F8A8C8',
          300:     '#F07AAA',
          400:     '#E04D8C',
          500:     '#C7005A',
          600:     '#A8004C',
          700:     '#920042',
          800:     '#700033',
          900:     '#4D0024',
        },
        secondary: {
          DEFAULT: '#EFC84A',
          light:   '#FDF3D0',
          dark:    '#C9A020',
        },
        // ── Neutral ────────────────────────────────
        background: '#FAFAFB',
        surface:    '#FFFFFF',
        // ── Text ───────────────────────────────────
        'text-primary':   '#1F2937',
        'text-secondary': '#6B7280',
        'text-tertiary':  '#9CA3AF',
        'text-disabled':  '#D1D5DB',
        // ── Border ─────────────────────────────────
        border: {
          DEFAULT: '#E5E7EB',
          light:   '#F3F4F6',
          strong:  '#D1D5DB',
        },
        // ── Status ─────────────────────────────────
        success: {
          DEFAULT: '#10B981',
          light:   '#D1FAE5',
          dark:    '#065F46',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light:   '#FEF3C7',
          dark:    '#92400E',
        },
        error: {
          DEFAULT: '#EF4444',
          light:   '#FEE2E2',
          dark:    '#991B1B',
        },
        info: {
          DEFAULT: '#3B82F6',
          light:   '#DBEAFE',
          dark:    '#1E40AF',
        },
        // ── Surface variants ───────────────────────
        'surface-elevated': '#FFFFFF',
        'surface-subtle':   '#F9FAFB',
        'surface-muted':    '#F3F4F6',
      },
      fontFamily: {
        'arabic':        ['Cairo', 'sans-serif'],
        'arabic-bold':   ['Cairo-Bold', 'sans-serif'],
        'arabic-medium': ['Cairo-Medium', 'sans-serif'],
        'arabic-semi':   ['Cairo-SemiBold', 'sans-serif'],
        'arabic-light':  ['Cairo-Light', 'sans-serif'],
      },
      borderRadius: {
        'xs':  '4px',
        'sm':  '8px',
        'md':  '12px',
        'lg':  '16px',
        'xl':  '20px',
        '2xl': '24px',
        '3xl': '32px',
        'full': '9999px',
      },
      boxShadow: {
        'card':   '0 2px 8px rgba(0,0,0,0.06)',
        'card-md':'0 4px 16px rgba(0,0,0,0.08)',
        'card-lg':'0 8px 32px rgba(0,0,0,0.10)',
        'primary':'0 4px 14px rgba(199,0,90,0.30)',
      },
    },
  },
  plugins: [],
};
