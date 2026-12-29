import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu as MenuIcon, X } from "lucide-react";
import { useAuth } from "../state/AuthContext.jsx";
import { ThemeToggle } from "../theme/ThemeProvider.jsx";
import Logo from "./Logo.jsx";
import NotificationBell from "./NotificationBell.jsx";
import ProfileMenu from "./ProfileMenu.jsx";

const LINKS = {
  guest: [
    { to: "/jobs", label: "Find jobs" },
    { to: "/#companies", label: "Companies" },
    { to: "/#advice", label: "Career advice" },
    { to: "/register?intent=recruiter", label: "For recruiters" },
  ],
  candidate: [
    { to: "/jobs", label: "Find jobs" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/candidate/applications", label: "My applications" },
    { to: "/candidate/saved-jobs", label: "Saved jobs" },
  ],
  recruiter: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/recruiter/jobs", label: "My jobs" },
    { to: "/jobs", label: "Browse listings", end: true },
  ],
  admin: [{ to: "/jobs", label: "Browse listings" }],
};

// Section links never read as the current page, so only real routes use NavLink.
function NavItem({ to, label, end, className, activeClass, idleClass }) {
  if (to.includes("#") || to.includes("?")) return <Link to={to} className={`${className} ${idleClass}`}>{label}</Link>;
  return <NavLink to={to} end={end} className={({ isActive }) => `${className} ${isActive ? activeClass : idleClass}`}>{label}</NavLink>;
}

export default function Navbar() {
  const location = useLocation();
  const { isAuthed, user } = useAuth();
  const [open, setOpen] = useState(false);
  const role = isAuthed ? user?.role : "guest";
  const links = LINKS[role] || LINKS.guest;

  useEffect(() => setOpen(false), [location.pathname, location.hash, location.search]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface">
      <a href="#main-content" className="btn btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10">Skip to main content</a>

      <div className="page flex h-16 items-center gap-1 lg:gap-2">
        <Link to="/" className="flex rounded-md lg:mr-8" aria-label="TalentOrbit home"><Logo /></Link>

        <nav className="hidden h-full items-stretch gap-1 lg:flex" aria-label="Primary">
          {links.map((item) => (
            <NavItem key={item.to} {...item} className="flex items-center border-b-2 border-t-2 border-t-transparent px-3 text-sm font-medium transition-colors" activeClass="border-b-accent text-ink" idleClass="border-b-transparent text-ink-2 hover:text-ink" />
          ))}
        </nav>

        <div className="ml-auto flex items-center sm:gap-1 lg:gap-2">
          {role === "recruiter" && <Link to="/recruiter/jobs/new" className="btn btn-primary hidden lg:inline-flex">Post a job</Link>}
          <ThemeToggle />
          {role === "candidate" && <NotificationBell />}
          {isAuthed ? <ProfileMenu /> : (
            <>
              <Link to="/login" className="btn btn-ghost hidden lg:inline-flex">Sign in</Link>
              <Link to="/register" className="btn btn-primary hidden lg:inline-flex">Create account</Link>
            </>
          )}
          <button type="button" className="btn btn-ghost btn-icon lg:hidden" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
            {open ? <X size={20} strokeWidth={1.5} aria-hidden="true" /> : <MenuIcon size={20} strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav id="mobile-navigation" aria-label="Mobile" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-surface shadow-pop lg:!hidden">
        <div className="page grid gap-1 py-4">
          {links.map((item) => (
            <NavItem key={item.to} {...item} className="flex min-h-12 items-center rounded-lg px-3 font-medium" activeClass="bg-accent-soft text-ink" idleClass="text-ink-2 hover:bg-sunken" />
          ))}
          {role === "recruiter" && <Link to="/recruiter/jobs/new" className="btn btn-primary btn-lg mt-3">Post a job</Link>}
          {!isAuthed && (
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-4">
              <Link to="/login" className="btn btn-secondary btn-lg">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-lg">Create account</Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
