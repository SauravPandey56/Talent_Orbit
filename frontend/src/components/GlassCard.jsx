export default function GlassCard({ className = "", children }) {
  return (
    <div className={`card-surface ${className}`}>
      {children}
    </div>
  );
}
