import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../utils/api.js";
import { adminPaths } from "../routing/adminPaths.js";
import { adminLoginFailureMessage, classifyAdminLoginFailure } from "../services/adminLoginDiagnostics.js";
import AuthShell from "../components/AuthShell.jsx";
import Logo from "../components/Logo.jsx";
import { Button, Input } from "../components/ui/index.jsx";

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
      if (res.data.user?.role !== "admin") throw new Error("Admin authentication failed");
      toast.success("Signed in as admin");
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
    <div className="grid min-h-dvh content-center">
      <div className="page max-w-md"><Logo /></div>
      <AuthShell title="Admin Panel Login" description="Separate from job seeker and recruiter accounts">
        <form className="grid gap-5" onSubmit={submit}>
          <Input id="admin-username" label="Username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
          <Input id="admin-password" label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" size="lg" busy={busy}>Sign in as admin</Button>
        </form>
      </AuthShell>
    </div>
  );
}
