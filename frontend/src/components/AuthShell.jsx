/** Sign-in and registration: the form alone, with the reason to bother beside it. */
export default function AuthShell({ title, description, footer, aside, children }) {
  return (
    <div className={`page grid gap-10 py-10 sm:py-16 ${aside ? "lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-20" : "max-w-md"}`}>
      <div>
        <h1 className="text-title">{title}</h1>
        {description && <p className="mt-1 text-ink-2">{description}</p>}
        <div className="mt-8">{children}</div>
        {footer && <p className="mt-8 border-t border-line pt-6 text-sm text-ink-2">{footer}</p>}
      </div>
      {aside && <aside className="hidden lg:block">{aside}</aside>}
    </div>
  );
}
