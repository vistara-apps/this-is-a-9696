/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(230, 15%, 10%)',
        text: 'hsl(230, 15%, 85%)',
        accent: 'hsl(230, 15%, 60%)',
        border: 'hsl(230, 15%, 25%)',
        primary: 'hsl(230, 15%, 35%)',
        surface: 'hsl(230, 15%, 15%)',
      },
      borderRadius: {
        'lg': '12px',
        'md': '8px', 
        'sm': '4px',
        'xl': '16px',
      },
      boxShadow: {
        'card': '0 4px 12px hsla(230, 15%, 10%, 0.15)',
        'dropdown': '0 12px 32px hsla(230, 15%, 10%, 0.20)',
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        'xxl': '24px',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}