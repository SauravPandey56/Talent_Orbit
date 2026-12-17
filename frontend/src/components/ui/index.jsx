import React from "react";
import { AnimatePresence } from "framer-motion";
import { MotionDialog } from "../motion/InteractionPrimitives.jsx";

export function Button({ variant = "primary", className = "", ...props }) {
  const base = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
  const variants = { primary: "bg-primary text-white hover:bg-indigo-700", secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50", danger: "bg-red-700 text-white hover:bg-red-800" };
  return <button className={`${base} ${variants[variant] || variants.primary} ${className}`} {...props} />;
}

export function Input({ label, error, id, className = "", ...props }) {
  const inputId = id || props.name;
  const errorId = error ? `${inputId}-error` : undefined;
  return <div className="grid gap-1.5">
    {label && <label htmlFor={inputId} className="text-sm font-medium text-slate-800">{label}</label>}
    <input id={inputId} className={`input-field ${className}`} aria-invalid={error ? "true" : undefined} aria-describedby={errorId} {...props} />
    {error && <p id={errorId} role="alert" className="text-sm font-medium text-red-700">{error}</p>}
  </div>;
}

export function Select({ label, error, id, children, ...props }) {
  const selectId = id || props.name;
  return <div className="grid gap-1.5">{label && <label htmlFor={selectId} className="text-sm font-medium text-slate-800">{label}</label>}<select id={selectId} className="input-field" aria-invalid={error ? "true" : undefined} aria-describedby={error ? `${selectId}-error` : undefined} {...props}>{children}</select>{error && <p id={`${selectId}-error`} role="alert" className="text-sm text-red-700">{error}</p>}</div>;
}

export function Modal({ open, title, onClose, children }) {
  const dialogRef = React.useRef(null);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  React.useEffect(() => { if (!open) return; const previous = document.activeElement; const dialog = dialogRef.current; const selector = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"; const first = dialog?.querySelector(selector); first?.focus(); const handle = (e) => { if (e.key === "Escape") closeRef.current?.(); if (e.key === "Tab") { const items = [...(dialog?.querySelectorAll(selector) || [])].filter((item) => !item.disabled); if (!items.length) return; if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); } } }; window.addEventListener("keydown", handle); return () => { window.removeEventListener("keydown", handle); previous?.focus?.(); }; }, [open]);
  if (!open) return null;
  return <AnimatePresence>{open && <div className="motion-scrim fixed inset-0 z-[100] grid place-items-center p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}><MotionDialog ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1} className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-6 text-[var(--text-main)] shadow-xl"><div className="mb-4 flex items-start justify-between gap-4"><h2 id="modal-title" className="text-lg font-semibold">{title}</h2><button type="button" aria-label="Close dialog" onClick={onClose}>×</button></div>{children}</MotionDialog></div>}</AnimatePresence>;
}

export function Skeleton({ className = "h-5 w-full" }) { return <div aria-hidden="true" className={`rounded-lg bg-slate-200 ${className}`} />; }

export function ConfirmDialog({ open, title, children, onCancel, onConfirm, confirmLabel = "Confirm" }) { return <Modal open={open} title={title} onClose={onCancel}><div className="text-sm text-slate-700">{children}</div><div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button></div></Modal>; }

export function Pagination({ page, totalPages, onPageChange }) { return <nav aria-label="Pagination" className="flex items-center justify-center gap-3"><Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button><span aria-live="polite">Page {page} of {Math.max(totalPages, 1)}</span><Button variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</Button></nav>; }

export function Badge({ children, tone = "neutral" }) { const tones = { neutral: "bg-slate-100 text-slate-800", primary: "bg-indigo-100 text-indigo-900", secondary: "bg-teal-100 text-teal-900", accent: "bg-amber-100 text-amber-950", error: "bg-red-100 text-red-900" }; return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>; }
