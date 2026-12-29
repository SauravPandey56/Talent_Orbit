import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../state/AuthContext.jsx";
import { ThemeToggle } from "../theme/ThemeProvider.jsx";
import { api, apiErrorMessage, apiFieldErrors } from "../utils/api.js";
import { CATEGORIES, formatDate } from "../utils/format.js";
import useTitle from "../hooks/useTitle.js";
import useWarnOnUnsavedChanges from "../hooks/useWarnOnUnsavedChanges.js";
import HistoryEditor from "../components/profile/HistoryEditor.jsx";
import ResumeManager from "../components/profile/ResumeManager.jsx";
import Section from "../components/profile/Section.jsx";
import { toForm, toFormErrors, toPayload } from "../components/profile/profileForm.js";
import VerificationNotice from "../components/recruiter/VerificationNotice.jsx";
import AvatarUpload from "../components/ui/AvatarUpload.jsx";
import { Button, Input, PageHeader, Textarea } from "../components/ui/index.jsx";

export default function Profile() {
  useTitle("Profile");
  const { user, updateUser, refreshMe, logout } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const stored = useMemo(() => toForm(user), [user]);
  const [form, setForm] = useState(stored);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(stored);
  useWarnOnUnsavedChanges(dirty);

  // Pick up the server copy when it arrives, but never over unsaved typing.
  const [base, setBase] = useState(stored);
  useEffect(() => {
    if (JSON.stringify(form) === JSON.stringify(base)) setForm(stored);
    setBase(stored);
  }, [stored]);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (event) => set(name, event.target.value) });

  const uploadImage = (type) => async (file, onProgress) => {
    const body = new FormData();
    body.append("image", file);
    try {
      await api.post(`/users/me/avatar${type ? `?type=${type}` : ""}`, body, { onUploadProgress: ({ loaded, total }) => onProgress(total ? Math.round((loaded / total) * 100) : 0) });
      await refreshMe();
      toast.success(type ? "Company logo updated" : "Profile photo updated");
    } catch (error) {
      throw new Error(apiErrorMessage(error, "The image could not be uploaded"));
    }
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) { setErrors({ name: "Enter your name." }); document.getElementById("name")?.focus(); return; }
    setBusy(true);
    setErrors({});
    try {
      const { data } = await api.put("/users/me", toPayload(form, user.role));
      const next = { ...user, ...data.user };
      setForm(toForm(next));
      updateUser(next);
      toast.success("Profile saved");
    } catch (error) {
      const fields = toFormErrors(apiFieldErrors(error));
      setErrors(fields);
      toast.error(apiErrorMessage(error, "Your profile could not be saved"));
      const first = Object.keys(fields)[0];
      if (first) document.getElementById(first.replaceAll(".", "-"))?.focus();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page max-w-5xl py-8 sm:py-10">
      <PageHeader title="Profile" description={isRecruiter ? "Your company name, logo, website and description appear on every job you post." : "When you apply, recruiters see your name, photo, email, skills, qualification, preferred field and resume."} />
      {isRecruiter && <VerificationNotice user={user} className="mb-8" />}

      {!isRecruiter && <Section id="resume" title="Resume" description="Attached to every application you send"><ResumeManager /></Section>}

      <form onSubmit={save} noValidate className={isRecruiter ? "" : "border-t border-line pt-8"}>
        <Section id="basics" title="Basics">
          <AvatarUpload name={user?.name} fileId={user?.avatarFileId} onUpload={uploadImage()} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Full name" autoComplete="name" maxLength={80} {...bind("name")} />
            <Input label="Phone" type="tel" autoComplete="tel" maxLength={40} {...bind("phone")} />
            <Input label="City" autoComplete="address-level2" maxLength={160} {...bind("location")} />
            {isRecruiter ? <Input label="Your job title" autoComplete="organization-title" maxLength={120} {...bind("designation")} /> : <Input label="Headline" placeholder="Backend engineer" maxLength={160} {...bind("headline")} />}
          </div>
          <Textarea label="About you" rows={4} maxLength={2000} {...bind("summary")} />
        </Section>

        {isRecruiter ? (
          <Section id="company" title="Company" description="A complete profile helps the company review">
            <AvatarUpload label="Company logo" square name={user?.company?.name} fileId={user?.company?.logoFileId} onUpload={uploadImage("company_logo")} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Company name" autoComplete="organization" maxLength={160} {...bind("companyName")} />
              <Input label="Website" type="url" placeholder="https://" {...bind("companyWebsite")} />
              <Input label="Industry" maxLength={120} {...bind("companyIndustry")} />
              <Input label="Number of employees" maxLength={80} {...bind("companySize")} />
            </div>
            <Textarea label="What the company does" rows={4} maxLength={2000} {...bind("companyDescription")} />
            <Textarea label="How you work" rows={3} maxLength={2000} {...bind("companyCulture")} />
          </Section>
        ) : (
          <>
            <Section id="professional" title="What you are looking for" description="Skills are worth 60 of the 100 match points, and salary 10">
              <Textarea label="Skills" hint="Separate with commas" rows={2} {...bind("skills")} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Highest qualification" maxLength={200} {...bind("qualification")} />
                <Input label="Preferred field" list="profile-categories" maxLength={120} {...bind("preferredCategory")} />
                <datalist id="profile-categories">{CATEGORIES.map((name) => <option key={name} value={name} />)}</datalist>
                <Input label="Expected yearly salary (₹)" type="number" min="0" step="any" inputMode="numeric" {...bind("expectedSalary")} />
              </div>
            </Section>
            <Section id="experience" title="Work history" description="Dates are used to count your years of experience"><HistoryEditor kind="experience" items={form.experience} errors={errors} onChange={(items) => set("experience", items)} /></Section>
            <Section id="education" title="Education"><HistoryEditor kind="education" items={form.education} errors={errors} onChange={(items) => set("education", items)} /></Section>
          </>
        )}

        <Section id="links" title="Links">
          <Input label="LinkedIn" type="url" placeholder="https://" {...bind("linkedin")} />
          <Input label="GitHub" type="url" placeholder="https://" {...bind("github")} />
          <Input label="Portfolio" type="url" placeholder="https://" {...bind("portfolio")} />
        </Section>

        {dirty && (
          <div className="sticky bottom-4 z-30 mr-16 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface p-3 pl-5 shadow-pop lg:mr-0">
            <p className="text-sm text-ink-2">Unsaved changes</p>
            <div className="flex gap-2"><Button variant="ghost" onClick={() => { setForm(stored); setErrors({}); }}>Discard</Button><Button type="submit" busy={busy}>Save profile</Button></div>
          </div>
        )}
      </form>

      <div className="border-t border-line pt-8">
        <Section id="account" title="Account settings">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-ink-3">Email</dt><dd className="mt-0.5 [overflow-wrap:anywhere]">{user?.email}</dd></div>
            <div><dt className="text-ink-3">Member since</dt><dd className="mt-0.5">{formatDate(user?.createdAt) || "Not recorded"}</dd></div>
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><p className="text-sm">Light or dark appearance</p><ThemeToggle className="btn btn-secondary btn-icon" /></div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><p className="text-sm">Sign out on this device</p><Button variant="secondary" onClick={logout}>Sign out</Button></div>
        </Section>
      </div>
    </div>
  );
}
