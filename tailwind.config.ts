import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    // ── Responsive breakpoints (mobile-first) ──
    // base  = mobile   (< 768px)
    // md    = tablet    (>= 768px)
    // lg    = desktop   (>= 1024px)  ← sidebar appears here
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        // ── Legacy tokens (kept for backward compatibility) ──
        'flow-blue': '#00B4FF',
        'flow-purple': '#7B2FFF',
        dark: '#080810',
        'dark-2': '#0E0E1A',
        'dark-3': '#141422',
        'dark-4': '#1C1C30',

        // ── Flowly Design System (theme-aware via CSS variables) ──
        // `white` is overridden so every existing text-white / bg-white /
        // border-white utility flips between dark and light automatically.
        white: 'rgb(var(--fg-rgb) / <alpha-value>)',
        bg: 'rgb(var(--bg-rgb) / <alpha-value>)',
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        'surface-hover': 'rgb(var(--surface-hover-rgb) / <alpha-value>)',
        'surface-2': 'rgb(var(--surface-2-rgb) / <alpha-value>)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        primary: '#00B4FF',
        secondary: '#7B2FFF',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        mint: '#2EE6A8',
        amber: '#FFB454',
        coral: '#FF5C8A',
        cyan: '#00D4FF',
      },
      textColor: {
        'txt-primary': '#FFFFFF',
        'txt-secondary': 'rgba(255,255,255,0.65)',
        'txt-muted': 'rgba(255,255,255,0.45)',
      },
      fontFamily: {
        syne: ["'Syne'", 'sans-serif'],
        inter: ["'Inter'", 'sans-serif'],
        // legacy alias now points to Inter
        dm: ["'Inter'", 'sans-serif'],
      },
      fontSize: {
        'page-title': ['32px', { lineHeight: '1.15', fontWeight: '700' }],
        'section-title': ['18px', { lineHeight: '1.3', fontWeight: '600' }],
        body: ['14px', { lineHeight: '1.55' }],
        meta: ['12px', { lineHeight: '1.4' }],
      },
      borderRadius: {
        control: '10px',
        card: '16px',
        panel: '20px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.35)',
        elevated: '0 8px 30px rgba(0,0,0,0.45)',
        'glow-primary': '0 0 24px rgba(0,180,255,0.22)',
        'glow-active': '0 0 20px rgba(0,180,255,0.14)',
      },
      zIndex: {
        topbar: '30',
        sidebar: '40',
        drawer: '50',
        dropdown: '60',
        modal: '70',
        toast: '80',
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.6s ease-out forwards',
        'fade-in': 'fade-in 0.4s ease-out forwards',
        'scale-in': 'scale-in 0.18s ease-out forwards',
        'slide-in-right': 'slide-in-right 0.22s ease-out forwards',
        marquee: 'marquee 32s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.97)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(12px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
