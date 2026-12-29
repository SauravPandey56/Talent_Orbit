import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Ban, Check, ClipboardList, Search, X } from "lucide-react";
import AdminTable, { RowMenu } from "../components/admin/AdminTable.jsx";
import RejectRecruiterDialog from "../components/admin/RejectRecruiterDialog.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import { Badge, PageHeader } from "../components/ui/index.jsx";
import useAdminAction from "../hooks/useAdminAction.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { adminPaths } from "../routing/adminPaths.js";
import { api } from "../utils/api.js";
import { formatDate } from "../utils/format.js";

export const VERIFICATION = { pending: { label: "Waiting", tone: "warn" }, approved: { label: "Approved", tone: "good" }, rejected: { label: "Rejected", tone: "bad" } };

export default function AdminRecruiters() {
  useTitle("Recruiters");
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get("search") || "");
  const [rejecting, setRejecting] = useState(null);
  const { data: recruiters, loading, error, reload } = useLoad(() => api.get("/admin/recruiters").then((res) => res.data.recruiters));
  const { run, ask, busy, dialog } = useAdminAction(reload);
  const status = VERIFICATION[params.get("status")] ? params.get("status") : "";
  const all = recruiters || [];
  const query = term.trim().toLowerCase();
  const rows = recruiters && all.filter((item) => !status || item.verificationStatus === status).filter((item) => !query || [item.name, item.email, item.company].some((value) => value.toLowerCase().includes(query)));
  const verify = (item, body, message) => run(() => api.patch(`/admin/recruiters/${item._id}/verification`, body), message);

  const menu = (item) => [
    item.verificationStatus !== "approved" && { label: "Approve", icon: Check, onSelect: () => verify(item, { status: "approved" }, `${item.name} can now post jobs`) },
    item.verificationStatus !== "rejected" && { label: "Reject", icon: X, onSelect: () => setRejecting(item) },
    { label: "View applications", icon: ClipboardList, to: `${adminPaths.base}/applications?recruiterId=${item._id}` },
    "divider",
    item.isBlocked
      ? { label: "Unblock", icon: Ban, onSelect: () => run(() => api.post(`/admin/users/${item._id}/unblock`), "Recruiter unblocked") }
      : { label: "Block", icon: Ban, tone: "danger", onSelect: () => ask({ title: `Block ${item.name}?`, body: "They will not be able to sign in until you unblock them. Their jobs stay as they are.", confirmLabel: "Block recruiter", success: "Recruiter blocked", action: () => api.post(`/admin/users/${item._id}/block`) }) },
  ];

  return (
    <>
      <PageHeader title="Recruiters" description="Only approved recruiters can post jobs" />
      <Tabs label="Verification" value={status} onChange={(value) => setParams(value ? { status: value } : {})} tabs={[{ value: "", label: "All", count: all.length }, ...Object.entries(VERIFICATION).map(([value, { label }]) => ({ value, label, count: all.filter((item) => item.verificationStatus === value).length }))]} />
      <div className="relative my-4 max-w-md"><Search size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input type="search" aria-label="Search recruiters" placeholder="Name, email or company" className="field pl-9" value={term} onChange={(event) => setTerm(event.target.value)} /></div>
      <AdminTable label="recruiters" rows={rows} loading={loading} error={error} onRetry={reload} empty={{ title: "No recruiters match", description: "Try another status or a shorter search." }} columns={[
        { label: "Recruiter", main: true, render: (item) => <><p className="font-medium text-ink">{item.name}</p><p className="text-ink-3">{item.email}</p></> },
        { label: "Company", render: (item) => item.company || "Not given" },
        { label: "Verification", render: (item) => <><Badge tone={VERIFICATION[item.verificationStatus].tone}>{VERIFICATION[item.verificationStatus].label}</Badge>{item.isBlocked && <span className="ml-4"><Badge tone="bad">Blocked</Badge></span>}{item.verificationStatus === "rejected" && item.verificationNote && <p className="mt-1 max-w-xs text-ink-3">{item.verificationNote}</p>}</> },
        { label: "Jobs", render: (item) => item.jobsPosted },
        { label: "Applicants", render: (item) => item.applicants },
        { label: "Joined", className: "whitespace-nowrap", render: (item) => formatDate(item.createdAt) },
        { label: "Actions", menu: true, render: (item) => <RowMenu label={`Actions for ${item.name}`} items={menu(item)} /> },
      ]} />
      <RejectRecruiterDialog recruiter={rejecting} busy={busy} onClose={() => setRejecting(null)} onReject={async (note) => { if (await verify(rejecting, { status: "rejected", note }, "Recruiter rejected")) setRejecting(null); }} />
      {dialog}
    </>
  );
}
