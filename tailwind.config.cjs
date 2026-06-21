/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(220, 80%, 56%)',
        secondary: 'hsl(340, 70%, 58%)',
        accent: 'hsl(45, 85%, 55%)',
        background: 'hsl(210, 20%, 10%)',
        surface: 'hsl(210, 20%, 14%)',
        "on-primary": 'hsl(0, 0%, 100%)',
        "on-secondary": 'hsl(0, 0%, 100%)',
        "on-accent": 'hsl(0, 0%, 100%)',
        "on-background": 'hsl(0, 0%, 100%)',
        "on-surface": 'hsl(0, 0%, 100%)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
