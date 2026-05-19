/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'med-primary': '#3b82f6',
        'med-secondary': '#6366f1',
        'med-accent': '#f472b6',
        'med-bg': '#f0f4ff',
        'med-ink': '#1e293b',
        'med-ink-muted': '#64748b',
        'med-sage': '#3b82f6', // Mapping old name to new primary for compatibility
        'med-sage-light': '#93c5fd',
        'med-cream': '#eff6ff',
        'med-white': '#f8fafc',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
