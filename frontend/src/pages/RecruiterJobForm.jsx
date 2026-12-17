import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";
import { api } from "../utils/api.js";
import toast from "react-hot-toast";
import { SuccessButton } from "../components/motion/InteractionPrimitives.jsx";

export default function RecruiterJobForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const nav = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [jobType, setJobType] = useState("full-time");
  const [openings, setOpenings] = useState(1);
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState("onsite");
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [submitState, setSubmitState] = useState("idle");

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`).then((res) => {
      const j = res.data.job;
      setTitle(j.title || "");
      setDescription(j.description || "");
      setRequiredSkills((j.requiredSkills || []).join(", "));
      setSalaryMin(j.salaryMin ?? "");
      setSalaryMax(j.salaryMax ?? "");
      setExperienceLevel(j.experienceLevel || "");
      setJobType(j.jobType || "full-time");
      setOpenings(j.openings ?? 1);
      setCategory(j.category || "");
      setLocation(j.location || "");
      setWorkMode(["onsite", "remote", "hybrid"].includes(j.workMode) ? j.workMode : "onsite");
      setIsActive(!!j.isActive);
    });
  }, [id, isEdit]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title,
        description,
        requiredSkills,
        salaryMin,
        salaryMax,
        experienceLevel,
        jobType,
        openings: Number(openings),
        category,
        location,
        workMode,
        isActive,
      };
      if (isEdit) await api.put(`/jobs/${id}`, payload);
      else await api.post("/jobs", payload);
      setSubmitState("success");
      window.setTimeout(() => toast.success(isEdit ? "Updated" : "Created"), 180);
      window.setTimeout(() => nav("/recruiter/jobs"), 500);
    } catch (error) {
      setSubmitState("error");
      toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || "Could not save this job");
      window.setTimeout(() => setSubmitState("idle"), 800);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-4">
      <h2 className="text-2xl font-semibold">{isEdit ? "Edit job" : "New job"}</h2>
      <GlassCard className="p-6">
        <form className="space-y-3" onSubmit={submit}>
          <div>
            <label className="text-sm text-slate-200">Title</label>
            <input className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm text-slate-200">Description</label>
            <textarea className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm text-slate-200">Required skills (comma separated)</label>
            <input className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm text-slate-200">Salary min</label>
              <input className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
            </div>
            <div>
              <label className="text-sm text-slate-200">Salary max</label>
              <input className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm text-slate-200">Job type</label>
              <select className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-100" value={jobType} onChange={(e) => setJobType(e.target.value)}>
                <option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-slate-200">Openings</label>
              <input type="number" min="1" step="1" required className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={openings} onChange={(e) => setOpenings(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm text-slate-200">Experience</label>
              <input className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} placeholder="0-1 / 2-4 / 5+" />
            </div>
            <div>
              <label className="text-sm text-slate-200">Category</label>
              <input className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm text-slate-200">Location</label>
              <input className="mt-1 w-full rounded-xl bg-slate-900/60 border-white/10" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div>
              <label className="text-sm text-slate-200">Work mode</label>
              <select
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-100"
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
              >
                <option value="onsite">Onsite</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <input id="active" type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded border-white/10 bg-slate-900/60" />
              <label htmlFor="active" className="text-sm text-slate-200">
                Active
              </label>
            </div>
          </div>
          <SuccessButton type="submit" disabled={busy} status={busy ? "pending" : submitState} className="rounded-xl bg-[var(--color-emerald)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-emerald-dark)] disabled:opacity-50">{isEdit ? "Save changes" : "Post job"}</SuccessButton>
        </form>
      </GlassCard>
    </div>
  );
}

