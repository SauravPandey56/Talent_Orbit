import forms from "@tailwindcss/forms";

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        sunken: token("sunken"),
        ink: { DEFAULT: token("ink"), 2: token("ink-2"), 3: token("ink-3") },
        line: "rgb(var(--line) / var(--line-alpha))",
        field: token("field-line"),
        accent: { DEFAULT: token("accent"), hover: token("accent-hover"), soft: token("accent-soft"), on: token("on-accent") },
        good: token("good"),
        warn: { DEFAULT: token("warn"), soft: token("warn-soft") },
        bad: { DEFAULT: token("bad"), hover: token("bad-hover"), soft: token("bad-soft"), on: token("on-bad") },
        plate: { DEFAULT: token("plate"), ink: token("plate-ink"), 2: token("plate-ink-2"), accent: token("plate-accent"), on: token("plate-on-accent") },
      },
      borderColor: { DEFAULT: "rgb(var(--line) / var(--line-alpha))" },
      fontFamily: { sans: ["var(--font)"] },
      fontSize: {
        title: ["1.75rem", { lineHeight: "2.25rem", letterSpacing: "-0.015em", fontWeight: "500" }],
        section: ["1.125rem", { lineHeight: "1.625rem", letterSpacing: "-0.005em", fontWeight: "500" }],
        display: ["clamp(2.375rem, 1.55rem + 3.6vw, 4rem)", { lineHeight: "1.04", letterSpacing: "-0.03em", fontWeight: "500" }],
      },
      boxShadow: { pop: "var(--shadow-pop)" },
      maxWidth: { page: "78rem" },
      transitionTimingFunction: { DEFAULT: "var(--motion-easing)" },
      transitionDuration: { DEFAULT: "var(--motion-fast, 120ms)" },
      keyframes: { orbit: { to: { transform: "rotate(360deg)" } } },
      animation: { orbit: "orbit 1.1s linear infinite" },
    },
  },
  plugins: [forms],
};
