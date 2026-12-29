import { useState } from "react";
import { Link } from "react-router-dom";
import { Ellipsis, ExternalLink, Pencil, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../state/AuthContext.jsx";
import { api, apiErrorMessage } from "../utils/api.js";
import { formatDate, modeLabel, plural } from "../utils/format.js";
import { JOB_STATES as STATES, jobState } from "../utils/jobState.js";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import VerificationNotice from "../components/recruiter/VerificationNotice.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Menu from "../components/ui/Menu.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import { Badge, ConfirmDialog, ErrorState, ListSkeleton, PageHeader } from "../components/ui/index.jsx";

export default function RecruiterJobs() {
  useTitle("My jobs");
  const { user } = useAuth();
  const verified = user?.verificationStatus === "approved" || user?.role === "admin";
  const [view, setView] = useState("all");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  // The dashboard endpoint is the one that includes applicant counts.
  const { data: jobs, loading, error, reload, setData } = useLoad(() => api.get("/jobs/mine/dashboard").then((res) => res.data.jobs || []));

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/jobs/${target._id}`);
      setData((items) => items.filter((job) => job._id !== target._id));
      toast.success("Job deleted");
      setTarget(null);
    } catch (deleteError) {
      toast.error(apiErrorMessage(deleteError, "The job could not be deleted"));
    } finally {
      setBusy(false);
    }
  };

  const items = jobs || [];
  const count = (state) => items.filter((job) => jobState(job) === state).length;
  const tabs = [{ value: "all", label: "All", count: items.length }, ...Object.keys(STATES).map((state) => ({ value: state, label: STATES[state].label, count: count(state) })).filter((tab) => tab.count)];
  const shown = view === "all" ? items : items.filter((job) => jobState(job) === view);

  return (
    <div className="page py-8 sm:py-10">
      <PageHeader title="My jobs">{verified && <Link to="/recruiter/jobs/new" className="btn btn-primary lg:hidden">Post a job</Link>}</PageHeader>
      <VerificationNotice user={user} showLink className="mb-6" />
      {items.length > 0 && <div className="mb-5"><Tabs label="Job status" value={view} onChange={setView} tabs={tabs} /></div>}
      <div className="panel overflow-hidden">
        {loading && !jobs ? <ListSkeleton label="Loading jobs" />
          : error ? <ErrorState title="Your jobs could not be loaded" description={apiErrorMessage(error)} onRetry={reload} />
            : !items.length ? <EmptyState title="No jobs yet" description={verified ? "Post your first role to start receiving applications." : "You can post your first role once your company is approved."} actionLabel={verified ? "Post a job" : undefined} to="/recruiter/jobs/new" />
              : (
                <table className="data-table">
                  <thead><tr><th scope="col">Job</th><th scope="col">Status</th><th scope="col">Applicants</th><th scope="col">Openings</th><th scope="col">Posted</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>
                    {shown.map((job) => {
                      const state = STATES[jobState(job)];
                      return (
                        <tr key={job._id}>
                          <td className="cell-main"><Link to={`/recruiter/jobs/${job._id}/applicants`} className="font-medium text-ink hover:text-accent">{job.title}</Link><p className="text-ink-3">{[job.location, modeLabel(job.workMode)].filter(Boolean).filter((value, index, all) => all.indexOf(value) === index).join(", ")}</p></td>
                          <td data-label="Status"><Badge tone={state.tone}>{state.label}</Badge></td>
                          <td data-label="Applicants">{job.applicantCount}</td>
                          <td data-label="Openings" className="max-md:!hidden">{job.openings ?? 1}</td>
                          <td data-label="Posted" className="whitespace-nowrap">{formatDate(job.createdAt)}</td>
                          <td className="cell-menu w-14">
                            <Menu label={`Actions for ${job.title}`} trigger={<Ellipsis size={18} strokeWidth={1.5} aria-hidden="true" />} items={[
                              { label: "Review applicants", to: `/recruiter/jobs/${job._id}/applicants`, icon: Users },
                              verified && { label: "Edit job", to: `/recruiter/jobs/${job._id}/edit`, icon: Pencil },
                              { label: "View listing", to: `/jobs/${job._id}`, icon: ExternalLink },
                              "divider",
                              { label: "Delete job", icon: Trash2, tone: "danger", onSelect: () => setTarget(job) },
                            ]} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
      </div>
      <ConfirmDialog open={Boolean(target)} title={`Delete ${target?.title || "this job"}?`} confirmLabel="Delete job" busy={busy} onCancel={() => setTarget(null)} onConfirm={remove}>
        This also deletes {target?.applicantCount ? `its ${plural(target.applicantCount, "application")}` : "any applications to it"}, and it cannot be undone. To stop taking applications and keep the records, edit the job and unpublish it instead.
      </ConfirmDialog>
    </div>
  );
}
