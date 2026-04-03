/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#1C3A2B',
          light: '#2D5A43',
          dark: '#0F2118',
        },
        cream: {
          DEFAULT: '#F5EFE0',
          dark: '#E8DFD0',
        },
        terracotta: {
          DEFAULT: '#C4612A',
          light: '#D4783F',
          dark: '#A3501F',
        },
        gold: {
          DEFAULT: '#D4A853',
          light: '#E0BE78',
          dark: '#B8923E',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
    },
  },
  plugins: [],
};
