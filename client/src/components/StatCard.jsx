export default function StatCard({ label, value, hint, variant = "" }) {
  return (
    <div className={`stat-card ${variant}`}>
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}
