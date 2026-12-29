import { useCallback, useEffect, useRef, useState } from "react";
import { api, apiErrorMessage } from "../utils/api.js";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { plural } from "../utils/format.js";
import CompanyRow from "../components/jobs/CompanyRow.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { Button, ErrorState, ListSkeleton } from "../components/ui/index.jsx";

const fetchPage = (page) => api.get("/jobs/companies", { params: { page, limit: 12 } }).then((res) => res.data);

export default function Companies() {
  useTitle("Companies");
  const { data, loading, error, reload, setData } = useLoad(() => fetchPage(1));
  const [more, setMore] = useState("idle"); // idle, loading or error
  const moreRef = useRef(null);
  const hasMore = Boolean(data && data.page < data.pages);

  const loadMore = useCallback(async () => {
    setMore("loading");
    try {
      const next = await fetchPage(data.page + 1);
      // The order can shift between requests, so skip any company already shown.
      setData((current) => ({ ...next, items: [...current.items, ...next.items.filter((item) => !current.items.some(({ _id }) => _id === item._id))] }));
      setMore("idle");
    } catch {
      setMore("error");
    }
  }, [data, setData]);

  // Fetch the next page shortly before the end of the list. After an error, wait for the button.
  useEffect(() => {
    if (!hasMore || more !== "idle" || !window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) loadMore(); }, { rootMargin: "200px" });
    observer.observe(moreRef.current);
    return () => observer.disconnect();
  }, [hasMore, more, loadMore]);

  return (
    <div className="page py-8 sm:py-10">
      <h1 className="text-title">Companies</h1>
      <p aria-live="polite" className="tabular mt-1 min-h-6 text-ink-2">{data?.total ? `${plural(data.total, "company", "companies")} on TalentOrbit` : ""}</p>
      <div className="mt-6 max-w-3xl" aria-busy={loading || more === "loading"}>
        {!data && loading ? <div className="border-t border-line"><ListSkeleton flush rows={8} label="Loading companies" /></div>
          : error ? <div className="panel"><ErrorState title="Companies could not be loaded" description={apiErrorMessage(error)} onRetry={reload} /></div>
            : !data.items.length ? <div className="panel"><EmptyState title="No companies listed yet" description="A company appears here once its recruiter account is approved." actionLabel="Find jobs" to="/jobs" /></div>
              : <ul className="border-t border-line">{data.items.map((company) => <CompanyRow key={company._id} company={company} />)}</ul>}
        {more === "loading" && <ListSkeleton flush rows={3} label="Loading more companies" />}
        {more === "error" && <p role="alert" className="mt-6 text-ink-2">More companies could not be loaded.</p>}
        {hasMore && more !== "loading" && <div ref={moreRef} className="mt-6"><Button variant="secondary" onClick={loadMore}>{more === "error" ? "Try again" : "Show more companies"}</Button></div>}
      </div>
    </div>
  );
}
