import { motion } from "framer-motion";
import { MOTION, useMotionPreference } from "../motion/motionTokens.js";

// Waypoints on a quarter ellipse centred at (520, 470) in a 560 x 520 plate.
const POINTS = [
  { label: "Applied", date: "2 Mar", x: 43, y: 427 },
  { label: "In review", date: "5 Mar", x: 82, y: 303 },
  { label: "Shortlisted", date: "9 Mar", x: 169, y: 190 },
  { label: "Interview", date: "Thu, 11:00", x: 295, y: 108, current: true },
  { label: "Decision", x: 470, y: 62, ahead: true },
];

/** The hero visual: one application plotted along its orbit, with the message that moved it. */
export default function HeroPlate() {
  const { reduced } = useMotionPreference();
  return (
    <figure className="relative aspect-[560/520] w-full overflow-hidden rounded-2xl bg-plate text-plate-ink">
      <svg viewBox="0 0 560 520" fill="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <g className="stroke-plate-2" strokeOpacity="0.22">
          <path d="M130 470A390 330 0 0 1 520 140" />
          <path d="M220 470A300 250 0 0 1 520 220" />
          <path d="M-60 470A580 500 0 0 1 520 -30" />
        </g>
        <path d="M40 470A480 410 0 0 1 520 60" className="stroke-plate-2" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        <motion.path
          d="M43 427A480 410 0 0 1 295 108" className="stroke-plate-accent" strokeWidth="2.5" strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.9, ease: MOTION.ease }}
        />
        {POINTS.map(({ label, x, y, current, ahead }) => current ? (
          <g key={label}>
            <circle cx={x} cy={y} r="15" className="fill-plate stroke-plate-accent" strokeWidth="2.5" />
            <circle cx={x} cy={y} r="6" className="fill-plate-accent" />
          </g>
        ) : <circle key={label} cx={x} cy={y} r="6.5" className={ahead ? "fill-plate stroke-plate-2" : "fill-plate-accent"} strokeWidth="2" />)}
      </svg>

      <div aria-hidden="true">
        {POINTS.map(({ label, date, x, y, current, ahead }) => (
          <div
            key={label}
            className={`absolute text-[13px] leading-[1.35] ${ahead ? "-translate-x-1/2 -translate-y-full pb-3 text-plate-2" : current ? "pl-6 pt-1 sm:pl-7" : "pl-4"}`}
            style={{ left: `${(x / 560) * 100}%`, top: `${((y - (ahead ? 0 : 9)) / 520) * 100}%` }}
          >
            <span className={current ? "font-medium" : ""}>{label}</span>
            {date && <span className="block text-plate-2">{date}</span>}
          </div>
        ))}
      </div>

      <div className="absolute bottom-[6%] right-[5%] w-[52%] rounded-xl bg-surface p-3 text-ink sm:w-[58%] sm:p-5">
        <p className="font-medium leading-snug">Senior backend engineer</p>
        <p className="text-sm text-ink-3">Kaveri Systems, Bengaluru</p>
        <p className="mt-3 hidden border-t border-line pt-3 text-sm leading-6 text-ink-2 min-[420px]:block">Video call with Meera on Thursday at 11:00. Bring one example of a system you ran.</p>
      </div>
      <figcaption className="sr-only">Example application for a senior backend engineer role, plotted from applied through review and shortlist to an interview, with the decision still ahead.</figcaption>
    </figure>
  );
}
