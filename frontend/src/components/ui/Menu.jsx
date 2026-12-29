import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";

/**
 * Action menu. Rendered in a portal so scrolling tables cannot clip it.
 * items: { label, onSelect | to, icon, tone: "danger" } or "divider"
 */
export default function Menu({ label, trigger, triggerClassName = "btn btn-ghost btn-icon", items, header }) {
  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState({ opacity: 0 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  const place = () => {
    const anchor = triggerRef.current.getBoundingClientRect();
    const { offsetHeight, offsetWidth } = menuRef.current;
    const below = anchor.bottom + 6;
    const top = below + offsetHeight > window.innerHeight - 8 ? Math.max(8, anchor.top - offsetHeight - 6) : below;
    setStyle({ top, left: Math.max(8, Math.min(anchor.right - offsetWidth, window.innerWidth - offsetWidth - 8)) });
  };

  useLayoutEffect(() => {
    if (open) place();
    else setStyle({ opacity: 0 });
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    menuRef.current?.querySelector("[role=menuitem]")?.focus({ preventScroll: true });
    const close = () => {
      // Focus would be lost with the menu, so hand it back to the button first.
      if (menuRef.current?.contains(document.activeElement)) triggerRef.current?.focus({ preventScroll: true });
      setOpen(false);
    };
    // Follow the button while the page moves, and close once it leaves the screen.
    const onScroll = () => {
      const { top, bottom } = triggerRef.current.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) close();
      else place();
    };
    const onPointer = (event) => {
      if (!menuRef.current?.contains(event.target) && !triggerRef.current?.contains(event.target)) close();
    };
    const onKey = (event) => {
      if (event.key === "Escape") close();
      if (event.key === "Tab") close();
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const options = [...menuRef.current.querySelectorAll("[role=menuitem]")];
      const index = options.indexOf(document.activeElement);
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: -1 }[event.key];
      options.at(next % options.length)?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const itemClass = (tone) => `flex min-h-10 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm transition-colors hover:bg-sunken focus:bg-sunken focus:outline-none ${tone === "danger" ? "text-bad" : "text-ink"}`;

  return (
    <>
      <button ref={triggerRef} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined} onClick={() => setOpen((value) => !value)} className={triggerClassName}>
        {trigger}
      </button>
      {open && createPortal(
        <div ref={menuRef} id={menuId} style={style} className="fixed z-[90] min-w-52 max-w-[calc(100vw-1rem)] rounded-xl bg-surface p-1.5 shadow-pop">
          {header}
          <div role="menu" aria-label={label}>
            {items.filter(Boolean).map((item, index) => {
              if (item === "divider") return <div key={`divider-${index}`} role="separator" className="my-1.5 h-px bg-line" />;
              const Icon = item.icon;
              const content = <>{Icon && <Icon size={16} strokeWidth={1.5} aria-hidden="true" />}{item.label}</>;
              return item.to
                ? <Link key={item.label} role="menuitem" tabIndex={-1} to={item.to} className={itemClass(item.tone)} onClick={() => setOpen(false)}>{content}</Link>
                : <button key={item.label} role="menuitem" tabIndex={-1} type="button" className={itemClass(item.tone)} onClick={() => { setOpen(false); triggerRef.current?.focus(); item.onSelect(); }}>{content}</button>;
            })}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
