import { Link } from "react-router-dom";

export default function EmptyState({ title, message, actionText, actionTo }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{message}</p>
      {actionText && (
        <Link to={actionTo} className="btn btn-primary">{actionText}</Link>
      )}
    </div>
  );
}
