import SimpleBarChart from "../components/admin/SimpleBarChart.jsx";
import WeeklyChart from "../components/admin/WeeklyChart.jsx";
import AdminTable from "../components/admin/AdminTable.jsx";
import { ErrorState, PageHeader, Skeleton } from "../components/ui/index.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { api, apiErrorMessage } from "../utils/api.js";
import { formatDate } from "../utils/format.js";

export default function AdminAnalyticsPage() {
  useTitle("Analytics");
  const { data, error, reload } = useLoad(() => api.get("/admin/analytics").then((res) => res.data));
  if (!data) {
    return <><PageHeader title="Analytics" />{error ? <div className="panel"><ErrorState title="Analytics could not be loaded" description={apiErrorMessage(error)} onRetry={reload} /></div> : <div role="status" aria-label="Loading analytics" className="grid gap-6"><Skeleton className="h-72 rounded-xl" /><Skeleton className="h-64 rounded-xl" /></div>}</>;
  }
  const { totals } = data;
  const perJob = totals.totalJobsPosted ? (totals.totalJobApplications / totals.totalJobsPosted).toFixed(1) : "0";
  return (
    <>
      <PageHeader title="Analytics" description={`${perJob} applications per job on average`} />
      <div className="grid grid-cols-1 gap-10">
        <div className="panel p-5 sm:p-6"><WeeklyChart title="New accounts" unit="accounts" data={data.registrationsPerWeek} /></div>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
          <SimpleBarChart title="Applications by field" data={data.applicationsByCategory.map((row) => ({ label: row.category, value: row.count }))} emptyLabel="No applications yet" />
          <SimpleBarChart title="Most applied jobs" data={data.mostAppliedJobs.map((row) => ({ key: row.jobId, label: row.title, value: row.applications }))} emptyLabel="No applications yet" />
        </div>
        <section>
          <h2 className="mb-3 text-section">Recruiter activity</h2>
          <AdminTable label="recruiter activity" rows={data.recruiterActivity.map((row) => ({ ...row, key: row.recruiterId }))} columns={[
            { label: "Recruiter", main: true, render: (row) => <><p className="font-medium text-ink">{row.name}</p><p className="text-ink-3">{row.email}</p></> },
            { label: "Jobs posted", render: (row) => row.jobsPosted },
            { label: "Applicants", render: (row) => row.applicants },
            { label: "Last active", render: (row) => formatDate(row.lastActive) || "Never" },
          ]} />
        </section>
      </div>
    </>
  );
}
