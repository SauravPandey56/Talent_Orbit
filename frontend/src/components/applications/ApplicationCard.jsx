import { Link } from "react-router-dom";
import { companyName, formatDate, salaryLabel } from "../../utils/format.js";
import { Button } from "../ui/index.jsx";
import StageTrack from "./StageTrack.jsx";
import StatusBadge from "./StatusBadge.jsx";

export const isActive = (application) => !["selected", "rejected", "withdrawn", "job_closed"].includes(application.status);
export const canWithdraw = (application) => ["applied", "shortlisted"].includes(application.status);

/** The recruiter's most recent note. Withdrawing adds an automatic one, which is not theirs. */
export function latestNote(application) {
  return [...(application.statusHistory || [])].reverse().find((event) => event.note && event.status !== "withdrawn");
}

export default function ApplicationCard({ application, onWithdraw }) {
  const job = application.jobId;
  const note = latestNote(application);
  const closing = (application.statusHistory || []).find((event) => event.status === application.status);
  return (
    <article className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 className="font-medium leading-snug">{job?._id ? <Link to={`/jobs/${job._id}`} className="hover:text-accent">{job.title}</Link> : "Job removed by the recruiter"}</h2>
          {job && <p className="mt-0.5 text-sm text-ink-2">{companyName(job)}, {job.location || "location not listed"}</p>}
          {job && <p className="mt-0.5 text-sm text-ink-3">{salaryLabel(job)}</p>}
        </div>
        <StatusBadge status={application.status} />
      </div>
      <div className="mt-5"><StageTrack status={application.status} history={application.statusHistory} /></div>
      {note && (
        <blockquote className="mt-5 border-l-2 border-accent pl-4">
          <p className="max-w-[42rem] text-sm leading-6 text-ink">{note.note}</p>
          <footer className="mt-1 text-sm text-ink-3">Recruiter, {formatDate(note.at)}</footer>
        </blockquote>
      )}
      {!isActive(application) && application.status !== "selected" && closing?.at && <p className="mt-4 text-sm text-ink-3">Closed on {formatDate(closing.at)}</p>}
      {onWithdraw && canWithdraw(application) && <Button variant="ghost" size="sm" className="-ml-3 mt-4" onClick={() => onWithdraw(application)}>Withdraw application</Button>}
    </article>
  );
}
