import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Search } from "lucide-react";
import { api } from "../utils/api.js";
import { useAuth } from "../state/AuthContext.jsx";
import useLoad from "../hooks/useLoad.js";
import useSavedJobs from "../hooks/useSavedJobs.js";
import { plural } from "../utils/format.js";
import Avatar from "../components/ui/Avatar.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { ErrorState, ListSkeleton } from "../components/ui/index.jsx";
import JobCard from "../components/jobs/JobCard.jsx";
import HeroPlate from "../components/home/HeroPlate.jsx";
import MatchSection from "../components/home/MatchSection.jsx";
import ContactSection from "../components/home/ContactSection.jsx";

const VIEWS = [
  { label: "All", test: () => true, query: "" },
  { label: "Remote", test: (job) => job.workMode === "remote", query: "?workMode=remote" },
  { label: "Full-time", test: (job) => job.jobType === "full-time", query: "?jobType=full-time" },
  { label: "Part-time", test: (job) => job.jobType === "part-time", query: "?jobType=part-time" },
  { label: "Internship", test: (job) => job.jobType === "internship", query: "?jobType=internship" },
];

function groupCompanies(jobs) {
  const companies = new Map();
  for (const job of jobs) {
    const { _id: id, company } = job.recruiterId || {};
    if (!id || !company?.name) continue;
    const entry = companies.get(id) || { id, ...company, count: 0 };
    entry.count += 1;
    companies.set(id, entry);
  }
  return [...companies.values()].sort((a, b) => b.count - a.count).slice(0, 8);
}

function groupCategories(jobs) {
  const counts = new Map();
  for (const { category } of jobs) if (category) counts.set(category, (counts.get(category) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 10);
}

function HeroSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const submit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (location.trim()) params.set("location", location.trim());
    navigate(params.size ? `/jobs?${params}` : "/jobs");
  };
  const input = "h-12 w-full border-0 bg-transparent pl-10 pr-3 text-base text-ink placeholder:text-ink-3 focus:outline-none focus:ring-0";
  return (
    <form role="search" onSubmit={submit} className="mt-8 grid gap-1 rounded-xl border border-field bg-surface p-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center">
      <div className="relative"><Search size={18} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-[15px] text-ink-3" /><input aria-label="Job title, skill or company" placeholder="Title, skill or company" className={input} value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="relative border-t border-line sm:border-l sm:border-t-0"><MapPin size={18} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-[15px] text-ink-3" /><input aria-label="City" placeholder="City" className={input} value={location} onChange={(event) => setLocation(event.target.value)} /></div>
      <button type="submit" className="btn btn-primary btn-lg">Search jobs</button>
    </form>
  );
}

