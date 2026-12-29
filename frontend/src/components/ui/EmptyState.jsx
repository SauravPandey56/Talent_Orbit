import { Link } from "react-router-dom";
import { Button } from "./index.jsx";

/** Says what will appear here and offers the one step that fills it. */
export default function EmptyState({ title = "Nothing here yet", description, actionLabel, onAction, to }) {
  return (
    <section className="flex flex-col items-start gap-1 px-6 py-10">
      <h2 className="text-section text-ink">{title}</h2>
      {description && <p className="max-w-lg text-ink-2">{description}</p>}
      {actionLabel && to && <Link to={to} className="btn btn-secondary mt-4">{actionLabel}</Link>}
      {actionLabel && !to && <Button variant="secondary" className="mt-4" onClick={onAction}>{actionLabel}</Button>}
    </section>
  );
}
