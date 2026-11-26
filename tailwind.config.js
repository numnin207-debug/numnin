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
        // BookLoop Official Design System
        bookloop: {
          sage: '#CDEBDD',      // Light emerald/sage green
          emerald: '#2FB57F',   // Emerald primary
          'emerald-hover': '#269c6c',
          navy: '#0B1220',      // Deep navy-black
          'navy-light': '#141E33',
          'navy-card': '#101A2C',
          gold: '#C9A24B',      // Soft gold
          'gold-light': '#E8D7A5',
          cream: '#F4FBF7',
        },
        dark: {
          950: '#060907',
          900: '#0B1220',
          850: '#101A2C',
          800: '#141E33',
          700: '#1e2b45',
          600: '#2b3b5c',
          500: '#3d527a',
        },
        lightgreen: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#CDEBDD',
          300: '#86efac',
          400: '#4ade80',
          500: '#2FB57F',
          neon: '#29f874',
          glow: '#4efc85',
        },
      },
      borderRadius: {
        '16': '16px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(11, 18, 32, 0.06), 0 2px 6px -1px rgba(11, 18, 32, 0.04)',
        'card': '0 10px 30px -5px rgba(11, 18, 32, 0.08), 0 0 0 1px rgba(11, 18, 32, 0.05)',
        'glow-green': '0 0 25px -3px rgba(47, 181, 127, 0.4)',
        'glow-sm': '0 0 12px -2px rgba(47, 181, 127, 0.35)',
        'book': '0 25px 50px -12px rgba(11, 18, 32, 0.25), 0 0 0 1px rgba(11, 18, 32, 0.08)',
        'book-spine': 'inset 12px 0 20px -5px rgba(11, 18, 32, 0.35)',
      },
      fontFamily: {
        sans: ['Kanit', 'Inter', 'Poppins', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
