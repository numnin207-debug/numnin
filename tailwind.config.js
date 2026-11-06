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
        mint: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
        },
        sage: {
          50: '#f4f7f5',
          100: '#e5ede8',
          200: '#cdddd3',
          300: '#a7c3b3',
          400: '#7ea48f',
          500: '#5f8771',
          600: '#496b58',
          700: '#3c5547',
          800: '#32453b',
          900: '#2a3932',
        }
      },
    },
  },
  plugins: [],
};
