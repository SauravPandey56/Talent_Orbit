import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../state/AuthContext.jsx";
import { api, apiErrorMessage } from "../../utils/api.js";
import { plural, timeAgo } from "../../utils/format.js";
import useLoad from "../../hooks/useLoad.js";
import StageTrack from "../applications/StageTrack.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import { ErrorState, PageHeader, Skeleton } from "../ui/index.jsx";
import PipelinePlate from "./PipelinePlate.jsx";
import VerificationNotice from "./VerificationNotice.jsx";

export default function RecruiterDashboard() {
  const { user, refreshMe } = useAuth();
  const { data, loading, error, reload } = useLoad(() => api.get("/jobs/mine/dashboard").then((res) => res.data));
  // The review status can change while the recruiter is signed in.
  useEffect(() => { refreshMe().catch(() => {}); }, []);

  const verified = user?.verificationStatus === "approved";
  const { stats, pipeline = {}, jobs = [], recentApplications = [] } = data || {};
  const openJobs = jobs.filter((job) => job.isActive).sort((a, b) => b.applicantCount - a.applicantCount);
  const waiting = pipeline.applied || 0;

  return (
    <div className="page py-8 sm:py-10">
      <PageHeader title={user?.company?.name || "Dashboard"} description={stats && `${plural(stats.activeJobs, "open job")}, ${plural(stats.totalApplicants, "applicant")}${waiting ? `, ${waiting} new to review` : ""}`}>
        {verified && <Link to="/recruiter/jobs/new" className="btn btn-primary lg:hidden">Post a job</Link>}
      </PageHeader>
      <VerificationNotice user={user} showLink className="mb-6" />

      {loading && !data ? <div role="status" aria-label="Loading dashboard" className="grid gap-6"><Skeleton className="h-52 rounded-2xl" /><Skeleton className="h-64 rounded-xl" /></div>
        : error ? <div className="panel"><ErrorState title="Your dashboard could not be loaded" description={apiErrorMessage(error)} onRetry={reload} /></div>
          : !jobs.length ? <div className="panel"><EmptyState title="No jobs yet" description={verified ? "Post your first role to start receiving applications." : "You can post your first role once your company is approved."} actionLabel={verified ? "Post a job" : undefined} to="/recruiter/jobs/new" /></div>
            : (
              <div className="grid gap-8">
                <PipelinePlate total={stats.totalApplicants} counts={{ applied: pipeline.applied, under_review: pipeline.screening, shortlisted: pipeline.offer, interview: pipeline.interview, selected: pipeline.hired }} />
                <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                  <section aria-labelledby="recent-title" className="min-w-0">
                    <h2 id="recent-title" className="text-section">Recent applications</h2>
                    <div className="panel mt-3 overflow-hidden">
                      {recentApplications.length ? (
                        <ul className="divide-y divide-line">
                          {recentApplications.slice(0, 7).map((item) => (
                            <li key={item._id} className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3.5 transition-colors hover:bg-bg">
                              <div className="min-w-0 basis-52 grow"><Link to={`/recruiter/jobs/${item.jobId?._id}/applicants?application=${item._id}`} className="font-medium after:absolute after:inset-0">{item.candidateId?.name || "Deleted account"}</Link><p className="truncate text-sm text-ink-2">{item.jobId?.title}</p></div>
                              <span className="flex items-center gap-4"><StageTrack compact status={item.status} history={item.statusHistory} /><span className="w-24 text-sm text-ink-3">{timeAgo(item.appliedDate)}</span></span>
                            </li>
                          ))}
                        </ul>
                      ) : <EmptyState title="No applications yet" description="They appear here as soon as someone applies." />}
                    </div>
                  </section>
                  <section aria-labelledby="open-title" className="min-w-0">
                    <div className="flex items-baseline justify-between"><h2 id="open-title" className="text-section">Open jobs</h2><Link to="/recruiter/jobs" className="link text-sm">All jobs</Link></div>
                    <ul className="mt-3 border-t border-line">
                      {openJobs.slice(0, 8).map((job) => (
                        <li key={job._id} className="relative flex items-baseline justify-between gap-4 border-b border-line py-3">
                          <Link to={`/recruiter/jobs/${job._id}/applicants`} className="min-w-0 truncate after:absolute after:inset-0 hover:text-accent">{job.title}</Link>
                          <span className="tabular shrink-0 text-sm text-ink-3">{plural(job.applicantCount, "applicant")}</span>
                        </li>
                      ))}
                      {!openJobs.length && <li className="py-4 text-sm text-ink-2">No job is open for applications</li>}
                    </ul>
                  </section>
                </div>
              </div>
            )}
    </div>
  );
}
