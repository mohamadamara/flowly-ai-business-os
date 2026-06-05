import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'flow-blue':   '#00B4FF',
        'flow-purple': '#7B2FFF',
        'dark':   '#080810',
        'dark-2': '#0E0E1A',
        'dark-3': '#141422',
        'dark-4': '#1C1C30',
      },
      fontFamily: {
        syne: ["'Syne'", 'sans-serif'],
        dm:   ["'DM Sans'", 'sans-serif'],
      },
      animation: {
        'float':       'float 4s ease-in-out infinite',
        'pulse-glow':  'pulse-glow 2s ease-in-out infinite',
        'slide-up':    'slide-up 0.6s ease-out forwards',
        'fade-in':     'fade-in 0.4s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-8px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5' },
          '50%':       { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
