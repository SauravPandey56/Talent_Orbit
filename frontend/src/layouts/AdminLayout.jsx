import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Briefcase, Building2, ClipboardList, FileDown, History, Inbox, LayoutDashboard, LineChart, LogOut, Menu as MenuIcon, Settings, ShieldCheck, UserCheck, Users } from "lucide-react";
import Logo from "../components/Logo.jsx";
import { Button, Modal } from "../components/ui/index.jsx";
import { adminPaths } from "../routing/adminPaths.js";
import { useAdminSession } from "../state/AdminSessionContext.jsx";
import { ThemeToggle } from "../theme/ThemeProvider.jsx";

const GROUPS = [
  { items: [{ path: "", label: "Dashboard", icon: LayoutDashboard }, { path: "moderation", label: "Moderation", icon: ShieldCheck }, { path: "feedback", label: "Feedback", icon: Inbox }] },
  { label: "People", items: [{ path: "users", label: "Users", icon: Users }, { path: "recruiters", label: "Recruiters", icon: UserCheck }, { path: "companies", label: "Companies", icon: Building2 }] },
  { label: "Hiring", items: [{ path: "jobs", label: "Jobs", icon: Briefcase }, { path: "applications", label: "Applications", icon: ClipboardList }] },
  { label: "Records", items: [{ path: "analytics", label: "Analytics", icon: LineChart }, { path: "reports", label: "Reports", icon: FileDown }, { path: "activity-logs", label: "Activity log", icon: History }, { path: "settings", label: "Settings", icon: Settings }] },
];

function AdminNav() {
  return (
    <nav aria-label="Admin navigation" className="grid gap-6">
      {GROUPS.map((group) => (
        <div key={group.label || "main"}>
          {group.label && <p className="mb-1.5 px-3 text-sm text-ink-3">{group.label}</p>}
          <ul className="grid gap-0.5">
            {group.items.map(({ path, label, icon: Icon }) => (
              <li key={path || "dashboard"}>
                <NavLink to={path ? `${adminPaths.base}/${path}` : adminPaths.base} end={!path} className={({ isActive }) => `flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors lg:min-h-9 ${isActive ? "bg-accent-soft font-medium text-ink" : "text-ink-2 hover:bg-sunken hover:text-ink"}`}>
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />{label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAdminSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const signOut = async () => {
    if (!(await logout())) {
      toast.error("Could not end the admin session. Check the connection and try again.");
      return;
    }
    navigate(adminPaths.login);
  };

  const account = (
    <div className="border-t border-line pt-3">
      <p className="truncate px-3 text-sm text-ink-2">{user?.name || "Admin"}</p>
      <div className="mt-1 flex items-center justify-between"><Button variant="ghost" size="sm" onClick={signOut}><LogOut size={16} strokeWidth={1.5} aria-hidden="true" />Sign out</Button><ThemeToggle /></div>
    </div>
  );
  const brand = <Link to={adminPaths.base} aria-label="TalentOrbit admin home" className="flex items-center gap-2 rounded-md"><Logo /><span className="text-sm text-ink-3">Admin</span></Link>;

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line bg-surface p-4 lg:flex">
        <div className="px-3 pt-1">{brand}</div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1"><AdminNav /></div>
        {account}
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        {brand}
        <Button variant="ghost" className="btn-icon" aria-label="Open admin menu" onClick={() => setOpen(true)}><MenuIcon size={18} strokeWidth={1.5} aria-hidden="true" /></Button>
      </header>
      <Modal open={open} side title="Menu" onClose={() => setOpen(false)}><div className="grid gap-6"><AdminNav />{account}</div></Modal>
      <div className="mx-auto w-full min-w-0 max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-10"><Outlet /></div>
    </div>
  );
}
