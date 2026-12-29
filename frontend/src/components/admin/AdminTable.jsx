import { Ellipsis } from "lucide-react";
import { apiErrorMessage } from "../../utils/api.js";
import EmptyState from "../ui/EmptyState.jsx";
import Menu from "../ui/Menu.jsx";
import { ErrorState, ListSkeleton } from "../ui/index.jsx";

export function RowMenu({ label, items }) {
  return <Menu label={label} items={items} trigger={<Ellipsis size={18} strokeWidth={1.5} aria-hidden="true" />} />;
}

/**
 * Admin list with its loading, error and empty states.
 * columns: { label, render(row), main, menu, className }
 */
export default function AdminTable({ label, columns, rows, loading, error, onRetry, empty = {} }) {
  if (loading && !rows) return <div className="panel overflow-hidden"><ListSkeleton rows={8} label={`Loading ${label}`} /></div>;
  if (error) return <div className="panel"><ErrorState title={`Could not load ${label}`} description={apiErrorMessage(error)} onRetry={onRetry} /></div>;
  if (!rows?.length) return <div className="panel"><EmptyState title={empty.title || `No ${label}`} description={empty.description} actionLabel={empty.actionLabel} onAction={empty.onAction} /></div>;
  return (
    <div className="panel overflow-x-auto" aria-busy={loading}>
      <table className="data-table">
        <thead><tr>{columns.map((column) => <th key={column.label} scope="col">{column.menu ? <span className="sr-only">{column.label}</span> : column.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id || row.key}>
              {columns.map((column) => <td key={column.label} data-label={column.main || column.menu ? undefined : column.label} className={`${column.main ? "cell-main" : ""} ${column.menu ? "cell-menu w-14" : ""} ${column.className || ""}`}>{column.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
