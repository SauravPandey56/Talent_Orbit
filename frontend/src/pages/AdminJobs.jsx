import { useSearchParams } from "react-router-dom";
import { ClipboardList, ExternalLink, Flag, EyeOff, Trash2 } from "lucide-react";
import AdminTable, { RowMenu } from "../components/admin/AdminTable.jsx";
import { Badge, PageHeader, Pagination } from "../components/ui/index.jsx";
import useAdminAction from "../hooks/useAdminAction.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { adminPaths } from "../routing/adminPaths.js";
import { api } from "../utils/api.js";
import { companyName, formatDate, plural } from "../utils/format.js";
import { JOB_STATES, jobState } from "../utils/jobState.js";

export default function AdminJobs() {
  useTitle("Jobs");
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const { data, loading, error, reload } = useLoad(() => api.get("/admin/jobs", { params: { page, limit: 20 } }).then((res) => res.data), [page]);
  const { run, ask, dialog } = useAdminAction(reload);

  const menu = (job) => {
    const open = jobState(job) === "open";
    return [
      open && { label: "View listing", icon: ExternalLink, to: `/jobs/${job._id}` },
      { label: "View applications", icon: ClipboardList, to: `${adminPaths.base}/applications?jobId=${job._id}` },
      { label: job.isFlagged ? "Clear flag" : "Flag for review", icon: Flag, onSelect: () => run(() => api.post(`/admin/jobs/${job._id}/${job.isFlagged ? "unflag" : "flag"}`), job.isFlagged ? "Flag cleared" : "Job flagged") },
      "divider",
      open && { label: "Take down", icon: EyeOff, tone: "danger", onSelect: () => ask({ title: `Take down ${job.title}?`, body: "It disappears from search and stops taking applications. Existing applications are kept, and the recruiter can publish it again.", confirmLabel: "Take down job", success: "Job taken down", action: () => api.post(`/admin/jobs/${job._id}/remove`) }) },
      { label: "Delete job", icon: Trash2, tone: "danger", onSelect: () => ask({ title: `Delete ${job.title}?`, body: `This also deletes ${job.applicantCount ? `its ${plural(job.applicantCount, "application")}` : "any applications to it"}, and it cannot be undone.`, confirmLabel: "Delete job", success: "Job deleted", action: () => api.delete(`/admin/jobs/${job._id}/delete`) }) },
    ];
  };

  return (
    <>
      <PageHeader title="Jobs" description={data && plural(data.total, "job")} />
      <AdminTable label="jobs" rows={data?.items} loading={loading} error={error} onRetry={reload} empty={{ title: "No jobs yet", description: "Jobs appear here once recruiters post them." }} columns={[
        { label: "Job", main: true, render: (job) => <><p className="font-medium text-ink">{job.title}</p><p className="text-ink-3">{companyName(job)}, {job.location || "location not listed"}</p></> },
        { label: "Status", render: (job) => { const state = JOB_STATES[jobState(job)]; return <span className="inline-flex flex-wrap justify-end gap-x-4 md:justify-start"><Badge tone={state.tone}>{state.label}</Badge>{job.isFlagged && <Badge tone="warn">Flagged</Badge>}</span>; } },
        { label: "Applicants", render: (job) => job.applicantCount },
        { label: "Posted", className: "whitespace-nowrap", render: (job) => formatDate(job.createdAt) },
        { label: "Actions", menu: true, render: (job) => <RowMenu label={`Actions for ${job.title}`} items={menu(job)} /> },
      ]} />
      <div className="mt-6"><Pagination page={page} totalPages={data?.pages} onPageChange={(next) => setParams({ page: String(next) })} /></div>
      {dialog}
    </>
  );
}
