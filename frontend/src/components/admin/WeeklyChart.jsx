import { useMemo, useState } from "react";
import { formatDate } from "../../utils/format.js";

const WEEKS = 9;
const DAY = 864e5;

/** ISO week number and year for a date, matching how the API groups its counts. */
function isoWeek(date) {
  const thursday = new Date(date.getTime() + (3 - ((date.getUTCDay() + 6) % 7)) * DAY);
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return { y: thursday.getUTCFullYear(), w: Math.floor((thursday - yearStart) / DAY / 7) + 1 };
}

/** The API leaves out weeks with nothing in them, so fill those with zero to keep time honest. */
export function fillWeeks(rows = [], today = new Date()) {
  const counts = new Map(rows.map((row) => [`${row.y}-${row.w}`, row.count]));
  const now = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const monday = new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * DAY);
  return Array.from({ length: WEEKS }, (_, index) => {
    const start = new Date(monday.getTime() - (WEEKS - 1 - index) * 7 * DAY);
    const { y, w } = isoWeek(start);
    return { start, count: counts.get(`${y}-${w}`) || 0 };
  });
}

/** Weekly counts as columns. Every column is focusable, and the header reads out the one in hand. */
export default function WeeklyChart({ title, unit, data }) {
  const weeks = useMemo(() => fillWeeks(data), [data]);
  const [active, setActive] = useState(null);
  const max = Math.max(1, ...weeks.map((week) => week.count));
  const total = weeks.reduce((sum, week) => sum + week.count, 0);
  const shown = active === null ? null : weeks[active];

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-section">{title}</h2>
        <span className="tabular text-sm text-ink-2">{shown ? `${shown.count} ${unit} in the week of ${formatDate(shown.start)}` : `${total} ${unit} in ${WEEKS} weeks`}</span>
      </figcaption>
      <div className="relative mt-6">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-44 flex-col justify-between"><span className="border-t border-line" /><span className="border-t border-line" /><span className="border-t border-field" /></div>
        <ul className="relative flex h-44 items-end gap-1.5 sm:gap-3" onMouseLeave={() => setActive(null)}>
          {weeks.map((week, index) => (
            <li key={week.start.toISOString()} className="h-full flex-1">
              <button type="button" aria-label={`Week of ${formatDate(week.start)}: ${week.count} ${unit}`} className="flex h-full w-full cursor-default flex-col items-center justify-end" onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}>
                {week.count > 0 && (week.count === max || index === active) && <span className="tabular mb-1 bg-surface px-1 text-sm text-ink">{week.count}</span>}
                <span className={`block w-full max-w-10 rounded-t transition-colors ${index === active ? "bg-accent-hover" : "bg-accent"}`} style={{ height: week.count ? `${Math.max(3, (week.count / max) * 82)}%` : 0 }} />
              </button>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="mt-2 flex justify-between text-sm text-ink-3"><span>{formatDate(weeks[0].start)}</span><span>This week</span></div>
      </div>
    </figure>
  );
}
