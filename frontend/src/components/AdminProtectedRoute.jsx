import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "../utils/api.js";
import { AdminSessionProvider } from "../state/AdminSessionContext.jsx";
import { Skeleton } from "./ui/index.jsx";

export default function AdminProtectedRoute({ loginPath, children }) {
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    let active = true;
    api.get("/admin-auth/me").then(({ data }) => {
      if (active && data.user?.role === "admin") {
        setSession({
          user: data.user,
          logout: async () => {
            try {
              await api.post("/admin-auth/logout");
              if (active) setSession(null);
              return true;
            } catch {
              return false;
            }
          },
        });
      } else if (active) setSession(null);
    }).catch(() => {
      if (active) setSession(null);
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [location.pathname, loginPath]);
  if (checking) return <div className="mx-auto max-w-xl space-y-3 p-8" aria-label="Verifying admin session"><Skeleton className="h-8 w-1/2" /><Skeleton className="h-48 w-full" /></div>;
  if (!session) return <Navigate to={loginPath} replace state={{ message: "Admin sign-in is required." }} />;
  return <AdminSessionProvider value={session}>{children}</AdminSessionProvider>;
}
