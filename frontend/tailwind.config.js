/** @type {import('tailwindcss').Config} */
const colorScale = (rgb, deep, deeper) => ({
  50: `rgb(var(${rgb}) / 0.04)`,
  100: `rgb(var(${rgb}) / 0.08)`,
  200: `rgb(var(${rgb}) / 0.18)`,
  300: `rgb(var(${rgb}) / 0.32)`,
  400: `rgb(var(${rgb}) / 0.58)`,
  500: `rgb(var(${rgb}) / 0.82)`,
  600: `rgb(var(${rgb}) / 1)`,
  700: deep,
  800: deeper,
  900: "var(--color-ink)",
  950: "var(--color-ink)",
});

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--color-emerald-rgb) / <alpha-value>)",
        secondary: "rgb(var(--color-ink-rgb) / <alpha-value>)",
        accent: "rgb(var(--color-gold-rgb) / <alpha-value>)",
        dark: "var(--color-ink)",
        surface: "var(--color-ivory)",
        indigo: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        blue: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        sky: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        teal: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        emerald: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        green: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        violet: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        purple: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        pink: colorScale("--color-emerald-rgb", "var(--color-emerald-dark)", "var(--color-emerald-deep)"),
        amber: { 50: "rgb(var(--color-gold-rgb) / 0.06)", 100: "rgb(var(--color-gold-rgb) / 0.12)", 200: "rgb(var(--color-gold-rgb) / 0.25)", 300: "rgb(var(--color-gold-rgb) / 0.42)", 400: "rgb(var(--color-gold-rgb) / 0.65)", 500: "rgb(var(--color-gold-rgb) / 1)", 600: "var(--color-ink)", 700: "var(--color-ink)", 800: "var(--color-ink)", 900: "var(--color-ink)", 950: "var(--color-ink)" },
        yellow: { 50: "rgb(var(--color-gold-rgb) / 0.06)", 100: "rgb(var(--color-gold-rgb) / 0.12)", 200: "rgb(var(--color-gold-rgb) / 0.25)", 300: "rgb(var(--color-gold-rgb) / 0.42)", 400: "rgb(var(--color-gold-rgb) / 0.65)", 500: "rgb(var(--color-gold-rgb) / 1)", 600: "var(--color-ink)", 700: "var(--color-ink)", 800: "var(--color-ink)", 900: "var(--color-ink)", 950: "var(--color-ink)" },
        red: colorScale("--color-danger-rgb", "var(--color-danger)", "var(--color-danger)"),
        rose: colorScale("--color-danger-rgb", "var(--color-danger)", "var(--color-danger)"),
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
      },
      fontSize: {
        h1: ["48px", { lineHeight: "1.15", fontWeight: "600", letterSpacing: "-0.02em" }],
        h2: ["32px", { lineHeight: "1.2", fontWeight: "600", letterSpacing: "-0.02em" }],
        h3: ["22px", { lineHeight: "1.25", fontWeight: "600" }],
        body: ["16px", { lineHeight: "1.6" }],
        small: ["14px", { lineHeight: "1.5" }],
      },
      boxShadow: {
        glass: "var(--shadow-glass)",
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
      },
      keyframes: {
        "logo-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "typing-dot": {
          "0%, 80%, 100%": { opacity: "0.35", transform: "scale(0.85)" },
          "40%": { opacity: "1", transform: "scale(1)" },
        },
        wave: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "20%": { transform: "rotate(14deg)" },
          "40%": { transform: "rotate(-8deg)" },
          "60%": { transform: "rotate(14deg)" },
          "80%": { transform: "rotate(0deg)" },
        },
        "orbit-spin": {
          to: { transform: "rotate(360deg)" },
        },
        "hero-in": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "chat-pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgb(var(--color-emerald-rgb) / 0.45)" },
          "70%": { boxShadow: "0 0 0 14px rgb(var(--color-emerald-rgb) / 0)" },
          "100%": { boxShadow: "0 0 0 0 rgb(var(--color-emerald-rgb) / 0)" },
        },
        "home-blob": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(24px, -18px) scale(1.05)" },
          "66%": { transform: "translate(-16px, 12px) scale(0.95)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          from: { transform: "translateX(-50%)" },
          to: { transform: "translateX(0)" },
        },
      },
      animation: {
        "logo-shift": "logo-shift 5s ease-in-out infinite",
        "typing-dot": "typing-dot 1s ease-in-out infinite",
        wave: "wave 2.5s ease-in-out infinite",
        "orbit-spin": "orbit-spin linear infinite",
        "hero-in": "hero-in 0.75s ease-out forwards",
        "chat-pulse": "chat-pulse-ring 2s ease-out infinite",
        "home-blob": "home-blob 22s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        "marquee-reverse": "marquee-reverse 50s linear infinite",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};


