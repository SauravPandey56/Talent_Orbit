import { STAGES } from "../applications/StageTrack.jsx";
import { statusLabel } from "../../utils/format.js";

/** The application track again, seen from the hiring side: how many people stand at each waypoint. */
export default function PipelinePlate({ counts, total }) {
  const values = STAGES.map((stage) => counts[stage] || 0);
  const open = values.reduce((sum, value) => sum + value, 0);
  return (
    <section aria-labelledby="pipeline-title" className="rounded-2xl bg-plate p-5 text-plate-ink sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="pipeline-title" className="text-section">Where your applicants stand</h2>
        {total > open && <p className="text-sm text-plate-2">{total - open} declined, withdrawn or closed</p>}
      </div>
      <ol className="mt-6 grid sm:mt-8 sm:grid-cols-5">
        {STAGES.map((stage, index) => {
          const value = values[index];
          return (
            <li key={stage} className="relative flex items-center gap-4 pb-5 last:pb-0 sm:block sm:pb-0">
              {index < STAGES.length - 1 && <span aria-hidden="true" className="absolute left-[7px] top-1/2 h-full w-px bg-plate-2/40 sm:left-4 sm:top-auto sm:bottom-[31px] sm:h-px sm:w-full" />}
              <span className="tabular order-3 ml-auto text-2xl font-medium sm:order-none sm:ml-0 sm:block sm:text-[2.5rem] sm:leading-none sm:tracking-tight">{value}</span>
              <span aria-hidden="true" className={`relative h-4 w-4 shrink-0 rounded-full sm:mt-5 sm:block ${value ? "bg-plate-accent" : "border-[1.5px] border-plate-2 bg-plate"}`} />
              <span className="text-sm text-plate-2 sm:mt-1 sm:block">{statusLabel(stage)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
