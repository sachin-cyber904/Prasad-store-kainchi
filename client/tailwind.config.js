/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        saffron: { DEFAULT: '#E8741E', dark: '#BF5A0C' },
        maroon: { DEFAULT: '#7A1F1F', dark: '#5C1515' },
        cream: { DEFAULT: '#FFF6E8', deep: '#F7E6CC' },
        ink: '#2B2B2B',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['Poppins', '"Noto Sans Devanagari"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
