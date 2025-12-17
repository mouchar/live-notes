/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom color palette - warm, paper-like aesthetic
        parchment: {
          50: '#fdfbf7',
          100: '#faf5eb',
          200: '#f5edd9',
          300: '#ede0c0',
          400: '#e2cda0',
          500: '#d4b67d',
          600: '#c49c5c',
          700: '#a67d42',
          800: '#8a6538',
          900: '#725331',
        },
        ink: {
          50: '#f6f6f7',
          100: '#e2e3e5',
          200: '#c5c6ca',
          300: '#a1a3a9',
          400: '#7d8088',
          500: '#62656d',
          600: '#4e5057',
          700: '#414347',
          800: '#38393d',
          900: '#1a1b1e',
          950: '#0d0e10',
        },
        accent: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        serif: ['Newsreader', 'Georgia', 'serif'],
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            color: theme('colors.ink.800'),
            a: {
              color: theme('colors.accent.600'),
              '&:hover': {
                color: theme('colors.accent.700'),
              },
            },
            code: {
              color: theme('colors.ink.700'),
              backgroundColor: theme('colors.parchment.200'),
              padding: '0.125rem 0.25rem',
              borderRadius: '0.25rem',
              fontWeight: '400',
            },
            'code::before': {
              content: '""',
            },
            'code::after': {
              content: '""',
            },
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
