import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import WeeklyChart from "../components/admin/WeeklyChart.jsx";
import SimpleBarChart from "../components/admin/SimpleBarChart.jsx";
import { ErrorState, PageHeader, Skeleton, StatStrip } from "../components/ui/index.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { adminPaths } from "../routing/adminPaths.js";
import { api } from "../utils/api.js";

const count = (value) => Number(value || 0).toLocaleString("en-IN");

export default function AdminDashboard() {
  useTitle("Admin dashboard");
  const { data, error, reload } = useLoad(async () => {
    const [analytics, queue] = await Promise.all([api.get("/admin/analytics"), api.get("/admin/moderation")]);
    return { ...analytics.data, queue: queue.data };
  });

  if (error && !data) return <><PageHeader title="Admin dashboard" /><div className="panel"><ErrorState title="The dashboard could not be loaded" onRetry={reload} /></div></>;
  if (!data) return <><PageHeader title="Admin dashboard" /><div role="status" aria-label="Loading dashboard" className="grid gap-6"><Skeleton className="h-20 rounded-xl" /><Skeleton className="h-72 rounded-xl" /></div></>;

  const { totals = {}, queue, jobsPerWeek, topCompanies = [] } = data;
  const waiting = [
    { label: "Recruiters to verify", names: (queue.pendingRecruiters || []).map((item) => item.company?.name || item.name) },
    { label: "Flagged jobs", names: (queue.flaggedJobs || []).map((item) => item.title) },
    { label: "Flagged users", names: (queue.flaggedUsers || []).map((item) => item.name) },
  ].filter((item) => item.names.length);

  return (
    <>
      <PageHeader title="Admin dashboard" />
      <div className="grid grid-cols-1 gap-8">
        <section aria-labelledby="queue-title">
          <h2 id="queue-title" className="text-section">Waiting for you</h2>
          {waiting.length ? (
            <ul className="mt-3 border-t border-line">
              {waiting.map(({ label, names }) => (
                <li key={label} className="relative flex items-center gap-4 border-b border-line py-3.5">
                  <span className="tabular w-8 text-2xl font-medium leading-none">{names.length}</span>
                  <span className="min-w-0 flex-1"><Link to={`${adminPaths.base}/moderation`} className="font-medium after:absolute after:inset-0 hover:text-accent">{label}</Link><span className="block truncate text-sm text-ink-2">{names.slice(0, 3).join(", ")}{names.length > 3 && ` and ${names.length - 3} more`}</span></span>
                  <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-3" />
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-ink-2">Nothing needs a decision right now</p>}
        </section>
        <StatStrip label="Platform totals" items={[
          { label: "Users", value: count(totals.totalUsers) }, { label: "Recruiters", value: count(totals.totalRecruiters) }, { label: "Job seekers", value: count(totals.totalJobSeekers) },
          { label: "Jobs posted", value: count(totals.totalJobsPosted) }, { label: "Applications", value: count(totals.totalJobApplications) },
        ]} />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10">
          <div className="panel p-5 sm:p-6"><WeeklyChart title="Jobs posted" unit="jobs" data={jobsPerWeek} /></div>
          <SimpleBarChart title="Most open jobs" subtitle="By company" data={topCompanies.map((row) => ({ label: row.company, value: row.jobs }))} emptyLabel="No open jobs yet" />
        </div>
      </div>
    </>
  );
}
