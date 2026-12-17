import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";
import toast from "react-hot-toast";
import { api } from "../utils/api.js";
import { adminPaths } from "../routing/adminPaths.js";
import { adminLoginFailureMessage, classifyAdminLoginFailure } from "../services/adminLoginDiagnostics.js";

export default function AdminLogin() {
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post("/admin-auth/login", { username, password });
      localStorage.setItem("jp_admin_token", res.data.token);
      localStorage.setItem("jp_admin_user", JSON.stringify(res.data.user));
      toast.success("Admin authenticated");
      nav(adminPaths.base);
    } catch (err) {
      const category = await classifyAdminLoginFailure(err, api.defaults.baseURL);
      if (import.meta.env.DEV) {
        console.error("[admin-login] request failed", {
          category,
          status: err?.response?.status,
          code: err?.code,
        });
      }
      toast.error(adminLoginFailureMessage(category));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <GlassCard className="p-6">
        <h2 className="text-xl font-semibold text-[var(--text-main)]">Admin Panel Login</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          This page is separate from regular user login.
        </p>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <div>
            <label htmlFor="admin-username" className="text-sm font-medium text-[var(--text-main)]">Username</label>
            <input
              id="admin-username"
              className="input-field mt-1"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="text-sm font-medium text-[var(--text-main)]">Password</label>
            <input
              id="admin-password"
              className="input-field mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
            />
          </div>
          <button
            disabled={busy}
            className="btn-primary mt-2"
          >
            {busy ? "Signing in..." : "Sign in as admin"}
          </button>
        </form>
      </GlassCard>
    </div>
  );
}

