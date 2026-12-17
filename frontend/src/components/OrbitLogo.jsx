/**
 * Animated “orbit” mark: core circle + satellite dot (CSS only).
 */
export default function OrbitLogo({ className = "", size = 56, animated = false }) {
  const s = `${size}px`;
  return (
    <div
      className={["relative shrink-0", className].filter(Boolean).join(" ")}
      style={{ width: s, height: s }}
      aria-hidden
    >
      <div
        className="absolute rounded-full bg-[var(--color-emerald)]"
        style={{
          inset: `${Math.round(size * 0.28)}px`,
        }}
      />
      <div
        className={`absolute inset-0 ${animated ? "motion-safe:animate-orbit-spin" : ""}`}
        style={{ animationDuration: `${3.2 + size / 80}s` }}
      >
        <div
        className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full bg-[var(--color-ink)] ring-2 ring-[var(--color-emerald)]/40"
          style={{
            width: Math.max(7, Math.round(size * 0.14)),
            height: Math.max(7, Math.round(size * 0.14)),
          }}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-full border border-primary/20" />
    </div>
  );
}
