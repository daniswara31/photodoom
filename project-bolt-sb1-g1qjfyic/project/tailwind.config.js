/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['Rajdhani', 'sans-serif'],
      },
      colors: {
        doom: {
          100: '#D8F3DC',
          200: '#A7E3B8',
          300: '#6FDB9B',
          400: '#3FCF7D',
          500: '#22B45F',
          600: '#16904B',
          700: '#0F6B38',
          800: '#0B4A27',
          900: '#072B18',
        },
        armor: {
          50: '#F2F5F1',
          100: '#E3E9E1',
          200: '#C6CFC4',
          300: '#9FAF9E',
          400: '#6F7F70',
          500: '#4C5A4E',
          600: '#35413A',
          700: '#242E28',
          800: '#151D18',
          900: '#0B100D',
        },
        blood: {
          100: '#F5DADA',
          500: '#B02E2E',
          600: '#8F1F1F',
        },
      },
      boxShadow: {
        booth: '0 24px 60px -20px rgba(0, 0, 0, 0.75)',
        card: '0 8px 30px -12px rgba(0, 0, 0, 0.6)',
        glow: '0 0 24px -4px rgba(63, 207, 125, 0.45)',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '60%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'flash-fade': {
          '0%': { opacity: '0.95' },
          '100%': { opacity: '0' },
        },
        'count-pulse': {
          '0%': { transform: 'scale(0.55)', opacity: '0' },
          '25%': { transform: 'scale(1)', opacity: '1' },
          '75%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.9)', opacity: '0' },
        },
        'float-soft': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        'pop-in': 'pop-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'flash-fade': 'flash-fade 0.5s ease-out both',
        'count-pulse': 'count-pulse 1s ease-out both',
        'float-soft': 'float-soft 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
