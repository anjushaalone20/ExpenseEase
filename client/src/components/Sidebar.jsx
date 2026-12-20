import { NavLink, Link } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: "▦" },
  { to: "/transactions", label: "Transactions", icon: "≡", end: true },
  { to: "/transactions/new", label: "Add transaction", icon: "+" },
  { to: "/budget", label: "Budget", icon: "◔" },
  { to: "/analytics", label: "Analytics", icon: "▲" },
  { to: "/profile", label: "Profile", icon: "●" },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link to="/dashboard" className="brand" onClick={onClose}>
          <span className="brand-mark">E</span> ExpenseEase
        </Link>
        <nav className="nav-list">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end || l.to === "/transactions/new"}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <span aria-hidden="true">{l.icon}</span> {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">ExpenseEase v1.0</div>
      </aside>
      <div className={`backdrop ${open ? "show" : ""}`} onClick={onClose} />
    </>
  );
}
