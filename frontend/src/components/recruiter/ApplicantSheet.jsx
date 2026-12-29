import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, FileText, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { openResume } from "../../services/fileService.js";
import { api, apiErrorMessage } from "../../utils/api.js";
import { formatDate, statusLabel } from "../../utils/format.js";
import { latestNote } from "../applications/ApplicationCard.jsx";
import StageTrack from "../applications/StageTrack.jsx";
import { Button, Modal, Textarea } from "../ui/index.jsx";

// The moves the API accepts. Anything not listed here is final.
const MOVES = {
  applied: ["under_review", "shortlisted", "selected", "rejected"],
  under_review: ["shortlisted", "interview", "selected", "rejected"],
  shortlisted: ["interview", "selected", "rejected"],
  interview: ["selected", "shortlisted", "rejected"],
};
const ACTIONS = { under_review: "Start review", shortlisted: "Shortlist", interview: "Invite to interview", selected: "Select for the job", rejected: "Decline" };
const FINAL_NOTES = {
  selected: "This is final. It fills one opening, and the job closes when all are filled.",
  rejected: "This is final and cannot be reversed.",
};

export function matchedSkills(application, required) {
  const own = new Set((application.candidateId?.skills || []).map((skill) => skill.toLowerCase()));
  return required.filter((skill) => own.has(skill.toLowerCase()));
}

function StageForm({ application, onUpdated, onReload }) {
  const moves = MOVES[application.status] || [];
  const [next, setNext] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  if (!moves.length) return <p className="text-sm text-ink-2">{statusLabel(application.status)} is a final stage, so there is nothing left to decide.</p>;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put(`/applications/${application._id}/status`, { status: next, note });
      onUpdated(data.application);
      toast.success(`Moved to ${statusLabel(next).toLowerCase()}`);
    } catch (error) {
      toast.error(apiErrorMessage(error, "The stage could not be changed"));
      if (error?.response?.status === 409 || error?.response?.data?.error?.code === "INVALID_STATUS_TRANSITION") onReload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <fieldset>
        <legend className="field-label">Next step</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {moves.map((move) => (
            <label key={move} className="btn btn-secondary btn-sm cursor-pointer has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
              <input type="radio" name="next-stage" value={move} checked={next === move} onChange={() => setNext(move)} className="sr-only" />{ACTIONS[move]}
            </label>
          ))}
        </div>
      </fieldset>
      {next && (
        <>
          <Textarea label="Note to the candidate (optional)" rows={3} maxLength={1000} hint="Sent with the update and shown on their application" value={note} onChange={(event) => setNote(event.target.value)} />
          {FINAL_NOTES[next] && <p className="text-sm text-ink-2">{FINAL_NOTES[next]}</p>}
          <Button type="submit" busy={busy} variant={next === "rejected" ? "danger" : "primary"} className="justify-self-start">{next === "rejected" ? "Decline candidate" : `Move to ${statusLabel(next).toLowerCase()}`}</Button>
        </>
      )}
    </form>
  );
}

/** Everything needed to decide on one applicant, without leaving the list. */
export default function ApplicantSheet({ application, required, onClose, onPrevious, onNext, onUpdated, onReload }) {
  const [shown, setShown] = useState(application);
  useEffect(() => { if (application) setShown(application); }, [application]);
  const item = application || shown;
  if (!item) return null;
  const candidate = item.candidateId || {};
  const resumeId = item.resumeFileId || candidate.resume?.fileId;
  const matched = matchedSkills(item, required);
  const note = latestNote(item);

  return (
    <Modal open={Boolean(application)} side title={candidate.name || "Deleted account"} onClose={onClose}>
      <div className="grid gap-7">
        <div className="flex flex-wrap items-center gap-2">
          {resumeId && <Button size="sm" variant="secondary" onClick={() => openResume(resumeId).catch((error) => toast.error(apiErrorMessage(error, error.message)))}><FileText size={16} strokeWidth={1.5} aria-hidden="true" />Open resume</Button>}
          {candidate.email && <a href={`mailto:${candidate.email}`} className="btn btn-secondary btn-sm"><Mail size={16} strokeWidth={1.5} aria-hidden="true" />Email</a>}
          {!resumeId && <span className="text-sm text-ink-3">No resume on file</span>}
        </div>
        <section aria-label="Progress"><StageTrack status={item.status} history={item.statusHistory} vertical /></section>
        <section aria-label="Decision" className="border-t border-line pt-6"><StageForm key={`${item._id}-${item.status}`} application={item} onUpdated={onUpdated} onReload={onReload} /></section>
        {note && <section className="border-t border-line pt-6"><h3 className="field-label">Last note you sent</h3><p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-2">{note.note}</p><p className="text-sm text-ink-3">{formatDate(note.at)}</p></section>}
        <dl className="grid gap-4 border-t border-line pt-6 text-sm">
          <div><dt className="text-ink-3">Email</dt><dd className="[overflow-wrap:anywhere]">{candidate.email || "Not available"}</dd></div>
          <div><dt className="text-ink-3">Qualification</dt><dd>{candidate.qualification || "Not given"}</dd></div>
          <div>
            <dt className="text-ink-3">Skills{required.length > 0 && `, ${matched.length} of ${required.length} asked for`}</dt>
            <dd className="mt-1.5 flex flex-wrap gap-2">
              {candidate.skills?.length ? candidate.skills.map((skill) => <span key={skill} className={`rounded-md px-2.5 py-1 ${matched.some((own) => own.toLowerCase() === skill.toLowerCase()) ? "bg-accent-soft text-ink" : "bg-sunken text-ink-2"}`}>{skill}</span>) : "None listed"}
            </dd>
          </div>
        </dl>
        <section className="border-t border-line pt-6"><h3 className="field-label">Cover letter</h3><p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-2 [overflow-wrap:anywhere]">{item.coverLetter?.trim() || "None was sent"}</p></section>
        {(onPrevious || onNext) && (
          <div className="flex justify-between border-t border-line pt-4">
            <Button variant="ghost" size="sm" disabled={!onPrevious} onClick={onPrevious}><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />Previous</Button>
            <Button variant="ghost" size="sm" disabled={!onNext} onClick={onNext}>Next applicant<ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" /></Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
