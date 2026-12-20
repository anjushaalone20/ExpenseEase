import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "./Loading.jsx";

// Login / register pages: logged-in users are sent to the dashboard
export default function PublicRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading full />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
