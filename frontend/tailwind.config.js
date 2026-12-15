/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fintech: {
          50: '#eef6ff',
          100: '#d9eaff',
          200: '#bbd9fe',
          300: '#8cc0fe',
          400: '#559cfc',
          500: '#2b78f6',
          600: '#1a59eb',
          700: '#1444d8',
          800: '#1638ae',
          900: '#173389',
          950: '#0f2055',
        },
        navy: {
          800: '#0f172a',
          850: '#0b1120',
          900: '#070d18',
          950: '#030712'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
