import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";
import JobCard from "../components/jobs/JobCard.jsx";
import FilterPanel from "../components/jobs/FilterPanel.jsx";
import JobListSkeleton from "../components/jobs/JobListSkeleton.jsx";
import { api } from "../utils/api.js";
import { useAuth } from "../state/AuthContext.jsx";
import toast from "react-hot-toast";

export default function Jobs() {
  const { isAuthed, user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [savedSet, setSavedSet] = useState(() => new Set());
  const [saveFeedback, setSaveFeedback] = useState({});

  const q = sp.get("q") || "";
  const skills = sp.get("skills") || "";
  const category = sp.get("category") || "";
  const location = sp.get("location") || "";
  const experience = sp.get("experience") || "";
  const experienceMin = sp.get("experienceMin") || "";
  const experienceMax = sp.get("experienceMax") || "";
  const jobType = sp.get("jobType") || "";
  const postedWithin = sp.get("postedWithin") || "";
  const sort = sp.get("sort") || (q ? "relevance" : "newest");
  const minSalary = sp.get("minSalary") || "";
  const maxSalary = sp.get("maxSalary") || "";
  const workMode = sp.get("workMode") || "";
  const page = Number(sp.get("page") || "1");

  const query = useMemo(
    () => ({
      q,
      skills,
      category,
      location,
      experience,
      experienceMin: experienceMin || undefined,
      experienceMax: experienceMax || undefined,
      jobType: jobType || undefined,
      postedWithin: postedWithin || undefined,
      sort,
      minSalary: minSalary || undefined,
      maxSalary: maxSalary || undefined,
      workMode: workMode || undefined,
      page,
    }),
    [q, skills, category, location, experience, experienceMin, experienceMax, jobType, postedWithin, sort, minSalary, maxSalary, workMode, page]
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadError(false);
    api
      .get("/jobs", { params: { ...query, limit: 12 } })
      .then((res) => {
        if (!alive) return;
        setData(res.data);
      })
      .catch(() => { if (alive) setLoadError(true); })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [query, retryCount]);

  const loadSaved = useCallback(async () => {
    if (!isAuthed || user?.role !== "candidate") return;
    try {
      const res = await api.get("/users/me/saved-jobs");
      const ids = new Set((res.data.jobs || []).map((j) => String(j._id)));
      setSavedSet(ids);
    } catch {
      /* ignore */
    }
  }, [isAuthed, user?.role]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const updateParam = (k, v) => {
    const next = new URLSearchParams(sp);
    if (!v) next.delete(k);
    else next.set(k, v);
    next.set("page", "1");
    setSp(next);
  };

  const filterChips = [
    ["q", "Keyword", q], ["location", "Location", location], ["skills", "Skills", skills],
    ["jobType", "Type", jobType], ["experienceMin", "Min years", experienceMin],
    ["experienceMax", "Max years", experienceMax], ["minSalary", "Min salary", minSalary],
    ["maxSalary", "Max salary", maxSalary], ["postedWithin", "Posted days", postedWithin], ["experience", "Experience", experience],
    ["category", "Category", category], ["workMode", "Mode", workMode],
  ].filter(([, , value]) => value);

  const toggleSave = useCallback(async (jobId, currentlySaved) => {
    if (!isAuthed || user?.role !== "candidate") {
      toast.error("Sign in as a candidate to save jobs");
      return;
    }
    const key = String(jobId);
    setSaveFeedback((current) => ({ ...current, [key]: "pending" }));
    try {
      if (currentlySaved) {
        await api.delete(`/users/me/saved-jobs/${jobId}`);
        setSavedSet((prev) => {
          const n = new Set(prev);
          n.delete(String(jobId));
          return n;
        });
        setSaveFeedback((current) => ({ ...current, [key]: "success" }));
        window.setTimeout(() => toast.success("Removed from saved"), 180);
      } else {
        await api.post(`/users/me/saved-jobs/${jobId}`);
        setSavedSet((prev) => new Set(prev).add(String(jobId)));
        setSaveFeedback((current) => ({ ...current, [key]: "success" }));
        window.setTimeout(() => toast.success("Saved"), 180);
      }
    } catch (e) {
      setSaveFeedback((current) => ({ ...current, [key]: "error" }));
      toast.error(e?.response?.data?.message || "Could not update");
    } finally {
      window.setTimeout(() => setSaveFeedback((current) => {
        if (!(key in current)) return current;
        const next = { ...current };
        delete next[key];
        return next;
      }), 750);
    }
  }, [isAuthed, user?.role]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
      <div className="mb-8">
        <h1 className="text-h2 text-dark">Browse jobs</h1>
        <p className="mt-2 max-w-2xl text-body text-slate-600">
          Filter by location, experience, salary, and work mode — curated roles from verified recruiters.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <FilterPanel
            q={q}
            location={location}
            skills={skills}
            category={category}
            experience={experience}
            experienceMin={experienceMin}
            experienceMax={experienceMax}
            jobType={jobType}
            postedWithin={postedWithin}
            minSalary={minSalary}
            maxSalary={maxSalary}
            workMode={workMode}
            onChange={updateParam}
          />
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {filterChips.map(([key, label, value]) => (
                <button key={key} type="button" onClick={() => updateParam(key, "")} className="filter-chip-enter rounded-full border border-[var(--border-subtle)] bg-[var(--card-bg)] px-3 py-1 text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--color-emerald)]" aria-label={`Remove ${label} filter`}>
                  {label}: {value} <span aria-hidden="true">×</span>
                </button>
              ))}
              {filterChips.length > 0 && <button type="button" onClick={() => setSp(new URLSearchParams())} className="text-xs font-semibold text-slate-500 underline">Clear filters</button>}
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              Sort
              <select value={sort} onChange={(e) => updateParam("sort", e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm">
                <option value="relevance">Relevance</option><option value="newest">Newest</option><option value="salary">Salary</option>
              </select>
            </label>
          </div>
          {loading ? (
            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              <JobListSkeleton count={6} />
            </div>
          ) : loadError ? (
            <GlassCard className="p-8 text-center" role="alert"><p className="font-semibold">Could not load jobs</p><p className="mt-1 text-sm text-slate-600">Check your connection and try again.</p><button type="button" onClick={() => setRetryCount((count) => count + 1)} className="btn-secondary mt-4">Retry</button></GlassCard>
          ) : data.items.length === 0 ? (
            <GlassCard className="p-10 text-center">
              <p className="text-body font-semibold text-dark">No jobs match your filters</p>
              <p className="mt-2 text-small text-slate-600">Try clearing filters or broadening keywords.</p>
              <button type="button" onClick={() => setSp(new URLSearchParams())} className="btn-secondary mx-auto mt-6 max-w-xs">
                Clear all filters
              </button>
            </GlassCard>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {data.items.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  showSave={isAuthed && user?.role === "candidate"}
                  saved={savedSet.has(String(job._id))}
                  saveStatus={saveFeedback[String(job._id)] || "idle"}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-8 text-body text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Page <span className="font-semibold text-dark">{data.page}</span> of{" "}
              <span className="font-semibold text-dark">{data.pages}</span>
              <span className="mx-2 text-slate-400">·</span>
              <span className="font-semibold text-dark">{data.total}</span> jobs
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() =>
                  setSp((prev) => {
                    const next = new URLSearchParams(prev);
                    next.set("page", String(Math.max(1, data.page - 1)));
                    return next;
                  })
                }
                className="btn-secondary min-h-[2.75rem] px-4 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={data.page >= data.pages}
                onClick={() =>
                  setSp((prev) => {
                    const next = new URLSearchParams(prev);
                    next.set("page", String(Math.min(data.pages, data.page + 1)));
                    return next;
                  })
                }
                className="btn-secondary min-h-[2.75rem] px-4 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
