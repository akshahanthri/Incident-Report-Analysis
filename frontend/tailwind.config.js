/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': '#0f172a',
        'bg-card': '#1e293b',
        'accent-cyan': '#0ea5e9',
        'text-primary': '#f8fafc',
        'text-secondary': '#94a3b8'
      }
    },
  },
  plugins: [],
}
