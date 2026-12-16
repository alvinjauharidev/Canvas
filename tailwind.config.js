/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        apple: {
          bg: '#000000',
          card: 'rgba(255, 255, 255, 0.08)',
          cardBorder: 'rgba(255, 255, 255, 0.12)',
          text: '#ffffff',
          subtext: 'rgba(255, 255, 255, 0.65)',
          accent: '#0071e3',
          accentHover: '#0077ed',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Space Grotesk', 'monospace'],
        geist: ['Geist', 'Inter', 'sans-serif'],
        jakarta: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
        glass: '20px',
      },
      boxShadow: {
        apple: '0 8px 32px 0 rgba(0, 0, 0, 0.25)',
        glow: '0 0 20px rgba(0, 113, 227, 0.35)',
      },
    },
  },
  plugins: [],
}
