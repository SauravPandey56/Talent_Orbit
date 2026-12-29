import { useMemo } from "react";
import { Link } from "react-router-dom";
import AdminTable from "../components/admin/AdminTable.jsx";
import { Badge, PageHeader } from "../components/ui/index.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { adminPaths } from "../routing/adminPaths.js";
import { api } from "../utils/api.js";

function groupByCompany(recruiters) {
  const companies = new Map();
  for (const recruiter of recruiters) {
    const name = recruiter.company.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    const entry = companies.get(key) || { key, name, recruiters: [], jobs: 0, applicants: 0, approved: 0 };
    entry.recruiters.push(recruiter.name);
    entry.jobs += recruiter.jobsPosted;
    entry.applicants += recruiter.applicants;
    if (recruiter.verificationStatus === "approved") entry.approved += 1;
    companies.set(key, entry);
  }
  return [...companies.values()].sort((a, b) => b.jobs - a.jobs || a.name.localeCompare(b.name));
}

export default function AdminCompanies() {
  useTitle("Companies");
  const { data: recruiters, loading, error, reload } = useLoad(() => api.get("/admin/recruiters").then((res) => res.data.recruiters));
  const rows = useMemo(() => recruiters && groupByCompany(recruiters), [recruiters]);
  return (
    <>
      <PageHeader title="Companies" description="Grouped by the company name each recruiter registered with" />
      <AdminTable label="companies" rows={rows} loading={loading} error={error} onRetry={reload} empty={{ title: "No companies yet", description: "They appear when a recruiter registers with a company name." }} columns={[
        { label: "Company", main: true, render: (row) => <Link to={`${adminPaths.base}/recruiters?search=${encodeURIComponent(row.name)}`} className="font-medium text-ink hover:text-accent">{row.name}</Link> },
        { label: "Recruiters", render: (row) => row.recruiters.join(", ") },
        { label: "Verification", render: (row) => (row.approved ? <Badge tone="good">Approved</Badge> : <Badge tone="warn">Not approved</Badge>) },
        { label: "Jobs", render: (row) => row.jobs },
        { label: "Applicants", render: (row) => row.applicants },
      ]} />
    </>
  );
}
