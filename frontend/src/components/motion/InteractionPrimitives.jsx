import { AnimatePresence, motion } from "framer-motion";
import { MOTION, motionPreference, useMotionPreference } from "./motionTokens.js";
import { OrbitLoader } from "./MotionPrimitives.jsx";

/** Submit button that confirms the result in place before the screen moves on. */
export function SuccessButton({ status = "idle", children, className = "btn-primary", ...props }) {
  const { reduced } = useMotionPreference();
  return (
    <button className={`btn ${className}`} data-status={status} aria-busy={status === "pending"} {...props}>
      {status === "pending" && <OrbitLoader label="Working" size={16} />}
      <span>{children}</span>
      <AnimatePresence initial={false}>
        {status === "success" && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={motionPreference(reduced)} aria-label="Success" role="img">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <motion.path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : MOTION.max, ease: MOTION.ease }} />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
