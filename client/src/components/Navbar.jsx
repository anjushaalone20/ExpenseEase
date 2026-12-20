import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <header className="navbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Open menu">☰</button>
      <div className="nav-user">
        <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
        <span className="uname">{user?.name}</span>
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>Log out</button>
      </div>
    </header>
  );
}
