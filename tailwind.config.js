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
        brand: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#b3c7ff',
          400: '#85a3ff',
          500: '#4f75ff', // Primary brand color
          600: '#2b4eff',
          700: '#1c3ceb',
          800: '#1730c2',
          900: '#182c9c',
        },
        dark: {
          bg: '#090D1A',
          card: 'rgba(15, 22, 42, 0.65)',
          border: 'rgba(255, 255, 255, 0.06)',
          text: '#F1F5F9',
          muted: '#94A3B8'
        },
        light: {
          bg: '#F8FAFC',
          card: 'rgba(255, 255, 255, 0.75)',
          border: 'rgba(15, 23, 42, 0.06)',
          text: '#0F172A',
          muted: '#64748B'
        }
      },
      backdropBlur: {
        premium: '16px',
        glass: '12px'
      },
      boxShadow: {
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.05)'
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'pulse-slow': 'pulse 3s infinite'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(15px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        }
      }
    },
  },
  plugins: [],
}
