import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Layout from "./Layout.jsx";
import Loading from "./Loading.jsx";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading full text="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace />;
  return <Layout />;
}
