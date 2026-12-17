import { motion } from "framer-motion";
import OrbitLogo from "../OrbitLogo.jsx";
import { MOTION, useMotionPreference } from "./motionTokens.js";

export function MaskRise({ children, className = "" }) {
  const { reduced } = useMotionPreference();
  return <span className={`block overflow-hidden ${className}`}><motion.span className="block" initial={reduced ? false : { y: "105%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : MOTION.standard, ease: MOTION.ease }}>{children}</motion.span></span>;
}

export function WordStagger({ children, className = "" }) {
  const { reduced } = useMotionPreference();
  const words = String(children).split(/\s+/);
  return <motion.span className={className} initial={reduced ? false : "hidden"} animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: reduced ? 0 : 0.025 } } }}>{words.map((word, index) => <motion.span key={`${word}-${index}`} className="mr-[0.28em] inline-block" variants={{ hidden: { y: 8, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { duration: reduced ? 0 : MOTION.standard, ease: MOTION.ease } } }}>{word}</motion.span>)}</motion.span>;
}

export function RotatingWord({ words = [] }) {
  return <span className="inline-block align-bottom">{words[0] || ""}</span>;
}

export function MarkerHighlight({ children }) { return <span className="marker-highlight">{children}</span>; }

export function BlurIn({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

export function SpotlightCard({ children, className = "", as = "div", ...props }) {
  const Component = as === "a" ? motion.a : motion.div;
  return <Component className={className} {...props}>{children}</Component>;
}

export function ProgressSteps({ steps = [], active = 0 }) { return <ol aria-label="Progress" className="flex items-center gap-2">{steps.map((step, index) => <li key={step} aria-current={index === active ? "step" : undefined} className={`flex items-center gap-2 text-sm ${index <= active ? "text-primary" : "text-slate-500"}`}><span className="grid h-7 w-7 place-items-center rounded-full border border-current">{index + 1}</span><span>{step}</span>{index < steps.length - 1 && <span aria-hidden="true" className="h-px w-5 bg-[var(--border-subtle)]" />}</li>)}</ol>; }

export function ProgressRing({ value = 0, label = "Upload progress", size = 40 }) {
  const progress = Math.max(0, Math.min(100, Number(value) || 0));
  const circumference = 2 * Math.PI * 16;
  return <svg role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress} width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--border-subtle)" strokeWidth="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--color-emerald)" strokeWidth="3" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress / 100)} transform="rotate(-90 20 20)" /></svg>;
}

export function OrbitLoader({ label = "Loading" }) { return <span role="status" aria-label={label} className="inline-flex items-center justify-center"><OrbitLogo size={32} animated /></span>; }
export function DualRing({ label = "Loading" }) { return <OrbitLoader label={label} />; }
export function SearchLens() { return <span role="status" aria-label="Searching jobs" className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]"><span aria-hidden="true">⌕</span> Searching jobs…</span>; }
export function WaveDots() { return <span role="status" aria-label="Assistant is typing" className="inline-flex items-center"><OrbitLoader label="Assistant is typing" /></span>; }

