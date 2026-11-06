/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Modern Black & Light Green Palette
        dark: {
          950: '#060907',
          900: '#0b0f0d',
          850: '#101713',
          800: '#151e19',
          700: '#1f2b24',
          600: '#2b3b32',
          500: '#3d5246',
        },
        lightgreen: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          neon: '#29f874',
          glow: '#4efc85',
        },
      },
      boxShadow: {
        'glow-green': '0 0 20px -3px rgba(34, 197, 94, 0.35)',
        'glow-sm': '0 0 10px -2px rgba(74, 222, 128, 0.4)',
        'book': '0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0,0,0,0.1)',
        'book-spine': 'inset 10px 0 20px -5px rgba(0,0,0,0.3)',
      },
    },
  },
  plugins: [],
};
