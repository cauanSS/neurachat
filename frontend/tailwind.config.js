/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#dce8ff',
          400: '#6c8fff',
          500: '#4a6ef5',
          600: '#3352d9',
          900: '#0d1a4a',
        },
        dark: {
          900: '#0a0c14',
          800: '#10131f',
          700: '#161a2e',
          600: '#1e2440',
        }
      }
    }
  },
  plugins: []
}
