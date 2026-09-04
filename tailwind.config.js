/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kids: {
          orange: {
            50: '#fff8f0',
            100: '#ffedd8',
            200: '#ffd6aa',
            300: '#ffb574',
            400: '#ff8c3b',
            500: '#ff6b00',
            600: '#e65100',
            700: '#b83b00',
            800: '#8c2c00',
            900: '#5c1d00',
          },
          dark: '#121212',
          black: '#0a0a0a',
          bg: '#fff7f2',
        }
      },
      boxShadow: {
        'kid': '0 8px 25px -5px rgba(255, 107, 0, 0.15), 0 4px 10px -6px rgba(0, 0, 0, 0.05)',
        'kid-lg': '0 15px 35px -5px rgba(255, 107, 0, 0.22), 0 8px 15px -6px rgba(0, 0, 0, 0.08)',
        'kid-dark': '0 10px 30px -5px rgba(0, 0, 0, 0.25)',
      }
    },
  },
  plugins: [],
}
