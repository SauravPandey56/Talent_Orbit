import { useId } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { OrbitLoader } from "../motion/MotionPrimitives.jsx";
import Modal from "./Modal.jsx";

export { Modal };

// Written out in full so Tailwind keeps every class.
const VARIANTS = { primary: "btn-primary", secondary: "btn-secondary", ghost: "btn-ghost", danger: "btn-danger" };
const SIZES = { sm: "btn-sm", lg: "btn-lg" };

export function Button({ variant = "primary", size = "", busy = false, className = "", type = "button", disabled, children, ...props }) {
  return (
    <button type={type} className={`btn ${VARIANTS[variant]} ${SIZES[size] || ""} ${className}`} disabled={disabled || busy} aria-busy={busy || undefined} {...props}>
      {busy && <OrbitLoader label="Working" size={16} />}
      {children}
    </button>
  );
}

/** Label, hint and error wiring shared by every form control. */
function Field({ label, hint, error, id, className = "", children }) {
  return (
    <div className={`grid content-start gap-1.5 ${className}`}>
      {label && <label htmlFor={id} className="field-label">{label}</label>}
      {children}
      {hint && !error && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="field-error">{error}</p>}
    </div>
  );
}

function control(Tag) {
  return function Control({ label, hint, error, id, name, className = "", wrapperClassName, ...props }) {
    const generated = useId();
    const controlId = id || name || generated;
    return (
      <Field label={label} hint={hint} error={error} id={controlId} className={wrapperClassName}>
        <Tag
          id={controlId}
          name={name}
          className={`field ${className}`}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${controlId}-error` : hint ? `${controlId}-hint` : undefined}
          {...props}
        />
      </Field>
    );
  };
}

export const Input = control("input");
export const Select = control("select");
export const Textarea = control("textarea");

export function ConfirmDialog({ open, title, children, onCancel, onConfirm, confirmLabel = "Confirm", busy = false }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <div className="text-sm leading-6 text-ink-2">{children}</div>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" busy={busy} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

export function Skeleton({ className = "h-5 w-full" }) {
  return <div aria-hidden="true" className={`rounded-md bg-ink/10 motion-safe:animate-pulse ${className}`} />;
}

/** Placeholder rows that match the list they stand in for. `flush` suits lists without a panel. */
export function ListSkeleton({ rows = 5, flush = false, label = "Loading" }) {
  return (
    <div role="status" aria-label={label} className="divide-y divide-line">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={`flex items-center gap-4 py-4 ${flush ? "" : "px-4"}`}>
          <Skeleton className="h-10 w-10 shrink-0" />
          <div className="grid flex-1 gap-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>
          <Skeleton className="hidden h-4 w-24 sm:block" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ title = "This could not be loaded", description = "Check your connection and try again.", onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 p-6">
      <div><p className="font-medium text-ink">{title}</p><p className="mt-1 text-sm text-ink-2">{description}</p></div>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages < 2) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />Previous</Button>
      <span aria-live="polite" className="tabular text-sm text-ink-2">Page {page} of {totalPages}</span>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next<ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" /></Button>
    </nav>
  );
}

const DOTS = { neutral: "bg-ink-3", accent: "bg-accent", good: "bg-good", warn: "bg-warn", bad: "bg-bad" };

/** State as a dot and a word. The word always carries the meaning. */
export function Badge({ children, tone = "neutral" }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-ink">
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${DOTS[tone]}`} />
      {children}
    </span>
  );
}

export function PageHeader({ title, description, children }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-title text-ink [overflow-wrap:anywhere]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-ink-2">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-3">{children}</div>}
    </header>
  );
}

/** Figures in one ruled strip rather than a row of separate cards. */
export function StatStrip({ items, label }) {
  return (
    <dl aria-label={label} className="panel grid grid-cols-2 overflow-hidden sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
      {items.map((item) => (
        <div key={item.label} className="-mb-px -mr-px flex flex-col-reverse justify-end border-b border-r border-line px-5 py-4 max-sm:[&:last-child:nth-child(odd)]:col-span-2">
          <dt className="text-sm text-ink-3">{item.label}</dt>
          <dd className="tabular text-2xl font-medium tracking-tight text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
