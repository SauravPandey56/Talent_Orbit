import { useEffect, useState } from "react";
import { Button, Modal, Textarea } from "../ui/index.jsx";

/** Rejecting needs a reason, because the recruiter reads it on their dashboard. */
export default function RejectRecruiterDialog({ recruiter, busy, onClose, onReject }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  useEffect(() => { if (recruiter) { setNote(recruiter.verificationNote || ""); setError(""); setName(recruiter.name); } }, [recruiter]);
  const submit = (event) => {
    event.preventDefault();
    if (!note.trim()) { setError("Give a reason the recruiter can act on."); return; }
    onReject(note.trim());
  };
  return (
    <Modal open={Boolean(recruiter)} title={`Reject ${name}?`} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <Textarea label="Reason" rows={4} hint="The recruiter sees this on their dashboard" value={note} error={error} onChange={(event) => setNote(event.target.value)} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" variant="danger" busy={busy}>Reject recruiter</Button></div>
      </form>
    </Modal>
  );
}
