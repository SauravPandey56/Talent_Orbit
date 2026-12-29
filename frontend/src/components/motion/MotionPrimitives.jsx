/** The one loading indicator: a satellite travelling round its orbit. */
export function OrbitLoader({ label = "Loading", size = 20 }) {
  return (
    <span role="status" aria-label={label} className="inline-flex shrink-0">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="animate-orbit">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
        <circle cx="12" cy="3" r="3" fill="currentColor" />
      </svg>
    </span>
  );
}
