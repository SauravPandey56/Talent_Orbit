import { motion } from "framer-motion";
import { useMotionPreference, MOTION } from "./motionTokens.js";

/** New pages settle in with a short rise. Back and forward are instant, so scroll restoration holds. */
export default function RouteMotion({ routeKey, navigationType, children }) {
  const { reduced } = useMotionPreference();
  const animate = navigationType !== "POP" && !reduced;
  return (
    <motion.div key={routeKey} initial={animate ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: animate ? MOTION.page : 0, ease: MOTION.ease }}>
      {children}
    </motion.div>
  );
}
