/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#fdf2f5',
          100: '#fbe2e9',
          200: '#f5c5d2',
          300: '#e99aaf',
          400: '#d96688',
          500: '#c73d66',
          600: '#a82a4e',
          700: '#8B1E3F', // Bordeaux principal
          800: '#6e1833',
          900: '#4d1024',
        },
        accent: {
          50:  '#fdf8ed',
          100: '#f9ecd0',
          200: '#f2d79c',
          300: '#e8be64',
          400: '#dda94a',
          500: '#D4AF37', // Doré
          600: '#b8932b',
          700: '#967422',
          800: '#7a5d1e',
          900: '#5f4a1a',
        },
        dark: {
          DEFAULT: '#0A0A0A',
          50:  '#f5f5f5',
          100: '#e5e5e5',
          900: '#0A0A0A',
        },
        cream: {
          50:  '#FDFBF7',
          100: '#FAF7F2',
          200: '#F5EFE6',
          300: '#EBE2D3',
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 10px 40px -10px rgba(139, 30, 63, 0.15)',
        'card':    '0 4px 20px -4px rgba(0, 0, 0, 0.08)',
        'hover':   '0 20px 60px -15px rgba(139, 30, 63, 0.25)',
      },
      borderRadius: {
        'xl':  '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease-out',
        'slide-up':   'slideUp 0.5s ease-out',
        'slide-in':   'slideIn 0.4s ease-out',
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
        slideIn: {
          '0%':   { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};