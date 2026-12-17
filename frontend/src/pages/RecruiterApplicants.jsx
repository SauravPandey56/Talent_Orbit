import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";
import { api } from "../utils/api.js";
import toast from "react-hot-toast";
import { openResume } from "../services/fileService.js";
import EmptyState from "../components/ui/EmptyState.jsx";
import { Skeleton } from "../components/ui/index.jsx";
import Avatar from "../components/ui/Avatar.jsx";

const STATUS_OPTIONS = [
  { value: "applied", label: "Applied" },
  { value: "under_review", label: "Under review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "rejected", label: "Rejected" },
  { value: "selected", label: "Selected" },
];

const badge = (status) => {
  const map = {
    applied: "bg-sky-500/15 text-sky-200 border-sky-500/30",
    under_review: "bg-slate-500/15 text-slate-200 border-slate-500/30",
    shortlisted: "bg-emerald-500/15 text-emerald-200 border-emerald-500/30",
    interview: "bg-emerald-50 text-emerald-800 border-emerald-200",
    rejected: "bg-rose-500/15 text-rose-200 border-rose-500/30",
    selected: "bg-emerald-600/20 text-emerald-100 border-emerald-500/40",
    withdrawn: "bg-slate-500/15 text-slate-200 border-slate-500/30",
  };
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs ${map[status] || "border-white/10 bg-white/5"}`}>
      {(status || "").replaceAll("_", " ")}
    </span>
  );
};

export default function RecruiterApplicants() {
  const { jobId } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [loadError, setLoadError] = useState(false);

  const load = () => {
    setLoading(true);
    setLoadError(false);
    api
      .get(`/applications/job/${jobId}`)
      .then((res) => setItems(res.data.applications || []))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!jobId) return;
    load();
  }, [jobId]);

  const setStatus = async (id, status) => {
    setBusyId(id);
    try {
      await api.put(`/applications/${id}/status`, { status });
      toast.success("Status updated");
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not update status");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Applicants</h2>
        <Link
          to="/recruiter/jobs"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
        >
          Back
        </Link>
      </div>
      {loading ? (
        <div className="grid gap-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-32 w-full" />)}</div>
      ) : loadError ? (
        <GlassCard className="p-6 text-center" role="alert">Could not load applicants. <button className="btn-secondary ml-3" onClick={load}>Retry</button></GlassCard>
      ) : items.length === 0 ? (
        <EmptyState title="No applicants yet" description="Applicants will appear here when candidates apply to this job." actionLabel="Back to jobs" onAction={() => { window.location.href = "/recruiter/jobs"; }} />
      ) : (
        <div className="grid gap-3">
          {items.map((a) => {
            const resumeFileId = a.resumeFileId || a.candidateId?.resume?.fileId;
            return (
              <GlassCard key={a._id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3"><Avatar name={a.candidateId?.name} fileId={a.candidateId?.avatarFileId} /><div><div className="font-medium">{a.candidateId?.name || "Candidate"}</div><div className="text-xs text-slate-600">{a.candidateId?.email}</div></div></div>
                    <div className="mt-2 text-xs text-slate-300">
                      Skills: {(a.candidateId?.skills || []).join(", ") || "-"}
                    </div>
                    <div className="mt-1 text-xs text-slate-300">
                      Qualification: {a.candidateId?.qualification || "-"}
                    </div>
                    <div className="mt-2">
                      {resumeFileId ? (
                        <button
                          className="text-sm text-sky-400 hover:text-sky-300"
                          onClick={() => openResume(resumeFileId).catch((e) => toast.error(e?.response?.data?.message || e.message))}
                        >
                          Download resume
                        </button>
                      ) : (
                        <span className="text-sm text-slate-300">No resume</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {badge(a.status)}
                    <label className="sr-only" htmlFor={`status-${a._id}`}>
                      Update status for {a.candidateId?.name || "candidate"}
                    </label>
                    <select
                      id={`status-${a._id}`}
                      disabled={busyId === a._id || ["withdrawn", "job_closed"].includes(a.status)}
                      value={a.status || "applied"}
                      onChange={(e) => setStatus(a._id, e.target.value)}
                      className="rounded-xl border border-white/15 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 outline-none ring-primary/30 focus:ring-2 disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
