import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../state/AuthContext.jsx";
import { api, apiErrorMessage } from "../utils/api.js";
import { CATEGORIES, JOB_TYPES, WORK_MODES, salaryLabel, splitList } from "../utils/format.js";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import useWarnOnUnsavedChanges from "../hooks/useWarnOnUnsavedChanges.js";
import { SuccessButton } from "../components/motion/InteractionPrimitives.jsx";
import Section from "../components/profile/Section.jsx";
import VerificationNotice from "../components/recruiter/VerificationNotice.jsx";
import { ErrorState, Input, PageHeader, Select, Skeleton, Textarea } from "../components/ui/index.jsx";

const BLANK = { title: "", description: "", requiredSkills: "", salaryMin: "", salaryMax: "", yearsMin: "", yearsMax: "", jobType: "full-time", openings: "1", category: "", location: "", workMode: "onsite", isActive: true };

function toForm(job) {
  const [, min = "", max = ""] = String(job.experienceLevel || "").match(/^(\d+(?:\.\d+)?)\s*(?:[-–]\s*(\d+(?:\.\d+)?))?\+?\s*(?:years?)?$/i) || [];
  return {
    title: job.title || "", description: job.description || "", requiredSkills: (job.requiredSkills || []).join(", "),
    salaryMin: job.salaryMin ? String(job.salaryMin) : "", salaryMax: job.salaryMax ? String(job.salaryMax) : "",
    yearsMin: min, yearsMax: max, jobType: job.jobType || "full-time", openings: String(job.openings ?? 1),
    category: job.category || "", location: job.location || "", workMode: WORK_MODES[job.workMode] ? job.workMode : "onsite", isActive: Boolean(job.isActive),
  };
}

function toPayload({ yearsMin, yearsMax, ...form }) {
  const hasYears = yearsMin !== "" || yearsMax !== "";
  const min = Number(yearsMin) || 0;
  return {
    ...form,
    requiredSkills: splitList(form.requiredSkills),
    salaryMin: Number(form.salaryMin) || 0,
    salaryMax: Number(form.salaryMax) || 0,
    openings: Number(form.openings),
    // The label is what people read; the numbers are what the experience filter searches.
    experienceLevel: hasYears ? (yearsMax !== "" ? `${min}-${Number(yearsMax)}` : `${min}+`) : "",
    experienceMin: min,
    experienceMax: yearsMax !== "" ? Number(yearsMax) : 99,
  };
}

function validate(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = "Enter a job title.";
  if (!form.description.trim()) errors.description = "Describe the role.";
  if (!Number.isInteger(Number(form.openings)) || Number(form.openings) < 1) errors.openings = "Enter 1 or more.";
  if (form.salaryMin !== "" && form.salaryMax !== "" && Number(form.salaryMin) > Number(form.salaryMax)) errors.salaryMax = "The maximum is below the minimum.";
  if (form.yearsMin !== "" && form.yearsMax !== "" && Number(form.yearsMin) > Number(form.yearsMax)) errors.yearsMax = "The maximum is below the minimum.";
  return errors;
}

