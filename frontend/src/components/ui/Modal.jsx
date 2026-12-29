import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { motionPreference, useMotionPreference } from "../motion/motionTokens.js";

const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

/** What Tab can reach. A radio group is one stop: its checked option, or the first. */
function tabStops(dialog) {
  return [...dialog.querySelectorAll(FOCUSABLE)].filter((item) => {
    if (item.disabled) return false;
    if (item.type !== "radio") return true;
    const group = [...dialog.querySelectorAll("input[type=radio]")].filter((radio) => radio.name === item.name);
    return item === (group.find((radio) => radio.checked) || group[0]);
  });
}

/** Dialog, or a full-height side sheet with `side`. Focus moves in, stays in, and returns on close. */
export default function Modal({ open, title, onClose, side = false, wide = false, children }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const { reduced } = useMotionPreference();
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const dialog = dialogRef.current;
    dialog?.querySelector(FOCUSABLE)?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeRef.current?.();
      if (event.key !== "Tab") return;
      const items = dialog ? tabStops(dialog) : [];
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
    };
    // Focus falls to the page when the focused control is disabled or removed, so bring it back.
    const onFocusIn = (event) => { if (dialog && !dialog.contains(event.target)) dialog.focus(); };
    const watcher = new MutationObserver(() => { if (document.activeElement === document.body) dialog.focus(); });
    if (dialog) watcher.observe(dialog, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled"] });
    document.addEventListener("focusin", onFocusIn);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      watcher.disconnect();
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  const offset = side ? { x: 24 } : { y: 8 };
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 z-[100] flex bg-[rgb(var(--scrim)/0.5)] ${side ? "justify-end" : "items-end justify-center sm:items-center sm:p-4"}`}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={motionPreference(reduced)}
          onMouseDown={(event) => event.target === event.currentTarget && onClose?.()}
        >
          <motion.section
            ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} style={{ outline: "none" }}
            initial={reduced ? false : offset} animate={{ x: 0, y: 0 }} exit={reduced ? undefined : offset} transition={motionPreference(reduced)}
            className={`flex w-full flex-col bg-surface text-ink shadow-pop ${side ? "h-full max-w-xl" : `max-h-[92dvh] rounded-t-2xl sm:rounded-2xl ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <h2 id={titleId} className="text-section [overflow-wrap:anywhere]">{title}</h2>
              <button type="button" aria-label="Close dialog" onClick={onClose} className="btn btn-ghost btn-icon btn-sm -mr-2 shrink-0"><X size={18} strokeWidth={1.5} aria-hidden="true" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
