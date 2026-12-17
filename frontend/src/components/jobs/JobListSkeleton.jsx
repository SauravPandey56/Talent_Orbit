import OrbitLogo from "../OrbitLogo.jsx";

export default function JobListSkeleton({ count = 6 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex min-h-24 items-center gap-4 border-b border-[var(--border-subtle)] py-5">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-5 w-[66%] rounded bg-slate-100" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
          </div>
          {i === 0 && <OrbitLogo size={28} animated />}
        </div>
      ))}
    </>
  );
}
