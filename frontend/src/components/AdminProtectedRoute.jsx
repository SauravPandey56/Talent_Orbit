import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "../utils/api.js";
import { AdminSessionProvider } from "../state/AdminSessionContext.jsx";
import { Skeleton } from "./ui/index.jsx";

const TOKEN_KEY = "jp_admin_token";
const USER_KEY = "jp_admin_user";

export default function AdminProtectedRoute({ loginPath, children }) {
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    let active = true;
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setChecking(false); return () => { active = false; }; }
    api.get("/admin-auth/me").then(({ data }) => {
      if (active) {
        const user = data.user;
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        setSession({ token, user, logout: () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); window.location.assign(loginPath); } });
      }
    }).catch(() => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [location.pathname, loginPath]);
  if (checking) return <div className="mx-auto max-w-xl space-y-3 p-8" aria-label="Verifying admin session"><Skeleton className="h-8 w-1/2" /><Skeleton className="h-48 w-full" /></div>;
  if (!session) return <Navigate to={loginPath} replace state={{ message: "Admin sign-in is required." }} />;
  return <AdminSessionProvider value={session}>{children}</AdminSessionProvider>;
}
