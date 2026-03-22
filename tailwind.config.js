/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        bg:      '#060b14',
        surface: '#0c1422',
        card:    '#101d2e',
        card2:   '#162338',
        border:  '#1c2d42',
        primary: '#00e5b0',
        accent:  '#7c6af0',
      },
    },
  },
  plugins: [],
}
