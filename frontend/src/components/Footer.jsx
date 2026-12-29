import { Link } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";
import Logo from "./Logo.jsx";

const GROUPS = [
  { title: "Job seekers", links: [["Find jobs", "/jobs"], ["Remote jobs", "/jobs?workMode=remote"], ["Internships", "/jobs?jobType=internship"], ["Career advice", "/#advice"]] },
  { title: "Recruiters", links: [["Create a recruiter account", "/register?intent=recruiter"], ["Post a job", "/recruiter/jobs/new"], ["Companies hiring", "/#companies"]] },
];

export default function Footer() {
  const { isAuthed } = useAuth();
  const account = isAuthed ? [["Dashboard", "/dashboard"], ["Profile", "/profile"]] : [["Sign in", "/login"], ["Create account", "/register"]];
  const groups = [...GROUPS, { title: "TalentOrbit", links: [...account, ["Contact us", "/#contact"]] }];

  return (
    <footer className="border-t border-line bg-surface">
      <div className="page grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="col-span-2 md:col-span-1">
          <Link to="/" className="inline-block rounded-md" aria-label="TalentOrbit home"><Logo /></Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-ink-2">Job search and hiring, with one shared view of where each application stands.</p>
        </div>
        {groups.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-sm text-ink-3">{title}</h2>
            <ul className="mt-2">
              {links.map(([label, to]) => <li key={label}><Link to={to} className="inline-flex min-h-8 items-center text-sm text-ink transition-colors hover:text-accent">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className="page"><p className="border-t border-line py-6 text-sm text-ink-3">© {new Date().getFullYear()} Saurav Pandey. All rights reserved.</p></div>
    </footer>
  );
}
