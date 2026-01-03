/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  safelist: [
    'text-red-primary',
    'text-orange-primary',
    'text-green-primary',
  ],
  theme: {
    extend: {
      colors: {
        'blue-primary': 'rgb(var(--color-blue-primary) / <alpha-value>)',
        'blue-secondary': 'rgb(var(--color-blue-secondary) / <alpha-value>)',
        'red-primary': 'rgb(var(--color-red-primary) / <alpha-value>)',
        'red-secondary': 'rgb(var(--color-red-secondary) / <alpha-value>)',
        'yellow-primary': 'rgb(var(--color-yellow-primary) / <alpha-value>)',
        'yellow-secondary': 'rgb(var(--color-yellow-secondary) / <alpha-value>)',
        'green-primary': 'rgb(var(--color-green-primary) / <alpha-value>)',
        'green-secondary': 'rgb(var(--color-green-secondary) / <alpha-value>)',
        'blue-dark': 'rgb(var(--color-blue-dark) / <alpha-value>)',
        'gray-primary-text': 'rgb(var(--color-gray-primary-text) / <alpha-value>)',
        'gray-secondary-text': 'rgb(var(--color-gray-secondary-text) / <alpha-value>)',
        'gray-light-bg': 'rgb(var(--color-gray-light-bg) / <alpha-value>)',
        'gray-border': 'rgb(var(--color-gray-border) / <alpha-value>)',
        'white': 'rgb(var(--color-white) / <alpha-value>)',
        'orange-primary': 'rgb(var(--color-orange-primary) / <alpha-value>)',
        'orange-light': 'rgb(var(--color-orange-light) / <alpha-value>)',
        'green-primary': 'rgb(var(--color-green-primary) / 1)',
        'green-light': 'rgb(var(--color-green-light) / <alpha-value>)'
      },
    },
  },
  plugins: [],
}
