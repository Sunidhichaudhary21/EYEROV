/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#0A1E42',
          900: '#0F2E66',
          800: '#1140A0',
          700: '#164BB4',
          600: '#1B57C6',
        },
        brand: {
          50: '#EFF5FE',
          100: '#DCE9FC',
          200: '#C7DCFC',
          300: '#9BC1FA',
          400: '#4F88EA',
          500: '#1A58C9',
          600: '#1146A6',
          700: '#0E3B8D',
        },
        ice: {
          50: '#F8FAFD',
          100: '#F5F8FE',
          200: '#EEF4FE',
          300: '#E6EFFC',
        },
      },
      boxShadow: {
        card: '0 10px 30px -15px rgba(30, 64, 175, 0.12), 0 1px 3px 0 rgba(15, 23, 42, 0.04)',
        'card-hover': '0 16px 38px -16px rgba(30, 64, 175, 0.18), 0 2px 6px -2px rgba(15, 23, 42, 0.05)',
      },
    },
  },
  plugins: [],
};
