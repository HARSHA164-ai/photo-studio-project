/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#050505',
        accent: '#ff8800',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // We'll add this to index.html
      },
    },
  },
  plugins: [],
}
