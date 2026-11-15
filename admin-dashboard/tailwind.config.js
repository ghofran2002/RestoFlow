/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eff9ff',
          100: '#dff3ff',
          200: '#b8e8ff',
          300: '#78d5ff',
          400: '#2fbfff',
          500: '#0EA5E9', // Bleu électrique principal
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        violet: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#7C3AED', // Violet secondaire
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        coral: {
          50:  '#fff4ed',
          100: '#ffe6d5',
          200: '#fec89a',
          300: '#fdba74',
          400: '#fb923c',
          500: '#FF6B35', // Orange corail accent
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        cyan: {
          50:  '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06B6D4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
        },
        ink: {
          DEFAULT: '#0F172A',
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0F172A',
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger:  '#EF4444',
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow':    '0 0 40px -10px rgba(14, 165, 233, 0.35)',
        'glow-violet': '0 0 40px -10px rgba(124, 58, 237, 0.35)',
        'card':    '0 4px 20px -4px rgba(0, 0, 0, 0.06)',
        'hover':   '0 20px 40px -12px rgba(14, 165, 233, 0.2)',
      },
      borderRadius: {
        'xl':  '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease-out',
        'slide-up':   'slideUp 0.5s ease-out',
        'float':      'float 3s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'shimmer':    'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px -5px rgba(14, 165, 233, 0.4)' },
          '50%':      { boxShadow: '0 0 40px -5px rgba(14, 165, 233, 0.6)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #0EA5E9 0%, #7C3AED 100%)',
        'gradient-warm':  'linear-gradient(135deg, #FF6B35 0%, #7C3AED 100%)',
        'gradient-cool':  'linear-gradient(135deg, #06B6D4 0%, #0EA5E9 100%)',
        'gradient-mesh':  'radial-gradient(at 40% 20%, hsla(197, 100%, 74%, 1) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(262, 83%, 78%, 1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(355, 100%, 93%, 1) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
};