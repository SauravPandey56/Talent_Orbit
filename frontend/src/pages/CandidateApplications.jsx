import { useEffect, useState } from "react";
import GlassCard from "../components/GlassCard.jsx";
import { api } from "../utils/api.js";
import toast from "react-hot-toast";
import EmptyState from "../components/ui/EmptyState.jsx";
import { Skeleton } from "../components/ui/index.jsx";

const badge = (status) => {
  const map = {
    applied: "bg-[var(--card-bg)] text-[var(--text-main)] border-[var(--border-subtle)]",
    shortlisted: "bg-[var(--color-emerald)]/10 text-[var(--color-emerald)] border-[var(--color-emerald)]/30",
    rejected: "bg-red-50 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-200 dark:border-red-800",
    withdrawn: "bg-[var(--card-bg)] text-[var(--text-muted)] border-[var(--border-subtle)]",
    interview: "bg-emerald-50 text-emerald-800 border-emerald-200",
    selected: "bg-[var(--color-emerald)]/10 text-[var(--color-emerald)] border-[var(--color-emerald)]/30",
  };
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs ${map[status] || "border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-main)]"}`}>
      {status}
    </span>
  );
};

export default function CandidateApplications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () => {
    let alive = true;
    setLoading(true);
    setLoadError(false);
    api
      .get("/applications/me")
      .then((res) => alive && setItems(res.data.applications || []))
      .catch(() => { if (alive) setLoadError(true); })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  };

  useEffect(() => load(), []);

  const withdraw = async (applicationId) => {
    try {
      const response = await api.patch(`/applications/${applicationId}/withdraw`);
      setItems((current) => current.map((item) => item._id === applicationId ? {
        ...item,
        status: response.data.application.status,
        statusHistory: response.data.application.statusHistory,
      } : item));
    } catch (error) {
      toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || "Unable to withdraw application");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-4">
      <h2 className="text-2xl font-semibold">My applications</h2>
      {loading ? (
        <div className="grid gap-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-32 w-full" />)}</div>
      ) : loadError ? (
        <GlassCard className="p-6 text-center" role="alert">Could not load applications. <button className="btn-secondary ml-3" onClick={load}>Retry</button></GlassCard>
      ) : items.length === 0 ? (
        <EmptyState title="No applications yet" description="Apply to a role and track its progress here." actionLabel="Browse jobs" onAction={() => { window.location.href = "/jobs"; }} />
      ) : (
        <div className="grid gap-3">
          {items.map((a) => (
            <GlassCard key={a._id} className="p-5 hover:border-[var(--color-emerald)]/40">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium">{a.jobId?.title || "Job"}</div>
                  <div className="mt-1 text-xs text-[var(--text-muted)]">
                    {a.jobId?.recruiterId?.company?.name || a.jobId?.recruiterId?.name || "Recruiter"} ·{" "}
                    {a.jobId?.location || "-"}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {badge(a.status)}
                  {["applied", "shortlisted"].includes(a.status) && (
                    <button type="button" onClick={() => withdraw(a._id)} className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
              <ol aria-label="Application status timeline" className="mt-5 flex flex-col gap-4 border-l border-[var(--border-subtle)] pl-4 sm:flex-row sm:gap-0 sm:border-l-0 sm:border-t sm:pl-0">
                {(a.statusHistory || []).map((event, index) => (
                  <li key={`${event.status}-${event.at}-${index}`} className="relative min-w-0 text-sm sm:flex-1 sm:px-3 sm:pt-4">
                    <span className="absolute -left-[1.3rem] top-1 h-2 w-2 rounded-full bg-[var(--color-emerald)] sm:-top-[0.3rem] sm:left-3" />
                    <span className="font-semibold capitalize text-[var(--text-main)]">{String(event.status).replaceAll("_", " ")}</span>
                    <time className="ml-2 text-xs text-[var(--text-muted)]">{event.at ? new Date(event.at).toLocaleDateString() : ""}</time>
                    {event.note && <p className="mt-0.5 text-xs text-slate-500">{event.note}</p>}
                  </li>
                ))}
              </ol>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

