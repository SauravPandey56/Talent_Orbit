import { Link } from "react-router-dom";
import { plural } from "../../utils/format.js";
import Avatar from "../ui/Avatar.jsx";

/** One company in a list. The whole row opens its jobs, when it has any. */
export default function CompanyRow({ company, headingLevel: Heading = "h2" }) {
  const { _id: id, name, logoFileId, description, openJobs } = company;
  return (
    <li className="relative flex items-center gap-4 border-b border-line py-4">
      <Avatar name={name} fileId={logoFileId} square size="h-12 w-12" />
      <div className="min-w-0 flex-1">
        <Heading className="font-medium [overflow-wrap:anywhere]">{openJobs > 0 ? <Link to={`/jobs?company=${id}`} className="after:absolute after:inset-0 hover:text-accent">{name}</Link> : name}</Heading>
        {description && <p className="line-clamp-2 text-sm text-ink-2">{description}</p>}
      </div>
      <span className={`tabular shrink-0 text-sm ${openJobs > 0 ? "text-ink-2" : "text-ink-3"}`}>{openJobs > 0 ? plural(openJobs, "open role") : "No open roles"}</span>
    </li>
  );
}
