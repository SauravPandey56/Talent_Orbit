import { AnimatePresence, motion } from "framer-motion";
import { useMotionPreference, MOTION } from "./motionTokens.js";

export default function RouteMotion({ routeKey, navigationType, children }) {
  const { reduced } = useMotionPreference();
  const shouldAnimate = navigationType !== "POP" && !reduced;
  return <div className="route-motion-frame"><AnimatePresence initial={false} mode="sync" custom={navigationType}><motion.div key={routeKey} custom={navigationType} variants={{ enter: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 }, exit: (type) => type === "POP" || reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 } }} initial={shouldAnimate ? "enter" : false} animate="show" exit="exit" transition={{ duration: shouldAnimate ? MOTION.page : 0, ease: MOTION.ease }}>{children}</motion.div></AnimatePresence></div>;
}
