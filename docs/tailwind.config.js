/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        main: 'var(--main)',
        'main-foreground': 'var(--main-foreground)',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        'secondary-background': 'var(--secondary-background)',
        border: 'var(--border)',
        ring: 'var(--ring)',
      },
      borderRadius: {
        base: 'var(--radius)',
      },
      boxShadow: {
        shadow: 'var(--shadow)',
      },
      translate: {
        boxShadowX: 'var(--box-shadow-x)',
        boxShadowY: 'var(--box-shadow-y)',
        reverseBoxShadowX: 'calc(var(--box-shadow-x) * -1)',
        reverseBoxShadowY: 'calc(var(--box-shadow-y) * -1)',
      },
      fontWeight: {
        base: '500',
        heading: '700',
      },
    },
  },
  plugins: [],
}
