/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#EEEFE9',
        chrome: '#E5E6DE',
        surface: '#FAFBF8',
        well: '#F5F6F0',
        ink: '#23251D',
        muted: '#525647',
        subtle: '#8D9080',
        accent: '#F54E00',
        'accent-hover': '#D94500',
        'accent-soft': '#FFF0EA',
        'accent-tint': '#FFE4D8',
        forest: '#2E5A44',
        'forest-soft': '#E8F2EC',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', '"Noto Sans Myanmar"', 'Pyidaungsu', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', '"Noto Sans Myanmar"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        brutal: '3px 3px 0px #23251D',
        'brutal-sm': '2px 2px 0px #23251D',
        'brutal-xs': '1px 1px 0px #23251D',
        'brutal-lg': '4px 4px 0px #23251D',
        'brutal-accent': '3px 3px 0px #F54E00',
      },
    },
  },
  plugins: [],
}
