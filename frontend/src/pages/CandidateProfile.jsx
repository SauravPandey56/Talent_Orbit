import { useEffect, useState } from "react";
import GlassCard from "../components/GlassCard.jsx";
import { api } from "../utils/api.js";
import { Input } from "../components/ui/index.jsx";
import { useAuth } from "../state/AuthContext.jsx";
import { openResume } from "../services/fileService.js";
import toast from "react-hot-toast";
import useWarnOnUnsavedChanges from "../hooks/useWarnOnUnsavedChanges.js";

export default function CandidateProfile() {
  const { user, refreshMe } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [skills, setSkills] = useState((user?.skills || []).join(", "));
  const [qualification, setQualification] = useState(user?.qualification || "");
  const [preferredCategory, setPreferredCategory] = useState(user?.preferredCategory || "");
  const [resumeFile, setResumeFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [resumeError, setResumeError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  useWarnOnUnsavedChanges(name !== (user?.name || "") || skills !== (user?.skills || []).join(", ") || qualification !== (user?.qualification || "") || preferredCategory !== (user?.preferredCategory || ""));

  useEffect(() => {
    setName(user?.name || "");
    setSkills((user?.skills || []).join(", "));
    setQualification(user?.qualification || "");
    setPreferredCategory(user?.preferredCategory || "");
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      setFieldErrors({});
      await api.put("/users/me", {
        name,
        skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
        qualification,
        preferredCategory,
      });
      await refreshMe();
      toast.success("Profile updated");
    } catch (error) {
      const details = error?.response?.data?.error?.details;
      if (Array.isArray(details)) setFieldErrors(Object.fromEntries(details.map(({ path, message }) => [path, message])));
      toast.error(error?.response?.data?.message || "Could not update profile");
    } finally {
      setBusy(false);
    }
  };

  const uploadResume = async () => {
    if (!resumeFile) return toast.error("Choose a PDF first");
    const fd = new FormData();
    fd.append("resume", resumeFile);
    setBusy(true);
    try {
      await api.post("/users/me/resume", fd, { headers: { "Content-Type": "multipart/form-data" }, onUploadProgress: (event) => setUploadProgress(event.total ? Math.round(event.loaded * 100 / event.total) : 0) });
      await refreshMe();
      toast.success("Resume uploaded");
      setResumeFile(null);
    } catch (e) {
      const message = e?.response?.data?.message || "Upload failed"; setResumeError(message); toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const deleteResume = async () => {
    setBusy(true);
    try { await api.delete("/users/me/resume"); await refreshMe(); toast.success("Resume deleted"); }
    catch (error) { toast.error(error?.response?.data?.message || "Could not delete resume"); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-4">
      <h2 className="text-2xl font-semibold">My profile</h2>
      <GlassCard className="p-6">
        <form onSubmit={save} className="space-y-3">
          <Input id="candidate-name" label="Name" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} />
          <Input id="candidate-skills" label="Skills (comma separated)" value={skills} onChange={(e) => setSkills(e.target.value)} error={fieldErrors.skills} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input id="candidate-qualification" label="Qualification" value={qualification} onChange={(e) => setQualification(e.target.value)} />
            <Input id="candidate-category" label="Preferred category" value={preferredCategory} onChange={(e) => setPreferredCategory(e.target.value)} />
          </div>
          <button disabled={busy} className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-50">
            Save profile
          </button>
        </form>
      </GlassCard>

      <GlassCard className="p-6" id="resume-upload">
        <h3 className="font-medium">Resume</h3>
        <p className="mt-1 text-sm text-slate-600">PDF only, up to 2 MB.</p>
        <p className="mt-1 text-sm text-slate-200">
          Current:{" "}
          {user?.resume?.fileId ? (
            <span><button type="button" className="text-primary hover:underline" onClick={() => openResume(user.resume.fileId).catch((e) => toast.error(e?.response?.data?.message || e.message))}>Open {user.resume.originalName || "Resume.pdf"}</button>{user.resume.fileSize ? ` · ${(user.resume.fileSize / 1024).toFixed(0)} KB` : ""}<button type="button" disabled={busy} onClick={deleteResume} className="ml-3 text-red-700 underline disabled:opacity-50">Delete</button></span>
          ) : (
            "Not uploaded"
          )}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="resume-file">Choose a PDF resume</label><input id="resume-file"
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => { const file = e.target.files?.[0] || null; setResumeError(""); if (file && !/\.pdf$/i.test(file.name)) { setResumeError("Choose a PDF file."); setResumeFile(null); return; } if (file && file.size > 2 * 1024 * 1024) { setResumeError("Resume must be 2 MB or smaller."); setResumeFile(null); return; } setResumeFile(file); }}
            className="block w-full text-sm text-slate-200 file:mr-4 file:rounded-xl file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-slate-100 hover:file:bg-white/15"
          />
          <button
            type="button" disabled={busy || !resumeFile}
            onClick={uploadResume}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            {busy ? "Uploading…" : "Upload / Replace"}
          </button>
        </div>
        {resumeFile && <p className="mt-2 text-sm text-slate-600">{resumeFile.name} · {(resumeFile.size / 1024).toFixed(0)} KB</p>}
        {busy && <progress aria-label="Resume upload progress" max="100" value={uploadProgress} className="mt-3 w-full" />}
        {resumeError && <p role="alert" className="mt-2 text-sm text-red-700">{resumeError}</p>}
      </GlassCard>
    </div>
  );
}

