import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { api, apiErrorMessage } from "../utils/api.js";
import { useAuth } from "../state/AuthContext.jsx";
import useLoad from "../hooks/useLoad.js";
import useSavedJobs from "../hooks/useSavedJobs.js";
import useTitle from "../hooks/useTitle.js";
import { companyName, experienceLabel, formatDate, modeLabel, plural, salaryLabel, timeAgo, typeLabel } from "../utils/format.js";
import Avatar from "../components/ui/Avatar.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { ErrorState, Skeleton } from "../components/ui/index.jsx";
import StageTrack from "../components/applications/StageTrack.jsx";
import ApplyDialog from "../components/jobs/ApplyDialog.jsx";
import { SaveButton } from "../components/jobs/JobCard.jsx";

function safeWebsite(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function isOpen(job) {
  return job.isActive !== false && (!job.status || job.status === "published") && (!job.expiresAt || new Date(job.expiresAt) > new Date());
}

function Action({ job, application, onApply, save }) {
  const { isAuthed, user } = useAuth();
  if (application) {
    return (
      <div className="panel p-5">
        <h2 className="font-medium">Your application</h2>
        <div className="mt-4"><StageTrack status={application.status} history={application.statusHistory} /></div>
        <Link to="/candidate/applications" className="btn btn-secondary mt-5 w-full">Open my applications</Link>
      </div>
    );
  }
  if (!isOpen(job)) return <p className="panel p-5 text-ink-2">This job is no longer taking applications.</p>;
  if (!isAuthed) {
    return (
      <div className="grid gap-3">
        <Link to="/login" state={{ from: `/jobs/${job._id}` }} className="btn btn-primary btn-lg">Sign in to apply</Link>
        <p className="text-sm text-ink-2">New here? <Link to="/register" state={{ from: `/jobs/${job._id}` }} className="link">Create an account</Link></p>
      </div>
    );
  }
  if (user?.role !== "candidate") {
    return String(job.recruiterId?._id) === String(user?.id || user?._id)
      ? <div className="grid gap-3"><Link to={`/recruiter/jobs/${job._id}/applicants`} className="btn btn-primary btn-lg">Review applicants</Link><Link to={`/recruiter/jobs/${job._id}/edit`} className="btn btn-secondary btn-lg">Edit job</Link></div>
      : <p className="panel p-5 text-ink-2">You are signed in as a recruiter. Applying needs a job seeker account.</p>;
  }
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3 lg:grid-cols-1">
      <button type="button" className="btn btn-primary btn-lg" onClick={onApply}>Apply for this job</button>
      <SaveButton withLabel saved={save.saved.has(String(job._id))} pending={save.pendingId === String(job._id)} onToggle={() => save.toggle(job._id)} />
    </div>
  );
}

export default function JobDetails() {
  const { id } = useParams();
  const { isAuthed, user } = useAuth();
  const save = useSavedJobs();
  const [applyOpen, setApplyOpen] = useState(false);
  const { data: job, loading, error, reload } = useLoad(() => api.get(`/jobs/${id}`).then((res) => res.data.job), [id]);
  const isCandidate = isAuthed && user?.role === "candidate";
  const { data: application, setData: setApplication } = useLoad(
    async () => {
      if (!isCandidate) return null;
      const { data } = await api.get("/applications/me");
      return (data.applications || []).find((item) => String(item.jobId?._id || item.jobId) === id) || null;
    },
    [id, isCandidate],
  );
  useTitle(job?.title);

  const back = <Link to="/jobs" className="btn btn-ghost btn-sm -ml-3"><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />All jobs</Link>;

  if (loading && !job) {
    return <div role="status" aria-label="Loading job" className="page grid gap-4 py-10"><Skeleton className="h-9 w-2/3" /><Skeleton className="h-5 w-1/3" /><Skeleton className="mt-6 h-64" /></div>;
  }
  if (!job) {
    const missing = [400, 404].includes(error?.response?.status);
    return (
      <div className="page py-8">{back}
        <div className="panel mt-4">
          {missing ? <EmptyState title="This job is not available" description="It may have been filled or taken down." actionLabel="Find other jobs" to="/jobs" />
            : <ErrorState title="This job could not be loaded" description={apiErrorMessage(error)} onRetry={reload} />}
        </div>
      </div>
    );
  }

  const company = job.recruiterId?.company;
  const website = safeWebsite(company?.website);
  const facts = [
    ["Salary", salaryLabel(job)],
    ["Experience", experienceLabel(job.experienceLevel)],
    ["Job type", typeLabel(job.jobType)],
    ["Work mode", modeLabel(job.workMode)],
    ["Openings", job.openings ?? 1],
    ["Posted", timeAgo(job.createdAt)],
    job.expiresAt && ["Closes", formatDate(job.expiresAt)],
  ].filter(Boolean);
  const factList = (
    <dl className="grid grid-cols-2 gap-x-6 border-t border-line text-sm lg:grid-cols-1">
      {facts.map(([label, value]) => <div key={label} className="border-b border-line py-3 lg:flex lg:justify-between lg:gap-4"><dt className="text-ink-3">{label}</dt><dd className="lg:text-right">{value}</dd></div>)}
    </dl>
  );
  const action = <Action job={job} application={application} save={save} onApply={() => setApplyOpen(true)} />;

  return (
    <div className="page py-6 sm:py-8">
      {back}
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <article className="min-w-0">
          <header className="flex items-start gap-4">
            <Avatar name={companyName(job)} fileId={company?.logoFileId} square size="h-14 w-14 text-base" />
            <div className="min-w-0">
              <h1 className="text-title [overflow-wrap:anywhere] sm:text-[2rem] sm:leading-10">{job.title}</h1>
              <p className="mt-1 text-ink-2">{companyName(job)}, {job.location || "location not listed"}</p>
            </div>
          </header>
          <div className="mt-6 grid gap-6 lg:hidden">{action}{factList}</div>

          <h2 className="mt-8 text-section">About the role</h2>
          <div className="mt-2 max-w-[42rem] whitespace-pre-line leading-7 text-ink-2 [overflow-wrap:anywhere]">{job.description}</div>

          {job.requiredSkills?.length > 0 && (
            <>
              <h2 className="mt-8 text-section">Skills</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => {
                  const known = isCandidate && user.skills?.some((own) => own.toLowerCase() === skill.toLowerCase());
                  return <li key={skill} className={`rounded-md px-2.5 py-1 text-sm ${known ? "bg-accent-soft text-ink" : "bg-sunken text-ink-2"}`}>{skill}{known && <span className="sr-only"> (on your profile)</span>}</li>;
                })}
              </ul>
              {isCandidate && user.skills?.length > 0 && <p className="mt-3 text-sm text-ink-3">Highlighted skills are on your profile</p>}
            </>
          )}

          {company?.description && (
            <>
              <h2 className="mt-8 text-section">About {company.name}</h2>
              <p className="mt-2 max-w-[42rem] leading-7 text-ink-2">{company.description}</p>
              {website && <a href={website} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-flex items-center gap-1.5">Company website<ExternalLink size={14} strokeWidth={1.5} aria-hidden="true" /></a>}
            </>
          )}
        </article>

        <aside className="hidden gap-6 self-start lg:sticky lg:top-24 lg:grid">{action}{factList}</aside>
      </div>
      {isCandidate && <ApplyDialog job={job} open={applyOpen} onClose={() => setApplyOpen(false)} onApplied={(created) => { setApplication(created); setApplyOpen(false); toast.success("Application sent"); }} />}
    </div>
  );
}
