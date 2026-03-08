/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        ink: '#1f2937',
        fog: '#f4f1ea',
        clay: '#e7ded3',
        sand: '#c7b9a5',
        cedar: '#8a5c3b',
        lagoon: '#0f766e',
        mint: '#d1fae5',
        amberline: '#f59e0b',
      },
      boxShadow: {
        panel: '0 20px 45px -30px rgba(15, 23, 42, 0.45)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Segoe UI"', 'sans-serif'],
        body: ['"Source Sans 3"', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
