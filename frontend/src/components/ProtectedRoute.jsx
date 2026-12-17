import { Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../state/AuthContext.jsx";

export default function ProtectedRoute({ roles, children }) {
  const { loading, isAuthed, user } = useAuth();
  const location = useLocation();
  const allowed = !roles?.length || roles.includes(user?.role);
  useEffect(() => {
    if (!loading && !isAuthed) toast.error("Sign in to access that page.");
    else if (!loading && isAuthed && !allowed) toast.error("You do not have access to that page.");
  }, [loading, isAuthed, allowed, location.pathname]);
  if (loading) return null;
  if (!isAuthed) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  if (!allowed) return <Navigate to="/dashboard" replace state={{ message: "You do not have access to that page." }} />;
  return children;
}

