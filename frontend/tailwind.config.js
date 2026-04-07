/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#0F172A',
        slateCard: '#1E293B',
        electric: '#38BDF8',
        glow: '#60A5FA',
      },
      boxShadow: {
        glow: '0 0 25px rgba(56, 189, 248, 0.35)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
