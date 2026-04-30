/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mercosul: {
          DEFAULT: '#003399',
          dark: '#002277',
          light: '#0044BB',
          stripe: '#003399',
        },
        plate: {
          bg: '#DEDEDE',
          border: '#AAAAAA',
          shine: '#F0F0F0',
        },
        premium: {
          DEFAULT: '#7C3AED',
          dark: '#6D28D9',
          light: '#8B5CF6',
        },
        success: '#16A34A',
        danger: '#DC2626',
        warning: '#D97706',
        accent: '#FFB800',
      },
      fontFamily: {
        plate: ['"Arial Black"', 'Impact', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    }
  },
  plugins: []
}
