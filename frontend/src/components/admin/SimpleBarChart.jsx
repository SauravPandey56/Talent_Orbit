/** Ranked list with a thin bar per row. One measure, so one hue. */
export default function SimpleBarChart({ title, subtitle, data, emptyLabel = "No data yet" }) {
  const rows = Array.isArray(data) ? data : [];
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <section className="min-w-0">
      <h2 className="text-section">{title}</h2>
      {subtitle && <p className="text-sm text-ink-2">{subtitle}</p>}
      {!rows.length ? <p className="mt-4 text-sm text-ink-3">{emptyLabel}</p> : (
        <ul className="mt-4 grid grid-cols-1 gap-3.5">
          {rows.map((row) => (
            <li key={row.key || row.label} className="min-w-0 text-sm">
              <div className="flex justify-between gap-4"><span className="min-w-0 truncate">{row.label}</span><span className="tabular text-ink-2">{row.value.toLocaleString("en-IN")}</span></div>
              <div aria-hidden="true" className="mt-1.5 h-1.5 rounded-r bg-sunken"><div className="h-full rounded-r bg-accent" style={{ width: `${(row.value / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
