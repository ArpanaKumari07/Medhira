import forms from '@tailwindcss/forms'
import colors from 'tailwindcss/colors'

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

// Shades 300 and 400 are used for coloured text, so they change with the theme.
const textShades = (name) => ({
  ...colors[name],
  300: token(`${name}-300`),
  400: token(`${name}-400`),
});

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      // Values live in src/index.css, once for light and once for dark.
      colors: {
        ink: token("ink"),
        primary: {
          DEFAULT: token("primary"),
          dark: token("primary-strong"),
        },
        "on-primary": token("on-primary"),
        accent: token("accent"),
        neutral: Object.fromEntries(
          [100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [n, token(`neutral-${n}`)])
        ),
        ...Object.fromEntries(
          ["red", "amber", "emerald", "green", "rose", "violet", "purple", "blue", "cyan", "pink", "teal", "orange", "yellow"].map(
            (name) => [name, textShades(name)]
          )
        ),
      },
      // neutral-800 is the border colour; as a fill it uses the softer muted tone.
      backgroundColor: { neutral: { 800: token("muted") }, sidebar: token("sidebar") },
      boxShadow: {
        card: "0 1px 2px rgb(0 0 0 / 0.08), 0 8px 24px -12px rgb(0 0 0 / 0.25)",
        lift: "0 18px 40px -20px rgb(0 0 0 / 0.55), 0 0 0 1px rgb(var(--primary) / 0.12)",
        glow: "0 8px 28px -8px rgb(var(--primary) / 0.45)",
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        zoomIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        skeletonPulse: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.35s ease-out',
        zoomIn: 'zoomIn 0.25s ease-out',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2s infinite',
        slideUp: 'slideUp 0.4s ease-out',
        scaleIn: 'scaleIn 0.2s ease-out',
        pulseSubtle: 'pulseSubtle 2s ease-in-out infinite',
        skeletonPulse: 'skeletonPulse 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [forms],
}