import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api, apiErrorMessage } from "../utils/api.js";
import { formatDateTime } from "../utils/format.js";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { NOTIFICATIONS_CHANGED } from "../components/NotificationBell.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { Button, ErrorState, ListSkeleton, PageHeader } from "../components/ui/index.jsx";

export default function CandidateNotifications() {
  useTitle("Notifications");
  const [busy, setBusy] = useState(false);
  const { data: items, loading, error, reload, setData } = useLoad(() => api.get("/users/me/notifications").then((res) => res.data.notifications || []));
  const unread = (items || []).filter((item) => !item.read);

  const markRead = async (targets) => {
    setBusy(true);
    const results = await Promise.allSettled(targets.map((item) => api.patch(`/users/me/notifications/${item._id}/read`)));
    const done = new Set(targets.filter((_, index) => results[index].status === "fulfilled").map((item) => item._id));
    setData((current) => current.map((item) => (done.has(item._id) ? { ...item, read: true } : item)));
    if (done.size) window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
    if (done.size < targets.length) toast.error("Some notifications could not be updated");
    setBusy(false);
  };

  return (
    <div className="page max-w-3xl py-8 sm:py-10">
      <PageHeader title="Notifications">
        {unread.length > 1 && <Button variant="secondary" busy={busy} onClick={() => markRead(unread)}>Mark all as read</Button>}
      </PageHeader>
      <div className="panel overflow-hidden">
        {loading && !items ? <ListSkeleton label="Loading notifications" />
          : error ? <ErrorState title="Notifications could not be loaded" description={apiErrorMessage(error)} onRetry={reload} />
            : !items.length ? <EmptyState title="Nothing new" description="You will hear here when a recruiter moves one of your applications." />
              : (
                <ul className="divide-y divide-line">
                  {items.map((item) => (
                    <li key={item._id} className="flex gap-3 px-5 py-4">
                      <span aria-hidden="true" className={`mt-2 h-2 w-2 shrink-0 rounded-full ${item.read ? "bg-transparent" : "bg-accent"}`} />
                      <div className="min-w-0 flex-1">
                        <p className={item.read ? "text-ink-2" : "font-medium"}>{item.title}{!item.read && <span className="sr-only"> (unread)</span>}</p>
                        {item.body && <p className="mt-0.5 text-sm leading-6 text-ink-2">{item.body}</p>}
                        <p className="mt-1 text-sm text-ink-3">{formatDateTime(item.createdAt)}</p>
                      </div>
                      {!item.read && <Button variant="ghost" size="sm" disabled={busy} onClick={() => markRead([item])}>Mark read</Button>}
                    </li>
                  ))}
                </ul>
              )}
      </div>
      {items?.length > 0 && <p className="mt-6 text-sm text-ink-2">Full details are in <Link to="/candidate/applications" className="link">my applications</Link></p>}
    </div>
  );
}
