import { useState } from "react";
import { Search } from "lucide-react";
import Tabs from "../components/ui/Tabs.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { Badge, Button, ErrorState, ListSkeleton, PageHeader } from "../components/ui/index.jsx";
import useAdminAction from "../hooks/useAdminAction.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { api, apiErrorMessage } from "../utils/api.js";
import { formatDateTime } from "../utils/format.js";

export default function AdminFeedback() {
  useTitle("Feedback");
  const [status, setStatus] = useState("new");
  const [term, setTerm] = useState("");
  const { data: items, loading, error, reload } = useLoad(() => api.get("/admin/feedback").then((res) => res.data.feedback));
  const { run, ask, busy, dialog } = useAdminAction(reload);
  const all = items || [];
  const shown = all.filter((item) => (status === "resolved") === (item.status === "resolved"))
    .filter((item) => [item.name, item.email, item.message].some((value) => String(value || "").toLowerCase().includes(term.trim().toLowerCase())));
  const resolved = all.filter((item) => item.status === "resolved").length;

  return (
    <>
      <PageHeader title="Feedback" description="Messages sent from the contact form" />
      <Tabs label="Status" value={status} onChange={setStatus} tabs={[{ value: "new", label: "Open", count: all.length - resolved }, { value: "resolved", label: "Resolved", count: resolved }]} />
      <div className="relative my-4 max-w-md"><Search size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input type="search" aria-label="Search messages" placeholder="Name, email or message" className="field pl-9" value={term} onChange={(event) => setTerm(event.target.value)} /></div>
      <div className="panel">
        {loading && !items ? <ListSkeleton label="Loading feedback" />
          : error ? <ErrorState title="Feedback could not be loaded" description={apiErrorMessage(error)} onRetry={reload} />
            : !shown.length ? <EmptyState title={term.trim() ? "No messages match" : status === "new" ? "No open messages" : "Nothing resolved yet"} />
              : (
                <ul className="divide-y divide-line">
                  {shown.map((item) => (
                    <li key={item._id} className="p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h2 className="font-medium">{item.name || "No name given"}</h2><span className="text-sm text-ink-3">{formatDateTime(item.createdAt)}</span></div>
                      <p className="text-sm text-ink-3 [overflow-wrap:anywhere]">{item.email}</p>
                      <p className="mt-3 max-w-[42rem] whitespace-pre-line leading-7 text-ink-2 [overflow-wrap:anywhere]">{item.message}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {item.email && <a href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent("Your message to TalentOrbit")}`} className="btn btn-secondary btn-sm">Reply by email</a>}
                        {item.status === "resolved" ? <Badge tone="good">Resolved</Badge> : <Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => api.post(`/admin/feedback/${item._id}/resolve`), "Marked as resolved")}>Mark resolved</Button>}
                        <Button size="sm" variant="ghost" disabled={busy} onClick={() => ask({ title: "Delete this message?", body: "It cannot be recovered.", confirmLabel: "Delete message", success: "Message deleted", action: () => api.delete(`/admin/feedback/${item._id}`) })}>Delete</Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
      </div>
      {dialog}
    </>
  );
}
