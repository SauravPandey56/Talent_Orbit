import { Plus, Trash2 } from "lucide-react";
import { Button, Input, Textarea } from "../ui/index.jsx";

export const HISTORY = {
  experience: {
    noun: "position", empty: { title: "", company: "", startDate: "", endDate: "", currentlyWorking: false, description: "" },
    first: ["title", "Job title"], second: ["company", "Company"], current: true,
  },
  education: {
    noun: "qualification", empty: { degree: "", institution: "", startDate: "", endDate: "" },
    first: ["degree", "Degree or course"], second: ["institution", "School or university"],
  },
};

/** Repeating entries for work history and education. */
export default function HistoryEditor({ kind, items, errors, onChange }) {
  const config = HISTORY[kind];
  const update = (index, changes) => onChange(items.map((item, position) => (position === index ? { ...item, ...changes } : item)));

  return (
    <div className="grid content-start gap-5">
      {items.map((item, index) => {
        const bind = (key, label, extra = {}) => ({
          id: `${kind}-${index}-${key}`, label, value: item[key] || "", error: errors[`${kind}.${index}.${key}`],
          onChange: (event) => update(index, { [key]: event.target.value }), ...extra,
        });
        return (
          <fieldset key={index} className="grid gap-4 border-b border-line pb-6">
            <legend className="sr-only">{`${config.noun} ${index + 1}`}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input maxLength={160} {...bind(...config.first)} />
              <Input maxLength={160} {...bind(...config.second)} />
              <Input type="date" {...bind("startDate", "Started")} />
              <Input type="date" {...bind("endDate", "Finished", { disabled: Boolean(item.currentlyWorking) })} />
            </div>
            {config.current && (
              <>
                <label className="flex min-h-6 w-fit items-center gap-2.5 text-sm"><input type="checkbox" className="check" checked={Boolean(item.currentlyWorking)} onChange={(event) => update(index, { currentlyWorking: event.target.checked, ...(event.target.checked ? { endDate: "" } : {}) })} />I work here now</label>
                <Textarea rows={3} maxLength={2000} {...bind("description", "What you did (optional)")} />
              </>
            )}
            <Button variant="ghost" size="sm" className="-ml-3 justify-self-start" onClick={() => onChange(items.filter((_, position) => position !== index))}><Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />Remove {config.noun}</Button>
          </fieldset>
        );
      })}
      <Button variant="secondary" className="justify-self-start" onClick={() => onChange([...items, { ...config.empty }])}><Plus size={16} strokeWidth={1.5} aria-hidden="true" />Add {config.noun}</Button>
    </div>
  );
}
