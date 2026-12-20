import { formatCurrency } from "../utils/format.js";

export default function BudgetProgressBar({ label, spent, limit }) {
  const pct = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
  const tone = pct >= 100 ? "danger" : pct >= 80 ? "warn" : "";
  const remaining = limit - spent;
  return (
    <div className="progress-item">
      <div className="progress-head">
        <span className="name">{label}</span>
        <span>{formatCurrency(spent)} / {formatCurrency(limit)}</span>
      </div>
      <div className="progress-track" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className={`progress-fill ${tone}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <div className="progress-meta">
        {remaining >= 0
          ? `${formatCurrency(remaining)} left (${pct.toFixed(0)}% used)`
          : `Over budget by ${formatCurrency(-remaining)}`}
      </div>
    </div>
  );
}
