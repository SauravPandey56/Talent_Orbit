import { useReducedMotion } from "../../theme/ThemeProvider.jsx";

export const MOTION = Object.freeze({
  fast: 0.12,
  standard: 0.18,
  page: 0.2,
  max: 0.25,
  ease: [0.22, 1, 0.36, 1],
});

export function installMotionTokens(root = typeof document === "undefined" ? null : document.documentElement) {
  if (!root) return;
  root.style.setProperty("--motion-fast", `${MOTION.fast * 1000}ms`);
  root.style.setProperty("--motion-standard", `${MOTION.standard * 1000}ms`);
  root.style.setProperty("--motion-slow", `${MOTION.max * 1000}ms`);
  root.style.setProperty("--motion-easing", `cubic-bezier(${MOTION.ease.join(", ")})`);
}

export function motionPreference(reduced) {
  return reduced
    ? { duration: 0, ease: "linear" }
    : { duration: MOTION.standard, ease: MOTION.ease };
}

export function useMotionPreference() {
  const reduced = useReducedMotion();
  return { reduced, transition: motionPreference(reduced) };
}

