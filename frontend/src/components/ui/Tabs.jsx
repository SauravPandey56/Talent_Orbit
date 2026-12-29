/** Switches between views of one list. Each option shows how much it holds. */
export default function Tabs({ label, tabs, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button key={tab.value} type="button" aria-pressed={active} onClick={() => onChange(tab.value)} className={`-mb-px flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors focus-visible:-outline-offset-2 ${active ? "border-accent text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}>
            {tab.label}{Number.isFinite(tab.count) && <span className="tabular font-normal text-ink-3">{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