export default function RecruiterJobForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const heading = isEdit ? "Edit job" : "Post a job";
  useTitle(heading);
  const navigate = useNavigate();
  const { user } = useAuth();
  const verified = user?.verificationStatus === "approved" || user?.role === "admin";
  const { data: job, loading, error, reload } = useLoad(() => (isEdit ? api.get(`/jobs/${id}`).then((res) => res.data.job) : Promise.resolve(null)), [id]);
  const [form, setForm] = useState(BLANK);
  const [initial, setInitial] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  useEffect(() => { if (job) { setForm(toForm(job)); setInitial(toForm(job)); } }, [job]);
  useWarnOnUnsavedChanges(status !== "success" && JSON.stringify(form) !== JSON.stringify(initial));

  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })) });
  const finished = job && ["filled", "closed"].includes(job.status);

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) { event.currentTarget.elements.namedItem(Object.keys(found)[0])?.focus(); return; }
    setStatus("pending");
    try {
      const payload = toPayload(form);
      // A filled or closed job keeps its state when its text is edited.
      if (finished) delete payload.isActive;
      // Older jobs can hold wording these number fields cannot show, so leave it alone unless it was edited.
      if (isEdit && form.yearsMin === initial.yearsMin && form.yearsMax === initial.yearsMax) {
        for (const key of ["experienceLevel", "experienceMin", "experienceMax"]) delete payload[key];
      }
      await (isEdit ? api.put(`/jobs/${id}`, payload) : api.post("/jobs", payload));
      setStatus("success");
      toast.success(isEdit ? "Changes saved" : form.isActive ? "Job published" : "Draft saved");
      window.setTimeout(() => navigate("/recruiter/jobs"), 400);
    } catch (submitError) {
      setStatus("idle");
      toast.error(apiErrorMessage(submitError, "The job could not be saved"));
    }
  };

  const salary = salaryLabel(form);

  return (
    <div className="page max-w-5xl py-6 sm:py-8">
      <Link to="/recruiter/jobs" className="btn btn-ghost btn-sm -ml-3 mb-4"><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />My jobs</Link>
      <PageHeader title={heading} />
      <VerificationNotice user={user} showLink className="mb-8" />
      {isEdit && loading ? <div role="status" aria-label="Loading job" className="grid gap-5"><Skeleton className="h-10" /><Skeleton className="h-48" /><Skeleton className="h-10" /></div>
        : error ? <div className="panel"><ErrorState title="This job could not be loaded" description={apiErrorMessage(error)} onRetry={reload} /></div>
          : (
            <form onSubmit={submit} noValidate>
              <fieldset disabled={!verified}>
                <legend className="sr-only">Job details</legend>
                <Section id="role" title="The role" description="Title and skills carry the most weight in search">
                  <Input label="Job title" maxLength={120} {...bind("title")} />
                  <Textarea label="Description" rows={10} maxLength={6000} hint={`Line breaks are kept. ${form.description.length} of 6000 characters`} {...bind("description")} />
                  <Input label="Skills" hint="Separate with commas. Candidates are matched on these." placeholder="React, SQL" {...bind("requiredSkills")} />
                  <Input label="Field" hint="Pick a suggestion so the job appears under that filter" list="job-categories" {...bind("category")} />
                  <datalist id="job-categories">{CATEGORIES.map((name) => <option key={name} value={name} />)}</datalist>
                </Section>
                <Section id="terms" title="Terms">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="Lowest yearly salary (₹)" type="number" min="0" step="any" inputMode="numeric" {...bind("salaryMin")} />
                    <Input label="Highest yearly salary (₹)" type="number" min="0" step="any" inputMode="numeric" {...bind("salaryMax")} />
                    <p className="field-hint -mt-2 sm:col-span-2">Candidates see: {salary}</p>
                    <Input label="Minimum years of experience" type="number" min="0" step="any" hint={job?.experienceLevel && !initial.yearsMin ? `Listed now as “${job.experienceLevel}”. Kept unless you enter years.` : undefined} {...bind("yearsMin")} />
                    <Input label="Maximum years (optional)" type="number" min="0" step="any" {...bind("yearsMax")} />
                    <Select label="Job type" {...bind("jobType")}>{Object.entries(JOB_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select>
                    <Input label="Number of openings" hint="The job closes itself once this many are selected" type="number" min="1" step="1" {...bind("openings")} />
                  </div>
                </Section>
                <Section id="place" title="Place">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Select label="Work mode" {...bind("workMode")}>{Object.entries(WORK_MODES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select>
                    <Input label="City" {...bind("location")} />
                  </div>
                </Section>
                <Section id="publish" title="Publishing">
                  {finished ? <p className="text-sm text-ink-2">This job is {job.status} and no longer takes applications.</p> : (
                    <label className="flex w-fit gap-3 text-sm"><input type="checkbox" className="check mt-0.5" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} /><span><span className="block font-medium">Take applications</span><span className="block text-ink-2">When off, the job is a draft and stays out of search</span></span></label>
                  )}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <SuccessButton type="submit" disabled={status !== "idle"} status={status} className="btn-primary btn-lg">{isEdit ? "Save changes" : form.isActive ? "Publish job" : "Save draft"}</SuccessButton>
                    <Link to="/recruiter/jobs" className="btn btn-ghost btn-lg">Cancel</Link>
                  </div>
                </Section>
              </fieldset>
            </form>
          )}
    </div>
  );
}
