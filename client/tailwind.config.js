/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0F1117',
        darkCard: '#1A1D27',
        primaryCyan: '#00D4FF',
        secondaryViolet: '#7C3AED',
        successGreen: '#10B981',
        errorRed: '#EF4444',
        warningYellow: '#F59E0B',
        textPrimary: '#E6EDF3',
        textMuted: '#6B7A99',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
