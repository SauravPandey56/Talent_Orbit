import { memo } from "react";
import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import Avatar from "../ui/Avatar.jsx";
import { companyName, experienceLabel, modeLabel, plural, salaryLabel, timeAgo, typeLabel } from "../../utils/format.js";

export function SaveButton({ saved, pending, onToggle, withLabel = false }) {
  return (
    <button type="button" aria-pressed={saved} aria-label={withLabel ? undefined : saved ? "Remove from saved jobs" : "Save job"} disabled={pending} onClick={onToggle} className={withLabel ? "btn btn-secondary btn-lg" : "btn btn-ghost btn-icon relative z-10"}>
      <Bookmark size={18} strokeWidth={1.5} aria-hidden="true" className={saved ? "fill-current text-accent" : ""} />
      {withLabel && (saved ? "Saved" : "Save job")}
    </button>
  );
}

/** One listing as a row. The title link covers the row, so the whole of it is a target. */
function JobCard({ job, save, headingLevel: Heading = "h2" }) {
  const company = companyName(job);
  const matched = job.matchedSkills || [];
  const required = job.requiredSkills || [];
  return (
    <article className="relative flex gap-4 px-4 py-5 transition-colors hover:bg-bg sm:px-5">
      <Avatar name={company} fileId={job.recruiterId?.company?.logoFileId} square />
      <div className="min-w-0 flex-1">
        <div className="gap-6 sm:flex sm:justify-between">
          <div className="min-w-0">
            <Heading className="text-base font-medium leading-snug text-ink">
              <Link to={`/jobs/${job._id}`} className="after:absolute after:inset-0 hover:text-accent">{job.title}</Link>
            </Heading>
            <p className="mt-0.5 text-sm text-ink-2">{company}, {job.location || "location not listed"}</p>
          </div>
          <div className="mt-2 flex shrink-0 flex-wrap items-baseline gap-x-3 whitespace-nowrap text-sm sm:mt-0 sm:block sm:text-right">
            <p className="font-medium leading-snug text-ink sm:text-base">{salaryLabel(job)}</p>
            {job.createdAt && <p className="text-ink-3 sm:mt-0.5">{timeAgo(job.createdAt)}</p>}
          </div>
        </div>
        <p className="mt-2 text-sm text-ink-3">
          {[modeLabel(job.workMode), typeLabel(job.jobType), experienceLabel(job.experienceLevel), job.openings > 1 ? plural(job.openings, "opening") : ""].filter(Boolean).join(" · ")}
        </p>
        {Number.isFinite(job.matchPercent) && matched.length > 0 && (
          <p className="mt-2 text-sm text-ink-2"><span className="tabular font-medium text-accent">{job.matchPercent}% match</span> on {matched.join(", ")}{required.length > matched.length ? `. Also asks for ${required.filter((skill) => !matched.includes(skill)).join(", ")}` : ""}</p>
        )}
      </div>
      {save?.canSave && <div className="-mr-2 -mt-2 shrink-0"><SaveButton saved={save.saved.has(String(job._id))} pending={save.pendingId === String(job._id)} onToggle={() => save.toggle(job._id)} /></div>}
    </article>
  );
}

export default memo(JobCard);
