import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import AdminTable from "../components/admin/AdminTable.jsx";
import StageTrack from "../components/applications/StageTrack.jsx";
import StatusBadge from "../components/applications/StatusBadge.jsx";
import { Button, PageHeader, Pagination } from "../components/ui/index.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { api } from "../utils/api.js";
import { companyName, formatDate, plural } from "../utils/format.js";

const SCOPES = {
  jobId: (item) => item?.jobId?.title || "one job",
  recruiterId: (item) => item?.jobId?.recruiterId?.name || "one recruiter",
  candidateId: (item) => item?.candidateId?.name || "one candidate",
};

export default function AdminApplications() {
  useTitle("Applications");
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState("");
  const page = Math.max(1, Number(params.get("page")) || 1);
  const scope = Object.fromEntries(Object.keys(SCOPES).map((key) => [key, params.get(key)]).filter(([, value]) => value));
  const { data, loading, error, reload } = useLoad(() => api.get("/admin/applications", { params: { page, limit: 25, ...scope } }).then((res) => res.data), [params.toString()]);
  const names = Object.keys(scope).map((key) => SCOPES[key](data?.applications[0])).join(", ");
  const query = term.trim().toLowerCase();
  const rows = data?.applications.filter((item) => !query || [item.candidateId?.name, item.candidateId?.email, item.jobId?.title, item.jobId && companyName(item.jobId)].some((value) => String(value || "").toLowerCase().includes(query)));
  return (
    <>
      <PageHeader title="Applications" description={data && `${plural(data.total, "application")}${names ? ` for ${names}` : ""}`}>
        {names && <Button variant="secondary" onClick={() => setParams({})}><X size={16} strokeWidth={1.5} aria-hidden="true" />Show all</Button>}
      </PageHeader>
      <div className="relative my-4 max-w-md"><Search size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input type="search" aria-label="Search the applications on this page" placeholder="Search this page" className="field pl-9" value={term} onChange={(event) => setTerm(event.target.value)} /></div>
      <AdminTable label="applications" rows={rows} loading={loading} error={error} onRetry={reload} empty={{ title: query ? "No matches on this page" : "No applications here" }} columns={[
        { label: "Candidate", main: true, render: (item) => <><p className="font-medium text-ink">{item.candidateId?.name || "Deleted account"}</p><p className="text-ink-3">{item.candidateId?.email}</p></> },
        { label: "Job", render: (item) => <div>{item.jobId?.title || "Deleted job"}{item.jobId && <p className="text-ink-3">{companyName(item.jobId)}</p>}</div> },
        { label: "Stage", render: (item) => <span className="inline-flex flex-wrap items-center justify-end gap-x-4 gap-y-1 md:justify-start"><StageTrack compact status={item.status} history={item.statusHistory} /><StatusBadge status={item.status} /></span> },
        { label: "Applied", className: "whitespace-nowrap", render: (item) => formatDate(item.appliedDate) },
      ]} />
      <div className="mt-6"><Pagination page={page} totalPages={data?.pages} onPageChange={(next) => setParams({ ...scope, page: String(next) })} /></div>
    </>
  );
}
