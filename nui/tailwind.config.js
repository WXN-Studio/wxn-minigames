/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'wxn-bg': '#040605',
        'wxn-accent': '#00b8ea',
        'wxn-text': '#fdfdfd'
      }
    },
  },
  plugins: [],
}
