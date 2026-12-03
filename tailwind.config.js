/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: '#07090E',
        surface: '#0E121B',
        surfaceLight: '#151B28',
      }
    },
  },
  plugins: [],
}
