export default function Loading({ text = "Loading...", full = false }) {
  return (
    <div className={`loading ${full ? "full" : ""}`} role="status">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
}
