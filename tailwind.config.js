/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'swiggy-orange': '#FC8019',
        'swiggy-charcoal': '#282C3F',
        'swiggy-slate': '#686B78',
        'swiggy-white': '#FFFFFF',
        'swiggy-surface': '#F2F2F5',
        'swiggy-green': '#60B246'
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      boxShadow: {
        'swiggy-card': '0 2px 12px rgba(40, 44, 63, 0.06)',
        'swiggy-float': '0 8px 28px rgba(40, 44, 63, 0.14)',
        'swiggy-phone': '0 28px 80px rgba(40, 44, 63, 0.24), 0 0 0 1px rgba(40, 44, 63, 0.08)',
        'swiggy-sticky': '0 -4px 20px rgba(40, 44, 63, 0.09)'
      },
      keyframes: {
        'sheet-up': {
          '0%': { transform: 'translateY(100%)', opacity: '0.6' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        'pulse-ring': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.18)' }
        }
      },
      animation: {
        'sheet-up': 'sheet-up 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-in': 'fade-in 0.2s ease-out forwards',
        'pulse-ring': 'pulse-ring 1.6s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
