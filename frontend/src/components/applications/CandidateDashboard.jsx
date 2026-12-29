import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { useAuth } from "../../state/AuthContext.jsx";
import { api, apiErrorMessage } from "../../utils/api.js";
import { companyName, formatDate, statusLabel } from "../../utils/format.js";
import { profileChecklist } from "../../utils/profile.js";
import useLoad from "../../hooks/useLoad.js";
import useSavedJobs from "../../hooks/useSavedJobs.js";
import JobCard from "../jobs/JobCard.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import { ErrorState, ListSkeleton, PageHeader, StatStrip } from "../ui/index.jsx";
import { isActive, latestNote } from "./ApplicationCard.jsx";
import StageTrack from "./StageTrack.jsx";

const lastMoved = (application) => new Date(application.statusHistory?.at(-1)?.at || application.appliedDate || 0).getTime();

function ProgressRow({ application }) {
  const job = application.jobId;
  const note = latestNote(application);
  return (
    <li className="relative px-5 py-4 transition-colors hover:bg-bg">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 basis-60 grow">
          <Link to="/candidate/applications" className="font-medium after:absolute after:inset-0">{job?.title || "Job removed by the recruiter"}</Link>
          {job && <p className="text-sm text-ink-2">{companyName(job)}</p>}
        </div>
        <div className="flex items-center gap-4"><StageTrack compact status={application.status} history={application.statusHistory} /><span className="w-20 text-sm">{statusLabel(application.status)}</span></div>
      </div>
      {note && <p className="mt-2 line-clamp-2 max-w-[42rem] text-sm leading-6 text-ink-2">{note.note} <span className="text-ink-3">{formatDate(note.at)}</span></p>}
    </li>
  );
}

function ProfileChecklist({ user }) {
  const items = profileChecklist(user);
  const done = items.filter((item) => item.done).length;
  if (done === items.length) return null;
  return (
    <section aria-labelledby="checklist-title" className="panel self-start p-5">
      <div className="flex items-baseline justify-between gap-3"><h2 id="checklist-title" className="text-section">Finish your profile</h2><span className="tabular text-sm text-ink-3">{done} of {items.length}</span></div>
      <ul className="mt-3">
        {items.map((item) => (
          <li key={item.label} className="border-t border-line first:border-t-0">
            {item.done
              ? <p className="flex min-h-11 items-center gap-3 py-2 text-sm text-ink-3"><Check size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-accent" />{item.label}<span className="sr-only"> (done)</span></p>
              : <Link to={`/profile#${item.section}`} className="group flex min-h-11 items-start gap-3 py-2.5 text-sm"><span aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-[1.5px] border-field group-hover:border-accent" /><span><span className="block group-hover:text-accent">{item.label}</span><span className="block text-ink-3">{item.reason}</span></span></Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function CandidateDashboard() {
  const { user } = useAuth();
  const save = useSavedJobs();
  const applications = useLoad(() => api.get("/applications/me").then((res) => res.data.applications || []));
  const recommended = useLoad(() => api.get("/v1/jobs/recommended").then((res) => res.data.jobs || []));

  const all = applications.data || [];
  const active = all.filter(isActive).sort((a, b) => lastMoved(b) - lastMoved(a));
  const count = (status) => all.filter((item) => item.status === status).length;
  const complete = profileChecklist(user).every((item) => item.done);

  return (
    <div className="page py-8 sm:py-10">
      <PageHeader title="Dashboard"><Link to="/jobs" className="btn btn-primary">Find jobs</Link></PageHeader>
      <div className={`grid gap-6 lg:gap-8 ${complete ? "" : "lg:grid-cols-[minmax(0,1fr)_19rem]"}`}>
        <div className="grid min-w-0 content-start gap-8">
          {all.length > 0 && <StatStrip label="Application totals" items={[{ label: "Sent", value: all.length }, { label: "In progress", value: active.length }, { label: "At interview", value: count("interview") }, { label: "Selected", value: count("selected") }]} />}
          <section aria-labelledby="progress-title">
            <div className="flex items-baseline justify-between gap-4"><h2 id="progress-title" className="text-section">In progress</h2>{all.length > 0 && <Link to="/candidate/applications" className="link text-sm">All applications</Link>}</div>
            <div className="panel mt-3 overflow-hidden">
              {applications.loading && !applications.data ? <ListSkeleton rows={3} label="Loading applications" />
                : applications.error ? <ErrorState title="Your applications could not be loaded" description={apiErrorMessage(applications.error)} onRetry={applications.reload} />
                  : active.length ? <ul className="divide-y divide-line">{active.slice(0, 5).map((item) => <ProgressRow key={item._id} application={item} />)}</ul>
                    : <EmptyState title={all.length ? "Nothing in progress" : "No applications yet"} description="Apply for a job and you can follow its progress here." actionLabel="Find jobs" to="/jobs" />}
            </div>
          </section>
          <section aria-labelledby="recommended-title">
            <h2 id="recommended-title" className="text-section">{user?.skills?.length ? "Recommended for you" : "Recent jobs"}</h2>
            <div className="panel mt-3 overflow-hidden">
              {recommended.loading && !recommended.data ? <ListSkeleton rows={4} label="Loading recommended jobs" />
                : recommended.error ? <ErrorState title="Recommended jobs could not be loaded" description={apiErrorMessage(recommended.error)} onRetry={recommended.reload} />
                  : recommended.data.length ? <div className="divide-y divide-line">{recommended.data.slice(0, 6).map((job) => <JobCard key={job._id} job={job} save={save} headingLevel="h3" />)}</div>
                    : <EmptyState title="No open jobs to recommend" description="New roles appear here as they are published." actionLabel="Browse all jobs" to="/jobs" />}
            </div>
          </section>
        </div>
        {!complete && <div className="order-first lg:order-none"><ProfileChecklist user={user} /></div>}
      </div>
    </div>
  );
}
