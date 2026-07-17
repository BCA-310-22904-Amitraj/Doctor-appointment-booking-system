/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff8ff', 100: '#dbeefe', 200: '#bfe0fe', 300: '#93cdfd',
          400: '#60b1fa', 500: '#3b94f6', 600: '#2576eb', 700: '#1d60d7',
          800: '#1e50ae', 900: '#1f4589',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 10px 40px -10px rgb(37 118 235 / 0.18)' },
    },
  },
  plugins: [],
};
