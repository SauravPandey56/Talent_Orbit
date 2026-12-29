import { useState } from "react";
import RejectRecruiterDialog from "../components/admin/RejectRecruiterDialog.jsx";
import { Button, ErrorState, ListSkeleton, PageHeader } from "../components/ui/index.jsx";
import useAdminAction from "../hooks/useAdminAction.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { api, apiErrorMessage } from "../utils/api.js";
import { companyName, formatDate } from "../utils/format.js";

function Queue({ title, empty, items, render }) {
  return (
    <section>
      <h2 className="flex items-baseline gap-2 text-section">{title}<span className="tabular text-sm font-normal text-ink-3">{items.length}</span></h2>
      {items.length ? <ul className="panel mt-3 divide-y divide-line">{items.map((item) => <li key={item._id} className="flex flex-wrap items-start justify-between gap-4 p-5">{render(item)}</li>)}</ul> : <p className="mt-1 text-sm text-ink-2">{empty}</p>}
    </section>
  );
}

function Detail({ title, meta, children }) {
  return <div className="min-w-0 max-w-2xl flex-1 basis-64"><h3 className="font-medium">{title}</h3><p className="text-sm text-ink-3 [overflow-wrap:anywhere]">{meta}</p>{children && <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-2">{children}</p>}</div>;
}

export default function AdminModeration() {
  useTitle("Moderation");
  const [rejecting, setRejecting] = useState(null);
  const { data, error, reload } = useLoad(() => api.get("/admin/moderation").then((res) => res.data));
  const { run, ask, busy, dialog } = useAdminAction(reload);
  const verify = (item, body, message) => run(() => api.patch(`/admin/recruiters/${item._id}/verification`, body), message);

  return (
    <>
      <PageHeader title="Moderation" description="Recruiters to verify, and jobs and users flagged for review" />
      {error ? <div className="panel"><ErrorState title="The queue could not be loaded" description={apiErrorMessage(error)} onRetry={reload} /></div>
        : !data ? <div className="panel"><ListSkeleton label="Loading moderation queue" /></div>
          : (
            <div className="grid gap-10">
              <Queue title="Recruiters to verify" empty="Every recruiter has been reviewed" items={data.pendingRecruiters} render={(item) => (
                <>
                  <Detail title={item.company?.name || "No company name given"} meta={`${item.name}, ${item.email}, registered ${formatDate(item.createdAt)}`}>{item.company?.description}</Detail>
                  <div className="flex gap-2"><Button size="sm" disabled={busy} onClick={() => verify(item, { status: "approved" }, `${item.name} can now post jobs`)}>Approve</Button><Button size="sm" variant="secondary" disabled={busy} onClick={() => setRejecting(item)}>Reject</Button></div>
                </>
              )} />
              <Queue title="Flagged jobs" empty="No jobs are flagged" items={data.flaggedJobs} render={(job) => (
                <>
                  <Detail title={job.title} meta={`${companyName(job)}${job.isActive ? "" : ", already taken down"}`}>{job.description}</Detail>
                  <div className="flex gap-2"><Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => api.post(`/admin/jobs/${job._id}/unflag`), "Flag cleared")}>Clear flag</Button>{job.isActive && <Button size="sm" variant="danger" disabled={busy} onClick={() => ask({ title: `Take down ${job.title}?`, body: "It disappears from search and stops taking applications. Existing applications are kept.", confirmLabel: "Take down job", success: "Job taken down", action: () => api.post(`/admin/jobs/${job._id}/remove`) })}>Take down</Button>}</div>
                </>
              )} />
              <Queue title="Flagged users" empty="No users are flagged" items={data.flaggedUsers} render={(user) => (
                <>
                  <Detail title={user.name} meta={`${user.email}, ${user.role === "candidate" ? "job seeker" : user.role}${user.isBlocked ? ", already blocked" : ""}`} />
                  <div className="flex gap-2"><Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => api.post(`/admin/users/${user._id}/unflag`), "Flag cleared")}>Clear flag</Button>{!user.isBlocked && <Button size="sm" variant="danger" disabled={busy} onClick={() => ask({ title: `Block ${user.name}?`, body: "They will not be able to sign in until you unblock them.", confirmLabel: "Block user", success: "User blocked", action: () => api.post(`/admin/users/${user._id}/block`) })}>Block</Button>}</div>
                </>
              )} />
            </div>
          )}
      <RejectRecruiterDialog recruiter={rejecting} busy={busy} onClose={() => setRejecting(null)} onReject={async (note) => { if (await verify(rejecting, { status: "rejected", note }, "Recruiter rejected")) setRejecting(null); }} />
      {dialog}
    </>
  );
}
