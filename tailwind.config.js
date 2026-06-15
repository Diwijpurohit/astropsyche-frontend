/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cosmic: {
          50: '#f5f0ff',
          100: '#ede5ff',
          200: '#dcceff',
          300: '#c3a8ff',
          400: '#a574ff',
          500: '#8b3dff',
          600: '#7916ff',
          700: '#6b08eb',
          800: '#5a0ac4',
          900: '#4a0d9e',
          950: '#2d0066',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
      }
    }
  },
  plugins: []
}
