/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Road colors
        'road-primary': '#2563eb',
        'road-secondary': '#60a5fa',
        'road-connector': '#bfdbfe',
        // Highlight colors
        'highlight-selected': '#fbbf24',
        'highlight-connected': '#fcd34d',
        'highlight-route': '#10b981',
        // Landmark colors
        'landmark-transit': '#3b82f6',
        'landmark-commercial': '#f59e0b',
        'landmark-institutional': '#8b5cf6',
        'landmark-geographic': '#ef4444',
      },
    },
  },
  plugins: [],
}
