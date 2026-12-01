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
          primary: '#7657F6',
          secondary: '#A78BFA',
          accent: '#23CBA7',
          dark: '#101426',
          navy: '#181D35',
          light: '#F4F5FA',
          text: '#20243A',
          muted: '#9298AD',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #7657F6 0%, #A78BFA 100%)',
        'gradient-dark': 'linear-gradient(135deg, #101426 0%, #181D35 100%)',
        'gradient-accent': 'linear-gradient(135deg, #23CBA7 0%, #7657F6 100%)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'gradient': 'gradient 8s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        }
      },
      boxShadow: {
        'brand': '0 4px 24px 0 rgba(118,87,246,0.25)',
        'card': '0 2px 16px 0 rgba(16,20,38,0.08)',
        'glass': '0 8px 32px 0 rgba(118,87,246,0.12)',
      }
    },
  },
  plugins: [],
}
