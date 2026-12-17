import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Calendar, ChevronRight, ClipboardList, Send, UserCheck, Users, Video, Eye, Target, Award, CheckCircle } from "lucide-react";
import { useAuth } from "../state/AuthContext.jsx";
import { api } from "../utils/api.js";
import JobCard from "../components/jobs/JobCard.jsx";
import JobListSkeleton from "../components/jobs/JobListSkeleton.jsx";

function profileCompletionPercent(user) {
  if (!user) return 0;
  const checks = [
    Boolean(user.name?.trim()?.length > 1),
    Array.isArray(user.skills) && user.skills.length > 0,
    Boolean(user.qualification?.trim()),
    Boolean(user.preferredCategory?.trim()),
    Boolean(user.resume?.fileId),
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <article className="card-surface p-5 shadow-card">
      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-emerald)]/10 text-[var(--color-emerald)]">
        <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
      </div>
      <div className="text-3xl font-semibold tracking-tight text-[var(--text-main)] tabular-nums">{value}</div>
      <div className="mt-1 text-small font-medium text-[var(--text-muted)]">{label}</div>
    </article>
  );
}

function RecruiterDashboard() {
  const { user, refreshMe } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = async () => {
    setLoading(true);
    setError(false);
    try { const response = await api.get("/recruiter/dashboard"); setData(response.data.data); }
    catch { setData(null); setError(true); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); refreshMe?.().catch(() => {}); }, []);
  const jobs = data?.jobs || [];
  const applications = data?.recentApplications || [];
  return <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold text-[var(--text-main)]">Recruiter dashboard</h1><p className="mt-2 text-[var(--text-muted)]">Welcome, {(user?.name || "Recruiter").split(" ")[0]}.</p></div><Link className="btn-primary w-auto" to="/recruiter/jobs/new">Post a job</Link></header>
    {loading ? <JobListSkeleton count={3} /> : error ? <section role="alert" className="card-surface"><p>Dashboard data could not be loaded.</p><button className="btn-secondary mt-3" onClick={load}>Retry</button></section> : <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Recruiter totals">
        {Number.isFinite(data?.stats?.activeJobs) && <StatCard icon={Briefcase} label="Active jobs" value={data.stats.activeJobs} />}
        {Number.isFinite(data?.stats?.totalApplicants) && <StatCard icon={Users} label="Applicants" value={data.stats.totalApplicants} />}
        {Number.isFinite(data?.stats?.interviewsScheduled) && <StatCard icon={Calendar} label="Interviews" value={data.stats.interviewsScheduled} />}
        {Number.isFinite(data?.stats?.hiredCandidates) && <StatCard icon={UserCheck} label="Hired candidates" value={data.stats.hiredCandidates} />}
      </section>
      <section className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Your job listings</h2><Link className="text-[var(--color-emerald)]" to="/recruiter/jobs">View all jobs</Link></div>
        {jobs.length ? <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">{jobs.slice(0, 6).map((job) => <article key={job._id} className="py-4 transition-colors hover:border-[var(--color-emerald)]"><h3 className="font-display text-lg font-semibold">{job.title}</h3><p className="mt-1 text-sm text-[var(--text-muted)]">{job.location || "Location not specified"} · {job.applicantCount ?? 0} applicants</p></article>)}</div> : <div className="card-surface"><p>You have not posted a job yet.</p><Link className="mt-3 inline-block text-[var(--color-emerald)]" to="/recruiter/jobs/new">Post your first job</Link></div>}
      </section>
      {applications.length > 0 && <section className="card-surface"><h2 className="mb-4 text-xl font-semibold">Recent applications</h2><ul className="divide-y divide-[var(--border-subtle)]">{applications.map((application) => <li key={application._id} className="flex flex-wrap justify-between gap-2 py-3"><span>{application.candidateId?.name || "Candidate"} · {application.jobId?.title || "Job"}</span><span className="capitalize text-[var(--text-muted)]">{application.status}</span></li>)}</ul></section>}
    </>}
  </main>;
}
function CandidateDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [applicationsError, setApplicationsError] = useState(false);
  const [jobsError, setJobsError] = useState(false);

  const loadApplications = () => {
    setLoadingApplications(true); setApplicationsError(false);
    return api.get('/applications/me').then((res) => setApplications(res.data.applications || [])).catch(() => setApplicationsError(true)).finally(() => setLoadingApplications(false));
  };
  const loadJobs = () => {
    setLoadingJobs(true); setJobsError(false);
    return api.get('/v1/jobs/recommended').then((res) => setRecommendedJobs(res.data.jobs || [])).catch(() => { setRecommendedJobs([]); setJobsError(true); }).finally(() => setLoadingJobs(false));
  };
  useEffect(() => { loadApplications(); loadJobs(); }, []);

  const stats = useMemo(() => ({
    total: applications.length,
    underReview: applications.filter((a) => a.status === 'under_review').length,
    interview: applications.filter((a) => a.status === 'interview').length,
    offers: applications.filter((a) => ['shortlisted', 'selected'].includes(a.status)).length,
    selected: applications.filter((a) => a.status === 'selected').length,
  }), [applications]);
  const recent = useMemo(() => [...applications].sort((a, b) => new Date(b.appliedDate || b.createdAt) - new Date(a.appliedDate || a.createdAt)).slice(0, 3), [applications]);
  const completion = profileCompletionPercent(user);
  const statusLabel = (status) => status ? String(status).replaceAll('_', ' ') : 'Status unavailable';

  return <main className="min-h-screen px-4 py-8 md:px-8"><div className="mx-auto max-w-7xl">
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-6 shadow-sm"><div><h1 className="text-3xl font-bold text-[var(--text-main)]">Candidate dashboard</h1><p className="mt-2 text-[var(--text-muted)]">Review your applications and find jobs that fit your profile.</p></div><div className="flex flex-wrap gap-3"><Link to="/candidate" className="btn-secondary">Complete your profile</Link><Link to="/jobs" className="btn-primary w-auto">Browse jobs</Link></div></header>
    {!loadingApplications && !applicationsError && applications.length > 0 && <section aria-label="Application totals" className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"><StatCard icon={Send} label="Applications sent" value={stats.total}/><StatCard icon={Eye} label="Under review" value={stats.underReview}/><StatCard icon={Video} label="Interviews" value={stats.interview}/><StatCard icon={Target} label="Offers received" value={stats.offers}/><StatCard icon={Award} label="Selections" value={stats.selected}/></section>}
    <div className="grid items-start gap-8 lg:grid-cols-12"><div className="flex flex-col gap-8 lg:col-span-8">
      <section><h2 className="mb-3 text-xl font-bold text-[var(--text-main)]">Recommended jobs</h2>{loadingJobs ? <JobListSkeleton count={4}/> : jobsError ? <div role="alert" className="card-surface"><p>Recommended jobs could not be loaded.</p><button onClick={loadJobs} className="btn-secondary mt-3">Retry</button></div> : recommendedJobs.length ? <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">{recommendedJobs.slice(0,6).map((job)=><JobCard key={job._id} job={job}/>)}</div> : <div className="card-surface"><p>No recommended jobs are available right now.</p><Link className="mt-3 inline-block font-semibold text-[var(--color-emerald)]" to="/jobs">Browse all jobs</Link></div>}</section>
      <section className="card-surface p-6"><div className="mb-6 flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-xl font-bold text-[var(--text-main)]"><ClipboardList className="h-5 w-5 text-[var(--color-emerald)]"/>Recent applications</h2><Link to="/candidate/applications" className="text-sm font-semibold text-[var(--color-emerald)]">View all</Link></div>
        {loadingApplications ? <div className="py-8 text-center text-slate-500">Loading applications…</div> : applicationsError ? <div role="alert"><p>Applications could not be loaded.</p><button className="btn-secondary mt-3" onClick={loadApplications}>Retry</button></div> : recent.length ? <ul className="divide-y divide-[var(--border-subtle)]">{recent.map((application)=>{const job=application.jobId;return <li key={application._id}><Link to={job?._id?`/jobs/${job._id}`:'/candidate/applications'} className="flex flex-col justify-between gap-2 py-4 transition-colors hover:text-[var(--color-emerald)] sm:flex-row sm:items-center"><span className="min-w-0"><strong className="block truncate font-display text-lg text-[var(--text-main)]">{job?.title||'Job details unavailable'}</strong><span className="mt-1 block text-sm text-[var(--text-muted)]">{job?.recruiterId?.company?.name||'Company details unavailable'}</span></span><span className="w-fit rounded-lg bg-[var(--color-emerald)]/10 px-3 py-1.5 text-xs font-bold capitalize text-[var(--color-emerald)]">{statusLabel(application.status)}</span></Link></li>})}</ul> : <div className="text-center"><p className="font-semibold">No applications yet</p><p className="mt-1 text-sm text-[var(--text-muted)]">Browse jobs and apply to start tracking applications here.</p><Link className="mt-3 inline-block font-semibold text-[var(--color-emerald)]" to="/jobs">Browse jobs</Link></div>}
      </section>
    </div>
    {(completion < 100 || !user?.resume?.fileId || !user?.skills?.length) && <aside className="lg:col-span-4"><section className="card-surface p-6"><div className="mb-5 h-1.5 rounded-full bg-slate-200"><div className="h-full rounded-full bg-[var(--color-emerald)]" style={{width:`${completion}%`}}/></div><h2 className="text-lg font-bold text-[var(--text-main)]">Profile strength</h2><p className="mb-5 mt-1 text-sm font-semibold text-[var(--color-emerald)]">{completion}% complete</p><ul className="space-y-4">{!user?.skills?.length&&<li className="flex gap-3"><CheckCircle className="h-5 w-5 shrink-0 text-slate-400"/><span><strong className="block text-sm">Add your skills</strong><span className="text-xs text-[var(--text-muted)]">Skills help us recommend relevant jobs.</span></span></li>}{!user?.resume?.fileId&&<li className="flex gap-3"><CheckCircle className="h-5 w-5 shrink-0 text-slate-400"/><span><strong className="block text-sm">Add a resume</strong><span className="text-xs text-[var(--text-muted)]">A resume is needed to apply.</span></span></li>}</ul><Link to="/candidate" className="btn-secondary mt-6 block w-full text-center">Complete your profile</Link></section></aside>}
    </div>
  </div></main>;
}
export default function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === "candidate") {
    return <CandidateDashboard />;
  }

  if (user.role === "recruiter") {
    return <RecruiterDashboard />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-h2 text-[var(--text-main)]">Admin dashboard</h1>
        <p className="mt-2 text-body text-[var(--text-muted)]">Admin management uses its separate secured sign-in.</p>
      </div>
    </div>
  );
}

