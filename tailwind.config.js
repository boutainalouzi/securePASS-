/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sp: {
          bg: '#050706',
          bgSecondary: '#0A0F0B',
          sidebar: '#080C09',
          card: '#0D1510',
          neon: '#39FF14',
          green: '#00E676',
          darkGreen: '#12351E',
          text: '#F1F5F2',
          muted: '#8A9A8D',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Space Grotesk', 'IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 18px rgba(57, 255, 20, 0.14)',
        'neon-strong': '0 0 26px rgba(57, 255, 20, 0.24)',
      },
    },
  },
  plugins: [],
};
