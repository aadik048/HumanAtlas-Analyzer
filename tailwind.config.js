/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#05070C',
          900: '#080B12',
          850: '#0B101A',
          800: '#0E141F',
          700: '#141C2B',
          600: '#1B2638',
        },
        mist: {
          50: '#F4F7FB',
          100: '#E6ECF5',
          200: '#C7D2E2',
          300: '#9BABC2',
          400: '#71829C',
          500: '#516077',
        },
        system: {
          cardio: '#D45A5A',
          respiratory: '#5EBAD8',
          nervous: '#9D8AEB',
          digestive: '#E2A554',
          urinary: '#DDA05F',
          skeletal: '#BFC8D6',
          muscular: '#D16A4B',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 24px 70px -24px rgba(0, 0, 0, 0.75), inset 0 1px 0 0 rgba(255, 255, 255, 0.045)',
        lift: '0 12px 36px -12px rgba(0, 0, 0, 0.65)',
      },
      backdropBlur: {
        glass: '22px',
      },
    },
  },
  plugins: [],
}
