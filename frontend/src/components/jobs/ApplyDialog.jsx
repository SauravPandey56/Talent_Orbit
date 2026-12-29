import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { useAuth } from "../../state/AuthContext.jsx";
import { api, apiErrorMessage } from "../../utils/api.js";
import { validateResume } from "../../utils/validation.js";
import { SuccessButton } from "../motion/InteractionPrimitives.jsx";
import { NOTIFICATIONS_CHANGED } from "../NotificationBell.jsx";
import { Button, Modal, Textarea } from "../ui/index.jsx";

export default function ApplyDialog({ job, open, onClose, onApplied }) {
  const { user, refreshMe } = useAuth();
  const [coverLetter, setCoverLetter] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle");
  const [uploading, setUploading] = useState(false);
  const resume = user?.resume?.fileId ? user.resume : null;

  useEffect(() => { if (open) { setError(""); setStatus("idle"); } }, [open]);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateResume(file);
    setError(problem);
    if (problem) return;
    const body = new FormData();
    body.append("resume", file);
    setUploading(true);
    try {
      await api.post("/users/me/resume", body);
      await refreshMe();
    } catch (uploadError) {
      setError(apiErrorMessage(uploadError, "The resume could not be uploaded"));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!resume) { setError("Add a PDF resume to apply."); return; }
    setError("");
    setStatus("pending");
    try {
      const { data } = await api.post(`/applications/apply/${job._id}`, { resumeFileId: String(resume.fileId), coverLetter });
      setStatus("success");
      window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
      window.setTimeout(() => onApplied(data.application), 500);
    } catch (applyError) {
      setStatus("idle");
      setError(apiErrorMessage(applyError, "Your application could not be sent"));
    }
  };

  return (
    <Modal open={open} title={`Apply for ${job.title}`} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <div>
          <p className="field-label">Resume</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3">
            <span className="flex min-w-0 items-center gap-3 text-sm"><FileText size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-3" /><span className="truncate">{uploading ? "Uploading" : resume?.originalName || (resume ? "Your resume" : "No resume yet")}</span></span>
            <label className={`btn btn-secondary btn-sm cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${uploading ? "pointer-events-none opacity-50" : ""}`}>
              {resume ? "Replace" : "Upload PDF"}
              <input type="file" accept="application/pdf,.pdf" className="sr-only" disabled={uploading} onChange={upload} />
            </label>
          </div>
          <p className="field-hint mt-1.5">PDF, 2 MB at most. {resume ? "Replacing it also updates your profile." : "It is saved to your profile for next time."}</p>
        </div>
        <Textarea id="application-cover-letter" label="Cover letter (optional)" rows={6} maxLength={3000} hint={`${coverLetter.length} of 3000 characters`} value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} />
        {error && <p role="alert" className="field-error">{error}</p>}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <SuccessButton type="submit" disabled={status !== "idle" || uploading} status={status}>Send application</SuccessButton>
        </div>
      </form>
    </Modal>
  );
}