function RecruiterBand() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  return (
    <section className="bg-plate py-16 text-plate-ink sm:py-20">
      <div className="page grid items-end gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div>
          <h2 className="max-w-xl text-[2rem] leading-[1.15] tracking-tight sm:text-[2.75rem]">Hiring? Your applicants see the same path you do</h2>
          <p className="mt-4 max-w-lg leading-7 text-plate-2">Move someone from review to interview with a note, and they are told straight away. Fewer follow-up emails, and nobody is left guessing.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={isRecruiter ? "/recruiter/jobs/new" : "/register?intent=recruiter"} className="btn btn-lg bg-plate-accent text-plate-on hover:bg-plate-ink">{isRecruiter ? "Post a job" : "Create a recruiter account"}</Link>
            {!user && <Link to="/login" className="btn btn-lg border-plate-2/40 text-plate-ink hover:border-plate-2">Sign in</Link>}
          </div>
        </div>
        <ol className="border-t border-plate-2/25 text-sm leading-6">
          {["Register with your company name and description", "An admin reviews the company before anything goes live", "Post the role, then shortlist, interview or decline from one list"].map((step, index) => (
            <li key={step} className="flex gap-4 border-b border-plate-2/25 py-4"><span className="tabular text-plate-accent">{index + 1}</span>{step}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Home() {
  const { isAuthed } = useAuth();
  const save = useSavedJobs();
  const [view, setView] = useState(VIEWS[0]);
  // One request feeds the listings, the company directory and the category index.
  const { data, loading, error, reload } = useLoad(() => api.get("/jobs", { params: { limit: 50, page: 1, sort: "newest" } }).then((res) => res.data));
  const jobs = data?.items || [];
  const complete = data?.pages <= 1;
  const companies = useMemo(() => groupCompanies(jobs), [data]);
  const categories = useMemo(() => groupCategories(jobs), [data]);
  const views = VIEWS.filter((item) => jobs.some(item.test));
  const shown = jobs.filter(view.test).slice(0, 6);

  return (
    <>
      <section className="border-b border-line">
        <div className="page grid items-center gap-10 py-10 sm:py-14 lg:min-h-[min(44rem,calc(100dvh-4rem))] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <h1 className="text-display">See where every application stands</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-ink-2">Search roles from verified recruiters, apply with one resume, and follow each application from sent to decided.</p>
            <HeroSearch />
            {!isAuthed && <p className="mt-4 text-sm text-ink-2">Hiring instead? <Link to="/register?intent=recruiter" className="link">Create a recruiter account</Link></p>}
          </div>
          <HeroPlate />
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="page">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <h2 className="text-title sm:text-[2rem] sm:leading-10">Latest openings</h2>
            {views.length > 1 && (
              <div role="group" aria-label="Filter latest openings" className="flex flex-wrap gap-1">
                {views.map((item) => <button key={item.label} type="button" aria-pressed={item.label === view.label} onClick={() => setView(item)} className={`btn btn-sm ${item.label === view.label ? "bg-ink text-bg" : "btn-ghost"}`}>{item.label}</button>)}
              </div>
            )}
          </div>
          <div className="panel mt-6 overflow-hidden">
            {loading && !data ? <ListSkeleton rows={6} label="Loading jobs" />
              : error ? <ErrorState title="Openings could not be loaded" onRetry={reload} />
                : shown.length ? <div className="divide-y divide-line">{shown.map((job) => <JobCard key={job._id} job={job} save={save} headingLevel="h3" />)}</div>
                  : <EmptyState title="No openings right now" description="New roles appear here as soon as a recruiter publishes them." />}
          </div>
          {shown.length > 0 && <Link to={`/jobs${view.query}`} className="btn btn-secondary btn-lg mt-6">{view.query ? `See all ${view.label.toLowerCase()} jobs` : `See all ${data.total} openings`}</Link>}
        </div>
      </section>

      {companies.length > 0 && (
        <section id="companies" className="border-t border-line py-16 sm:py-20">
          <div className="page grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <div>
              <h2 className="text-title">Companies hiring now</h2>
              <ul className="mt-5 border-t border-line">
                {companies.map((company) => (
                  <li key={company.id} className="relative flex items-center gap-4 border-b border-line py-4">
                    <Avatar name={company.name} fileId={company.logoFileId} square size="h-12 w-12" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium"><Link to={`/jobs?q=${encodeURIComponent(company.name)}`} className="after:absolute after:inset-0 hover:text-accent">{company.name}</Link></h3>
                      {company.description && <p className="line-clamp-2 text-sm text-ink-2">{company.description}</p>}
                    </div>
                    <span className="tabular shrink-0 text-sm text-ink-2">{complete ? plural(company.count, "open role") : "View roles"}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-title">Browse by field</h2>
              <ul className="mt-5 border-t border-line">
                {categories.map(([name, count]) => (
                  <li key={name}><Link to={`/jobs?category=${encodeURIComponent(name)}`} className="flex min-h-11 items-center justify-between gap-4 border-b border-line text-ink transition-colors hover:text-accent">{name}{complete && <span className="tabular text-sm text-ink-3">{count}</span>}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <MatchSection />
      <RecruiterBand />
      <ContactSection />
    </>
  );
}
