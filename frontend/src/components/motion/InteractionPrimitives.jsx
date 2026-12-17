import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { MOTION, motionPreference, useMotionPreference } from "./motionTokens.js";
import { OrbitLoader } from "./MotionPrimitives.jsx";

export function Pressable({ as: Component = "div", className = "", children, ...props }) {
  return <Component className={`press-feedback ${className}`} {...props}>{children}</Component>;
}

export function SuccessButton({ status = "idle", children, className = "", ...props }) {
  const { reduced: reduce } = useMotionPreference();
  return <button className={`press-feedback success-button status-${status} ${className}`} data-status={status} aria-busy={status === "pending"} {...props}>
    <span className="inline-flex items-center justify-center gap-2">
      {status === "pending" && <OrbitLoader label="Working" />}
      <span>{children}</span>
      <AnimatePresence initial={false}>
        {status === "success" && <motion.span initial={reduce ? { opacity: 0 } : { pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={motionPreference(reduce)} aria-label="Success" role="img"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><motion.path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : MOTION.max, ease: MOTION.ease }} /></svg></motion.span>}
      </AnimatePresence>
    </span>
  </button>;
}

export function useSuccessState(pending, succeeded) {
  const [status, setStatus] = useState("idle");
  useEffect(() => {
    if (pending) setStatus("pending");
    else if (succeeded) setStatus("success");
    else setStatus("idle");
  }, [pending, succeeded]);
  return status;
}

export function MotionDialog({ children, className = "", ...props }) {
  const { reduced: reduce } = useMotionPreference();
  return <motion.section {...props} initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.99, y: 4 }} transition={motionPreference(reduce)} className={className}>{children}</motion.section>;
}
