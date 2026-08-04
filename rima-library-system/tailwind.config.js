/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary (Deep Pink) — maps to class: text-primary-DEFAULT, bg-primary-light, etc.
        primary: {
          DEFAULT: '#b0004a',
          light:   '#ffd9de',
          dim:     '#ffb2bf',
          dark:    '#920042',
          container: '#d81b60',
          on:      '#ffffff',
          'on-container': '#fff2f3',
          'on-fixed':         '#3f0016',
          'on-fixed-variant': '#90003b',
          fixed:   '#ffd9de',
          'fixed-dim': '#ffb2bf',
        },
        // Secondary (Gold)
        secondary: {
          DEFAULT: '#735c00',
          container: '#fed65b',
          fixed:   '#ffe088',
          'fixed-dim': '#e9c349',
          on:      '#ffffff',
          'on-container': '#745c00',
          'on-fixed': '#241a00',
          'on-fixed-variant': '#574500',
        },
        // Tertiary (Neutral)
        tertiary: {
          DEFAULT: '#585858',
          container: '#717070',
          fixed:   '#e4e2e1',
          'fixed-dim': '#c8c6c6',
          on:      '#ffffff',
          'on-container': '#f8f5f4',
          'on-fixed': '#1b1c1c',
          'on-fixed-variant': '#474747',
        },
        // Surface scale
        surface: {
          DEFAULT:             '#f8f9fa',
          dim:                 '#d9dadb',
          bright:              '#f8f9fa',
          tint:                '#bc004f',
          variant:             '#e1e3e4',
          'container-lowest':  '#ffffff',
          'container-low':     '#f3f4f5',
          'container':         '#edeeef',
          'container-high':    '#e7e8e9',
          'container-highest': '#e1e3e4',
          on:                  '#191c1d',
          'on-variant':        '#5a4044',
          inverse:             '#2e3132',
          'inverse-on':        '#f0f1f2',
        },
        // Outline
        outline: {
          DEFAULT: '#8e6f74',
          variant: '#e3bdc3',
        },
        // Error
        error: {
          DEFAULT:      '#ba1a1a',
          container:    '#ffdad6',
          on:           '#ffffff',
          'on-container': '#93000a',
        },
        // Background
        background: '#f8f9fa',
        'on-background': '#191c1d',
        'inverse-primary': '#ffb2bf',
      },

      fontFamily: {
        sans: ['"Noto Sans Arabic"', '"Be Vietnam Pro"', 'sans-serif'],
      },

      borderRadius: {
        sm:      '0.25rem',
        DEFAULT: '0.5rem',
        md:      '0.75rem',
        lg:      '1rem',
        xl:      '1.5rem',
        '2xl':   '1.5rem',
        '3xl':   '2rem',
        full:    '9999px',
      },

      boxShadow: {
        'glow-primary':  '0 0 20px rgba(176, 0, 74, 0.18)',
        'glow-secondary':'0 0 20px rgba(115, 92, 0, 0.15)',
        card:            '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover':    '0 4px 12px rgba(0,0,0,0.10)',
        modal:           '0 20px 60px rgba(0,0,0,0.15)',
        sidebar:         '-4px 0 20px rgba(0,0,0,0.08)',
      },

      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
      animation: {
        shimmer: 'shimmer 3s linear infinite',
      },
    },
  },
  plugins: [],
}
