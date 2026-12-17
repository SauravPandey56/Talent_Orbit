export default function AdminStatCard({ icon: Icon, label, value, trend }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-5 shadow-card transition-colors duration-200 hover:border-[var(--color-emerald)]/35">
      <div className="relative flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-emerald)]/10 text-[var(--color-emerald)]">
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-slate-500 whitespace-normal break-words leading-tight uppercase tracking-wider">{label}</p>
          <div className="mt-1 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 flex-wrap">
            <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums leading-none">{value}</p>
            {trend && (
               <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50/80 border border-emerald-100 px-1.5 py-0.5 rounded flex-shrink-0">
                 {trend}
               </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
