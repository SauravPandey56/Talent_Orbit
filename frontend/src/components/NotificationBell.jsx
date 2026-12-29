import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell } from "lucide-react";
import { api } from "../utils/api.js";

export const NOTIFICATIONS_CHANGED = "talent-orbit:notifications";

/** Unread count for candidates. Refreshes on each page change, and when something on the page changes it. */
export default function NotificationBell() {
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);
  const onPage = pathname === "/candidate/notifications";

  useEffect(() => {
    let active = true;
    const load = () => api.get("/users/me/notifications")
      .then(({ data }) => { if (active) setUnread((data.notifications || []).filter((item) => !item.read).length); })
      .catch(() => {});
    load();
    window.addEventListener(NOTIFICATIONS_CHANGED, load);
    return () => { active = false; window.removeEventListener(NOTIFICATIONS_CHANGED, load); };
  }, [pathname]);

  return (
    <Link to="/candidate/notifications" aria-current={onPage ? "page" : undefined} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="btn btn-ghost btn-icon relative">
      <Bell size={18} strokeWidth={1.5} aria-hidden="true" />
      {unread > 0 && <span aria-hidden="true" className="tabular absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[11px] font-medium leading-none text-accent-on">{unread > 9 ? "9+" : unread}</span>}
    </Link>
  );
}
