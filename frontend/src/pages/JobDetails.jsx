import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Bookmark, MapPin, IndianRupee, Briefcase } from "lucide-react";
import GlassCard from "../components/GlassCard.jsx";
import { api } from "../utils/api.js";
import { useAuth } from "../state/AuthContext.jsx";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Modal } from "../components/ui/index.jsx";
import { SuccessButton } from "../components/motion/InteractionPrimitives.jsx";
import { useMotionPreference } from "../components/motion/motionTokens.js";
import { OrbitLoader } from "../components/motion/MotionPrimitives.jsx";

function Skeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <GlassCard className="p-8">
        <OrbitLoader label="Loading job details" />
        <div className="h-8 w-[66%] rounded-lg bg-slate-100" />
        <div className="mt-4 h-4 w-1/2 rounded bg-slate-100" />
        <div className="mt-8 h-40 rounded-xl bg-slate-100" />
      </GlassCard>
    </div>
  );
}

export default function JobDetails() {
  const { id } = useParams();
  const { isAuthed, user, refreshMe } = useAuth();
  const { reduced } = useMotionPreference();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [applyError, setApplyError] = useState("");
  const [resumeUploadBusy, setResumeUploadBusy] = useState(false);
  const [successAction, setSuccessAction] = useState("");
  const [failedAction, setFailedAction] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get(`/jobs/${id}`)
      .then((res) => alive && setJob(res.data.job))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (!isAuthed || user?.role !== "candidate" || !id) return;
    let alive = true;
    api
      .get("/users/me/saved-jobs")
      .then((res) => {
        if (!alive) return;
        const ids = new Set((res.data.jobs || []).map((j) => String(j._id)));
        setSaved(ids.has(String(id)));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isAuthed, user?.role, id]);

  const apply = async () => {
    if (!selectedResumeId) {
      setApplyError("Choose your profile resume or upload a PDF resume before applying.");
      return;
    }
    setBusy(true);
    try {
      await api.post(`/applications/apply/${id}`, { resumeFileId: selectedResumeId, coverLetter });
      setSuccessAction("apply");
      window.setTimeout(() => {
        setApplyOpen(false);
        toast.success("Applied");
        setSuccessAction("");
      }, 500);
    } catch (e) {
      const message = e?.response?.data?.error?.message || e?.response?.data?.message || "Failed to apply";
      setApplyError(message);
      setFailedAction("apply");
      window.setTimeout(() => setFailedAction(""), 800);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const uploadResumeForApplication = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("resume", file);
    setResumeUploadBusy(true);
    setApplyError("");
    try {
      const response = await api.post("/users/me/resume", formData, { headers: { "Content-Type": "multipart/form-data" } });
      await refreshMe?.();
      const newFileId = response.data.user?.resume?.fileId;
      if (newFileId) setSelectedResumeId(String(newFileId));
    } catch (error) {
      setApplyError(error?.response?.data?.error?.message || error?.response?.data?.message || "Resume upload failed");
    } finally {
      setResumeUploadBusy(false);
      event.target.value = "";
    }
  };

  const toggleSave = async () => {
    if (!isAuthed || user?.role !== "candidate") {
      toast.error("Sign in as a candidate to save jobs");
      return;
    }
    setBusy(true);
    try {
      if (saved) {
        await api.delete(`/users/me/saved-jobs/${id}`);
        setSaved(false);
        setSuccessAction("save");
        window.setTimeout(() => toast.success("Removed from saved"), 180);
        window.setTimeout(() => setSuccessAction(""), 700);
      } else {
        await api.post(`/users/me/saved-jobs/${id}`);
        setSaved(true);
        setSuccessAction("save");
        window.setTimeout(() => toast.success("Saved"), 180);
        window.setTimeout(() => setSuccessAction(""), 700);
      }
      refreshMe?.();
    } catch (e) {
      setFailedAction("save");
      window.setTimeout(() => setFailedAction(""), 800);
      toast.error(e?.response?.data?.message || "Could not update");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Skeleton />;
  if (!job) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <GlassCard className="p-6">Job not found.</GlassCard>
      </div>
    );
  }

  const canApply = isAuthed && user?.role === "candidate";
  const company = job.recruiterId?.company?.name || job.recruiterId?.name || "Recruiter";
  const mode = job.workMode === "remote" ? "Remote" : job.workMode === "hybrid" ? "Hybrid" : "On-site";

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
      <motion.article layoutId={`job-${job._id}`} transition={{ layout: { duration: reduced ? 0 : 0.2 } }} className="card-surface p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-h2 text-dark">{job.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-slate-600">
              <span className="font-medium text-slate-800">{company}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4 text-slate-400" />
                {job.location || "Location TBD"}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">{mode}</span>
            </p>
          </div>
          <Link to="/jobs" className="btn-secondary min-h-[2.5rem] shrink-0 px-4 py-2 text-small">
            Back to jobs
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-small text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Salary</span>
            <p className="mt-1 flex items-center gap-1 font-semibold text-dark">
              <IndianRupee className="h-4 w-4 text-slate-500" />
              {job.salaryMax ? `₹${job.salaryMin || 0} – ₹${job.salaryMax}` : "Not disclosed"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-small text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Experience</span>
            <p className="mt-1 flex items-center gap-1 font-semibold text-dark">
              <Briefcase className="h-4 w-4 text-slate-500" />
              {job.experienceLevel || "—"}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Description</h2>
          <div className="mt-2 whitespace-pre-wrap text-body text-slate-700">{job.description}</div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Required skills</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {(job.requiredSkills || []).length ? (
              job.requiredSkills.map((s) => (
                <span key={s} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-800 shadow-sm">
                  {s}
                </span>
              ))
            ) : (
              <span className="text-small text-slate-500">—</span>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          {!isAuthed ? (
            <Link
              to="/login"
              state={{ from: `/jobs/${id}` }}
              className="inline-flex min-h-[2.75rem] items-center justify-center rounded-xl bg-primary px-6 text-small font-semibold text-white transition hover:bg-blue-700"
            >
              Login to apply
            </Link>
          ) : canApply ? (
            <>
              <SuccessButton
                disabled={busy}
                type="button"
                onClick={() => {
                  setApplyError("");
                  setSelectedResumeId(user?.resume?.fileId ? String(user.resume.fileId) : "");
                  setApplyOpen(true);
                }}
                className="min-h-[2.75rem] rounded-xl bg-[var(--color-emerald)] px-6 text-small font-semibold text-white transition hover:bg-[var(--color-emerald-dark)] disabled:opacity-50"
                status={busy && !applyOpen ? "pending" : failedAction === "apply" ? "error" : successAction === "apply" ? "success" : "idle"}
              >
                Apply now
              </SuccessButton>
              <SuccessButton
                type="button"
                disabled={busy}
                onClick={toggleSave}
                status={busy && !applyOpen ? "pending" : failedAction === "save" ? "error" : successAction === "save" ? "success" : "idle"}
                className={[
                  "min-h-[2.75rem] gap-2 rounded-xl border px-5 text-small font-semibold transition",
                  saved
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-slate-200 bg-white text-slate-700 hover:border-primary/30",
                ].join(" ")}
              >
                <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                {saved ? "Saved" : "Save job"}
              </SuccessButton>
            </>
          ) : (
            <p className="text-small text-slate-600">Only candidates can apply to jobs.</p>
          )}
        </div>
      </motion.article>
      <Modal open={applyOpen} title={`Apply to ${job.title}`} onClose={() => setApplyOpen(false)}>
            <p className="mt-2 text-sm text-slate-600">Select the resume to attach to this application.</p>
            {user?.resume?.fileId ? (
              <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm text-slate-800">
                <input type="radio" name="applicationResume" checked={selectedResumeId === String(user.resume.fileId)} onChange={() => setSelectedResumeId(String(user.resume.fileId))} />
                Use profile resume: {user.resume.originalName || "Resume.pdf"}
              </label>
            ) : (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">A resume is required. Upload a PDF to continue.</p>
            )}
            <label className="mt-4 block text-sm font-semibold text-slate-700" htmlFor="application-resume-upload">Upload a different PDF resume</label>
            <input id="application-resume-upload" type="file" accept="application/pdf,.pdf" onChange={uploadResumeForApplication} disabled={resumeUploadBusy} className="mt-2 block w-full text-sm" />
            <label className="mt-4 block text-sm font-semibold text-slate-700" htmlFor="application-cover-letter">Cover letter (optional)</label>
            <textarea id="application-cover-letter" maxLength={3000} value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm" />
            {applyError && <p role="alert" className="mt-3 text-sm font-medium text-rose-700">{applyError}</p>}
            {!selectedResumeId && !applyError && <p className="mt-2 text-sm text-amber-700">Choose or upload a resume before you can submit.</p>}
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setApplyOpen(false)} className="press-feedback rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
              <SuccessButton type="button" disabled={!selectedResumeId || busy || resumeUploadBusy} onClick={apply} status={busy ? "pending" : failedAction === "apply" ? "error" : successAction === "apply" ? "success" : "idle"} className="rounded-xl bg-[var(--color-emerald)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Submit application</SuccessButton>
            </div>
      </Modal>
    </div>
  );
}
