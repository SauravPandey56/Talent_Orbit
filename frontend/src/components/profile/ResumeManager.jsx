import { useRef, useState } from "react";
import { FileText } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../state/AuthContext.jsx";
import { openResume } from "../../services/fileService.js";
import { api, apiErrorMessage } from "../../utils/api.js";
import { formatDate } from "../../utils/format.js";
import { validateResume } from "../../utils/validation.js";
import { Button, ConfirmDialog } from "../ui/index.jsx";

export default function ResumeManager() {
  const { user, refreshMe } = useAuth();
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const resume = user?.resume?.fileId ? user.resume : null;

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateResume(file);
    setError(problem);
    if (problem) return;
    const body = new FormData();
    body.append("resume", file);
    setProgress(0);
    try {
      await api.post("/users/me/resume", body, { onUploadProgress: ({ loaded, total }) => setProgress(total ? Math.round((loaded / total) * 100) : 0) });
      await refreshMe();
      toast.success("Resume saved");
    } catch (uploadError) {
      setError(apiErrorMessage(uploadError, "The resume could not be uploaded"));
    } finally {
      setProgress(null);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete("/users/me/resume");
      await refreshMe();
      toast.success("Resume deleted");
      setConfirming(false);
    } catch (deleteError) {
      toast.error(apiErrorMessage(deleteError, "The resume could not be deleted"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <FileText size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-3" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{resume ? resume.originalName || "Resume.pdf" : "No resume yet"}</p>
            <p className="field-hint">{resume ? [resume.fileSize && `${Math.max(1, Math.round(resume.fileSize / 1024))} KB`, resume.uploadedAt && `added ${formatDate(resume.uploadedAt)}`].filter(Boolean).join(", ") : "PDF, 2 MB at most"}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {resume && <Button variant="secondary" size="sm" onClick={() => openResume(resume.fileId).catch((openError) => toast.error(apiErrorMessage(openError)))}>Open</Button>}
          <input ref={inputRef} type="file" aria-label="Choose a PDF resume" tabIndex={-1} accept="application/pdf,.pdf" className="sr-only" onChange={upload} />
          <Button variant={resume ? "secondary" : "primary"} size="sm" busy={progress !== null} onClick={() => inputRef.current?.click()}>{progress !== null ? `Uploading ${progress}%` : resume ? "Replace" : "Upload resume"}</Button>
          {resume && <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>Delete</Button>}
        </div>
      </div>
      {error && <p role="alert" className="field-error mt-3">{error}</p>}
      <ConfirmDialog open={confirming} title="Delete your resume?" confirmLabel="Delete resume" busy={deleting} onCancel={() => setConfirming(false)} onConfirm={remove}>
        You will need to upload another one before you can apply for more jobs.
      </ConfirmDialog>
    </div>
  );
}
