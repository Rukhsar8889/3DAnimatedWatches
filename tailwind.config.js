/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Noir foundation (kept)
        noir: {
          900: '#050807',
          800: '#0A100D',
          700: '#0F1814',
          600: '#16201C',
          500: '#1E2A25',
        },
        // Emerald — the RWERS signature
        emerald: {
          50:  '#E6F4ED',
          100: '#C2E5D2',
          200: '#8DCFB0',
          300: '#52B58A',
          400: '#2E9A6E',
          500: '#1B7A55',
          600: '#155F43',
          700: '#0E4A33',
          800: '#093524',
          900: '#04201A',
        },
        // Rose / crimson — the Zealande signature badge
        rose: {
          300: '#F0A4AE',
          400: '#E26B7A',
          500: '#C94458',
          600: '#A82A3E',
          700: '#82182B',
          800: '#5E0F1E',
        },
        // Rose gold — accents
        gold: {
          50:  '#FBF1E1',
          100: '#F5DDB8',
          200: '#EAC58C',
          300: '#DCAE6A',
          400: '#D49955', // Rose gold
          500: '#C0884A',
          600: '#9C6B36',
          700: '#754F26',
          800: '#523719',
          900: '#33230F',
        },
        // Diamond / pearl whites
        diamond: {
          50:  '#FFFFFF',
          100: '#FBF8F1',
          200: '#F5EFE0',
          300: '#EFE7CF',
          400: '#E8DDC2',
          500: '#E5D4A8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        playfair: ['"Playfair Display"', 'serif'],
      },
      letterSpacing: {
        widest: '0.25em',
        ultra: '0.4em',
      },
      backgroundImage: {
        'gold-shine': 'linear-gradient(135deg, #F5DDB8 0%, #D49955 35%, #9C6B36 65%, #D49955 100%)',
        'radial-emerald': 'radial-gradient(circle at center, rgba(46,154,110,0.30) 0%, rgba(0,0,0,0) 70%)',
        'radial-gold': 'radial-gradient(circle at center, rgba(212,153,85,0.30) 0%, rgba(0,0,0,0) 70%)',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'gold-glow': '0 0 60px -10px rgba(212, 153, 85, 0.50)',
        'gold-soft': '0 8px 30px -6px rgba(212, 153, 85, 0.30)',
        'emerald-glow': '0 0 80px -10px rgba(46, 154, 110, 0.45)',
        'inner-gold': 'inset 0 0 30px rgba(212, 153, 85, 0.15)',
      },
      animation: {
        'shimmer': 'shimmer 3s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 18s linear infinite',
        'pulse-gold': 'pulseGold 3s ease-in-out infinite',
        'pulse-emerald': 'pulseEmerald 4s ease-in-out infinite',
        'marquee': 'marquee 35s linear infinite',
        'ken-burns': 'kenBurns 20s ease-in-out infinite alternate',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-14px)' },
        },
        pulseGold: {
          '0%, 100%': { opacity: '0.4' },
          '50%':      { opacity: '1' },
        },
        pulseEmerald: {
          '0%, 100%': { opacity: '0.35' },
          '50%':      { opacity: '0.7' },
        },
        marquee: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        kenBurns: {
          '0%':   { transform: 'scale(1) translate(0, 0)' },
          '100%': { transform: 'scale(1.12) translate(-2%, -2%)' },
        },
      },
    },
  },
  plugins: [],
}
