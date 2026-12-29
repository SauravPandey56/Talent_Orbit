import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api, apiErrorMessage } from "../utils/api.js";
import useLoad from "../hooks/useLoad.js";
import useSavedJobs from "../hooks/useSavedJobs.js";
import useTitle from "../hooks/useTitle.js";
import { JOB_TYPES, plural, salaryLabel, WORK_MODES } from "../utils/format.js";
import FilterPanel, { FILTER_KEYS } from "../components/jobs/FilterPanel.jsx";
import JobCard from "../components/jobs/JobCard.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { Button, ErrorState, ListSkeleton, Modal, Pagination } from "../components/ui/index.jsx";

const CHIP_TEXT = {
  location: (value) => value,
  category: (value) => value,
  workMode: (value) => WORK_MODES[value] || value,
  jobType: (value) => JOB_TYPES[value] || value,
  skills: (value) => value,
  experience: (value) => `${value} years`,
  experienceMin: (value) => `At least ${value} years`,
  experienceMax: (value) => `At most ${value} years`,
  minSalary: (value) => salaryLabel({ salaryMin: value }),
  maxSalary: (value) => salaryLabel({ salaryMax: value }),
  postedWithin: (value) => (value === "1" ? "Last 24 hours" : `Last ${value} days`),
};

export default function Jobs() {
  useTitle("Find jobs");
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const save = useSavedJobs();

  const q = params.get("q") || "";
  const sort = params.get("sort") || (q ? "relevance" : "newest");
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [keyword, setKeyword] = useState(q);
  useEffect(() => setKeyword(q), [q]);

  const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) || ""]));
  // No controls for these: company links set `company`, and older links use `experience`.
  const chips = [...FILTER_KEYS, "company", "experience"].map((key) => [key, params.get(key)]).filter(([, value]) => value);

  const query = params.toString();
  const { data, loading, error, reload } = useLoad(
    () => api.get("/jobs", { params: { ...Object.fromEntries([...params].filter(([, value]) => value)), sort, page, limit: 12 } }).then((res) => res.data),
    [query],
  );

  const chipText = (key, value) => (key === "company" ? data?.items[0]?.recruiterId?.company?.name || "One company" : CHIP_TEXT[key](value));

  const update = (changes) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (String(value).trim()) next.set(key, String(value).trim()); else next.delete(key);
    }
    setParams(next);
  };
  const clearFilters = () => { setParams(q ? { q } : {}); setFiltersOpen(false); };
  const goToPage = (next) => { const updated = new URLSearchParams(params); updated.set("page", next); setParams(updated); window.scrollTo(0, 0); };

  const panel = (
    <FilterPanel values={filters} onApply={(next) => { update(next); setFiltersOpen(false); }} onClear={clearFilters} />
  );
  const summary = useMemo(() => (data ? `${plural(data.total, "job")}${q ? ` for “${q}”` : ""}` : ""), [data]);

  return (
    <div className="page py-8 sm:py-10">
      <h1 className="text-title">Find jobs</h1>
      <form role="search" onSubmit={(event) => { event.preventDefault(); update({ q: keyword }); }} className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <Search size={18} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-[15px] text-ink-3" />
          <input aria-label="Title, skill or company" placeholder="Title, skill or company" className="field min-h-12 pl-10 sm:text-base" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
        </div>
        <Button type="submit" size="lg">Search</Button>
      </form>

      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block"><h2 className="sr-only">Filters</h2>{panel}</aside>

        <section aria-label="Results" className="min-w-0">
          <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="tabular text-ink-2">{summary}</p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" className="lg:hidden" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={16} strokeWidth={1.5} aria-hidden="true" />Filters{chips.length > 0 && ` (${chips.length})`}</Button>
              <select aria-label="Sort jobs" value={sort} onChange={(event) => update({ sort: event.target.value })} className="field w-auto">
                {q && <option value="relevance">Best match</option>}
                <option value="newest">Newest</option>
                <option value="salary">Lowest salary</option>
              </select>
            </div>
          </div>

          {chips.length > 0 && (
            <ul aria-label="Active filters" className="mt-3 flex flex-wrap gap-2">
              {chips.map(([key, value]) => (
                <li key={key}><button type="button" onClick={() => update({ [key]: "" })} aria-label={`Remove filter: ${chipText(key, value)}`} className="btn btn-sm max-w-full bg-accent-soft text-ink hover:bg-sunken"><span className="truncate">{chipText(key, value)}</span><X size={14} strokeWidth={1.5} aria-hidden="true" /></button></li>
              ))}
            </ul>
          )}

          <div className={`panel mt-4 overflow-hidden transition-opacity ${loading && data ? "opacity-60" : ""}`} aria-busy={loading}>
            {!data && loading ? <ListSkeleton rows={8} label="Loading jobs" />
              : error ? <ErrorState title="Jobs could not be loaded" description={apiErrorMessage(error)} onRetry={reload} />
                : data?.items.length ? <div className="divide-y divide-line">{data.items.map((job) => <JobCard key={job._id} job={job} save={save} />)}</div>
                  : <EmptyState title="No jobs match this search" description="Remove a filter, or try a broader title such as “engineer”." actionLabel="Clear search and filters" onAction={() => setParams({})} />}
          </div>
          {data && !error && <div className="mt-6"><Pagination page={data.page} totalPages={data.pages} onPageChange={goToPage} /></div>}
        </section>
      </div>

      <Modal open={filtersOpen} title="Filters" onClose={() => setFiltersOpen(false)} side>{panel}</Modal>
    </div>
  );
}
