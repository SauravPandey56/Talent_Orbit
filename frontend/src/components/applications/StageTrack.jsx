import { formatDate, statusLabel } from "../../utils/format.js";

export const STAGES = ["applied", "under_review", "shortlisted", "interview", "selected"];
const ENDED = ["rejected", "withdrawn", "job_closed"];

/** Works out how far an application travelled, and which stages it skipped on the way. */
export function readTrack(status, history = []) {
  const events = new Map(history.map((event) => [event.status, event]));
  const ended = ENDED.includes(status);
  const visited = STAGES.filter((stage) => events.has(stage));
  const current = ended ? STAGES.indexOf(visited.at(-1) || "applied") : Math.max(0, STAGES.indexOf(status));
  return { current, ended, events };
}

function Waypoint({ state }) {
  if (state === "current") {
    return <span className="relative grid h-4 w-4 place-items-center rounded-full border-[1.5px] border-accent bg-surface"><span className="h-1.5 w-1.5 rounded-full bg-accent" /></span>;
  }
  if (state === "ended") {
    return <span className="grid h-4 w-4 place-items-center rounded-full border-[1.5px] border-ink-3 bg-surface"><span className="h-[1.5px] w-1.5 bg-ink-3" /></span>;
  }
  return <span className={`h-2 w-2 rounded-full ${state === "passed" ? "bg-accent" : "border-[1.5px] border-field bg-surface"}`} />;
}

/**
 * The signature element: one path of waypoints for an application's stage, the same in every role.
 * `compact` is the inline form for rows and tables; `vertical` stays stacked in narrow panels.
 */
export default function StageTrack({ status, history, compact = false, vertical = false }) {
  const { current, ended, events } = readTrack(status, history);
  const label = ended
    ? `${statusLabel(status)}, after reaching stage ${current + 1} of ${STAGES.length}`
    : `${statusLabel(status)}, stage ${current + 1} of ${STAGES.length}`;

  const stateOf = (index) => {
    if (index === current) return ended ? "ended" : "current";
    if (index < current && (index === 0 || !history || events.has(STAGES[index]))) return "passed";
    return "ahead";
  };

  if (compact) {
    return (
      <span role="img" aria-label={label} className="inline-flex h-4 w-28 shrink-0 items-center">
        {STAGES.map((stage, index) => (
          <span key={stage} className={`flex items-center ${index ? "flex-1" : ""}`}>
            {index > 0 && <span className={`h-[1.5px] flex-1 ${index <= current ? "bg-accent" : "bg-field/40"}`} />}
            <Waypoint state={stateOf(index)} />
          </span>
        ))}
      </span>
    );
  }

  return (
    <ol aria-label={label} className={`grid ${vertical ? "" : "sm:grid-cols-5"}`}>
      {STAGES.map((stage, index) => {
        const event = events.get(stage);
        const here = index === current;
        const reached = stateOf(index) !== "ahead";
        return (
          <li key={stage} aria-current={here && !ended ? "step" : undefined} className={`relative flex gap-3 pb-4 last:pb-0 ${vertical ? "" : "sm:block sm:pb-0 sm:pr-3"}`}>
            {index < STAGES.length - 1 && (
              <span aria-hidden="true" className={`absolute left-[7.25px] top-4 h-full w-[1.5px] ${vertical ? "" : "sm:left-2 sm:top-[7.25px] sm:h-[1.5px] sm:w-full"} ${index < current ? "bg-accent" : "bg-field/40"}`} />
            )}
            <span aria-hidden="true" className="relative grid h-4 w-4 shrink-0 translate-y-0.5 place-items-center sm:translate-y-0"><Waypoint state={stateOf(index)} /></span>
            <span className={`min-w-0 text-sm ${vertical ? "" : "sm:mt-2 sm:block"}`}>
              <span className={`block ${here ? "font-medium text-ink" : reached ? "text-ink-2" : "text-ink-3"}`}>{statusLabel(stage)}</span>
              {event?.at && <time dateTime={event.at} className="block text-ink-3">{formatDate(event.at)}</time>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
