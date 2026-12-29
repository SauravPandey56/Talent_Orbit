/** The brand mark: a tilted orbit, its core, and one satellite. */
export function LogoMark({ className = "h-7 w-7" }) {
  return (
    <svg className={className} viewBox="0 0 128 128" fill="none" aria-hidden="true">
      <path d="M22 66C28 38 50 22 74 22C98 22 112 40 106 64C100 88 78 106 54 106C30 106 16 94 22 66Z" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="64" cy="64" r="12" fill="currentColor" />
      <circle cx="100" cy="42" r="6" fill="currentColor" />
    </svg>
  );
}

export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg font-medium tracking-tight text-ink ${className}`}>
      <LogoMark className="h-7 w-7 text-accent" />
      TalentOrbit
    </span>
  );
}
