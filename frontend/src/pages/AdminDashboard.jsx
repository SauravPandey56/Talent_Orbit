import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, Building2, Briefcase, ClipboardList, RefreshCw, ShieldAlert, Users } from "lucide-react";
import { api } from "../utils/api.js";
import { adminPaths } from "../routing/adminPaths.js";
import AdminStatCard from "../components/admin/AdminStatCard.jsx";
import SimpleBarChart from "../components/admin/SimpleBarChart.jsx";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [moderation, setModeration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [analytics, queue] = await Promise.all([api.get("/admin/analytics"), api.get("/admin/moderation")]);
      setData(analytics.data);
      setModeration(queue.data);
    } catch {
      setData(null);
      setModeration(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  if (loading) return <div className="p-8 text-[var(--text-muted)]" role="status">Loading admin data…</div>;
  if (error) return <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-6"><p role="alert">Admin data could not be loaded.</p><button className="btn-secondary mt-3" onClick={load}>Retry</button></div>;

  const totals = data?.totals || {};
  const pendingCount = [moderation?.flaggedJobs, moderation?.pendingRecruiters, moderation?.flaggedUsers]
    .reduce((sum, items) => sum + (Array.isArray(items) ? items.length : 0), 0);
  const jobsPerWeek = (data?.jobsPerWeek || []).map((row) => ({ label: row.label, value: row.count }));

  return <main className="space-y-8">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-bold text-[var(--text-main)]">Admin dashboard</h1><p className="mt-2 text-[var(--text-muted)]">Current platform totals and review queues.</p></div>
      <button className="btn-secondary" onClick={load}><RefreshCw className="mr-2 h-4 w-4" />Refresh</button>
    </header>
    <section aria-label="Platform totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Number.isFinite(totals.totalUsers) && <AdminStatCard icon={Users} label="Total users" value={totals.totalUsers} />}
      {Number.isFinite(totals.totalRecruiters) && <AdminStatCard icon={Building2} label="Recruiters" value={totals.totalRecruiters} />}
      {Number.isFinite(totals.totalJobsPosted) && <AdminStatCard icon={Briefcase} label="Jobs posted" value={totals.totalJobsPosted} />}
      {Number.isFinite(totals.totalJobApplications) && <AdminStatCard icon={ClipboardList} label="Applications" value={totals.totalJobApplications} />}
      {pendingCount > 0 && <AdminStatCard icon={ShieldAlert} label="Items to review" value={pendingCount} />}
    </section>
    {jobsPerWeek.length > 0 && <section className="card-surface"><h2 className="mb-4 text-lg font-semibold">Jobs posted by week</h2><div className="h-64"><SimpleBarChart data={jobsPerWeek} fill="var(--color-ink)" /></div></section>}
    <section className="grid gap-6 lg:grid-cols-2">
      {data?.topCompanies?.length > 0 && <div className="card-surface"><h2 className="mb-3 text-lg font-semibold">Top hiring companies</h2><div className="divide-y divide-[var(--border-subtle)]">{data.topCompanies.map((company) => <p className="py-3" key={company.company}>{company.company} <span className="text-[var(--text-muted)]">· {company.jobs} jobs</span></p>)}</div></div>}
      {data?.mostAppliedJobs?.length > 0 && <div className="card-surface"><h2 className="mb-3 text-lg font-semibold">Most applied jobs</h2><div className="divide-y divide-[var(--border-subtle)]">{data.mostAppliedJobs.map((job) => <Link className="flex justify-between gap-4 py-3" key={job.jobId} to={`/jobs/${job.jobId}`}><span>{job.title}</span><span className="text-[var(--text-muted)]">{job.applications} applications</span></Link>)}</div></div>}
      {pendingCount > 0 && <Link to={`${adminPaths.base}/moderation`} className="card-surface flex items-center gap-3"><Activity aria-hidden /><span>Review moderation queue ({pendingCount})</span></Link>}
    </section>
  </main>;
}
