import { useState } from "react";
import { Download } from "lucide-react";
import AdminTable from "../components/admin/AdminTable.jsx";
import { Button, PageHeader, Select } from "../components/ui/index.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { api } from "../utils/api.js";
import { downloadFile, toCsv } from "../utils/csv.js";
import { formatDate, plural } from "../utils/format.js";

const REPORTS = {
  totals: {
    label: "Platform totals", columns: [{ key: "metric", label: "Metric" }, { key: "value", label: "Value" }],
    rows: ({ totals }) => [["Users", totals.totalUsers], ["Recruiters", totals.totalRecruiters], ["Job seekers", totals.totalJobSeekers], ["Jobs posted", totals.totalJobsPosted], ["Applications", totals.totalJobApplications]].map(([metric, value]) => ({ metric, value })),
  },
  recruiters: {
    label: "Recruiter activity (top 10)", columns: [{ key: "name", label: "Recruiter" }, { key: "email", label: "Email" }, { key: "jobsPosted", label: "Jobs posted" }, { key: "applicants", label: "Applicants" }, { key: "lastActive", label: "Last active" }],
    rows: (data) => data.recruiterActivity.map((row) => ({ ...row, lastActive: formatDate(row.lastActive) })),
  },
  companies: { label: "Companies with most open jobs (top 5)", columns: [{ key: "company", label: "Company" }, { key: "jobs", label: "Open jobs" }, { key: "applicants", label: "Applicants" }], rows: (data) => data.topCompanies },
  jobs: { label: "Most applied jobs (top 5)", columns: [{ key: "title", label: "Job" }, { key: "applications", label: "Applications" }], rows: (data) => data.mostAppliedJobs },
  categories: { label: "Applications by field (top 8)", columns: [{ key: "category", label: "Field" }, { key: "count", label: "Applications" }], rows: (data) => data.applicationsByCategory },
  weekly: {
    label: "Weekly growth (last 8 weeks)", columns: [{ key: "week", label: "Week" }, { key: "jobs", label: "Jobs posted" }, { key: "accounts", label: "New accounts" }],
    rows: (data) => {
      const weeks = new Map();
      const add = (rows, key) => rows.forEach((row) => weeks.set(row.label, { week: row.label, order: row.y * 100 + row.w, jobs: 0, accounts: 0, ...weeks.get(row.label), [key]: row.count }));
      add(data.jobsPerWeek, "jobs");
      add(data.registrationsPerWeek, "accounts");
      return [...weeks.values()].sort((a, b) => a.order - b.order);
    },
  },
};

export default function AdminReports() {
  useTitle("Reports");
  const [type, setType] = useState("totals");
  const { data, loading, error, reload } = useLoad(() => api.get("/admin/analytics").then((res) => res.data));
  const { columns, rows: build } = REPORTS[type];
  const rows = data && build(data).map((row, index) => ({ ...row, key: String(index) }));
  const save = (format) => {
    const name = `talentorbit-${type}-${new Date().toISOString().slice(0, 10)}.${format}`;
    // The byte order mark makes Excel read the file as UTF-8.
    if (format === "csv") downloadFile(name, `\uFEFF${toCsv(columns, rows)}`, "text/csv;charset=utf-8");
    else downloadFile(name, JSON.stringify(rows.map((row) => Object.fromEntries(columns.map(({ key }) => [key, row[key]]))), null, 2), "application/json");
  };
  return (
    <>
      <PageHeader title="Reports" description="Download the figures behind the analytics page" />
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <Select label="Report" value={type} onChange={(event) => setType(event.target.value)} wrapperClassName="w-full sm:w-80">{Object.entries(REPORTS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}</Select>
        <Button disabled={!rows?.length} onClick={() => save("csv")}><Download size={16} strokeWidth={1.5} aria-hidden="true" />Download CSV</Button>
        <Button variant="secondary" disabled={!rows?.length} onClick={() => save("json")}>Download JSON</Button>
      </div>
      <AdminTable label="report" rows={rows} loading={loading} error={error} onRetry={reload} empty={{ title: "Nothing to report yet" }} columns={columns.map(({ key, label }, index) => ({ label, main: index === 0, render: (row) => (index === 0 ? <span className="font-medium text-ink">{row[key]}</span> : row[key]) }))} />
      {rows?.length > 0 && <p className="mt-3 text-sm text-ink-3">{plural(rows.length, "row")}</p>}
    </>
  );
}
