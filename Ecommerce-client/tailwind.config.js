/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#0ff047",

        // Background
        "background-light": "#f5f8f6",
        "background-dark": "#102214",

        // Card
        "card-light": "#ffffff",
        "card-dark": "#182c1c",
        "card-dark-alt": "#1a2c1e",

        // Text
        "text-light": "#102214",
        "text-dark": "#f5f8f6",

        "text-light-primary": "#0d1c11",
        "text-dark-primary": "#e1e3e1",

        "text-muted-light": "#4b9b5f",
        "text-muted-dark": "#a0d1aa",

        "text-light-secondary": "#4b9b5f",
        "text-dark-secondary": "#a5d1b0",

        // Border
        "border-light": "#e7f3ea",
        "border-dark": "#2a4a31",
        "border-light-alt": "#cfe8d5",
        "border-dark-alt": "#3a4a3f",

        // Status
        "danger": "#e72608",
        "success": "#0ff047",
        "error": "#ff4d4f",
        "warning": "#faad14",

        // Brand
        "brand-red": "#d32f2f",
      },

      fontFamily: {
        "display": ["Inter", "sans-serif"]
      },

      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
    },
  },
  plugins: [],
}