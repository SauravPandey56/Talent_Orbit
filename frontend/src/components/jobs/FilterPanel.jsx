import { useEffect, useState } from "react";
import { CATEGORIES, JOB_TYPES, WORK_MODES } from "../../utils/format.js";
import { Button, Input, Select } from "../ui/index.jsx";

export const FILTER_KEYS = ["location", "category", "workMode", "jobType", "skills", "experienceMin", "experienceMax", "minSalary", "maxSalary", "postedWithin"];

function rangeError(min, max) {
  return min !== "" && max !== "" && Number(min) > Number(max) ? "The minimum is above the maximum." : "";
}

/** Filters are edited as a draft and applied together, so typing never fires a request per key. */
export default function FilterPanel({ values, onApply, onClear }) {
  const [draft, setDraft] = useState(values);
  const signature = JSON.stringify(values);
  useEffect(() => setDraft(JSON.parse(signature)), [signature]);

  const set = (key) => (event) => setDraft((current) => ({ ...current, [key]: event.target.value }));
  // Menus apply at once; there is nothing left to type.
  const setNow = (key) => (event) => {
    const next = { ...draft, [key]: event.target.value };
    if (rangeError(draft.experienceMin, draft.experienceMax) || rangeError(draft.minSalary, draft.maxSalary)) setDraft(next);
    else onApply(next);
  };
  const experienceError = rangeError(draft.experienceMin, draft.experienceMax);
  const salaryError = rangeError(draft.minSalary, draft.maxSalary);
  const categories = draft.category && !CATEGORIES.includes(draft.category) ? [draft.category, ...CATEGORIES] : CATEGORIES;
  const dirty = JSON.stringify(draft) !== signature;

  const submit = (event) => {
    event.preventDefault();
    if (!experienceError && !salaryError) onApply(draft);
  };

  return (
    <form onSubmit={submit} className="grid gap-5" aria-label="Job filters">
      <Input label="Location" placeholder="City" value={draft.location} onChange={set("location")} />
      <Select label="Work mode" value={draft.workMode} onChange={setNow("workMode")}>
        <option value="">Any</option>
        {Object.entries(WORK_MODES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Select>
      <Select label="Job type" value={draft.jobType} onChange={setNow("jobType")}>
        <option value="">Any</option>
        {Object.entries(JOB_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Select>
      <Select label="Field" value={draft.category} onChange={setNow("category")}>
        <option value="">Any</option>
        {categories.map((name) => <option key={name}>{name}</option>)}
      </Select>
      <Input label="Skills" hint="Separate with commas. Jobs must ask for all of them." placeholder="React, SQL" value={draft.skills} onChange={set("skills")} />
      <fieldset>
        <legend className="field-label">Years of experience</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input aria-label="Minimum years" type="number" min="0" placeholder="Min" className="field" value={draft.experienceMin} onChange={set("experienceMin")} />
          <input aria-label="Maximum years" type="number" min="0" placeholder="Max" className="field" value={draft.experienceMax} onChange={set("experienceMax")} />
        </div>
        {experienceError && <p role="alert" className="field-error mt-1.5">{experienceError}</p>}
      </fieldset>
      <fieldset>
        <legend className="field-label">Yearly salary (₹)</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input aria-label="Minimum salary" type="number" min="0" step="any" placeholder="Min" className="field" value={draft.minSalary} onChange={set("minSalary")} />
          <input aria-label="Maximum salary" type="number" min="0" step="any" placeholder="Max" className="field" value={draft.maxSalary} onChange={set("maxSalary")} />
        </div>
        {salaryError && <p role="alert" className="field-error mt-1.5">{salaryError}</p>}
      </fieldset>
      <Select label="Posted" value={draft.postedWithin} onChange={setNow("postedWithin")}>
        <option value="">Any time</option>
        <option value="1">Last 24 hours</option>
        <option value="7">Last 7 days</option>
        <option value="30">Last 30 days</option>
        <option value="90">Last 90 days</option>
      </Select>
      <div className="flex gap-2">
        <Button type="submit" disabled={!dirty} className="flex-1">Apply filters</Button>
        <Button variant="ghost" onClick={onClear}>Clear</Button>
      </div>
    </form>
  );
}
