import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";
import { apiErrorMessage } from "../utils/api.js";
import { EMAIL_INVALID_MESSAGE, isValidEmail } from "../utils/validation.js";
import useTitle from "../hooks/useTitle.js";
import AuthShell from "../components/AuthShell.jsx";
import PasswordInput from "../components/ui/PasswordInput.jsx";
import { Button, Input } from "../components/ui/index.jsx";

export default function Login() {
  useTitle("Sign in");
  const { login, isAuthed } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const destination = state?.from || "/dashboard";

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!isValidEmail(email)) next.email = EMAIL_INVALID_MESSAGE;
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await login({ email: email.trim(), password });
      navigate(destination, { replace: true });
    } catch (error) {
      setErrors({ form: apiErrorMessage(error) });
      setBusy(false);
    }
  };

  if (isAuthed && !busy) return <Navigate to={destination} replace />;

  return (
    <AuthShell title="Sign in" footer={<>New to TalentOrbit? <Link to="/register" state={state} className="link">Create an account</Link></>}>
      <form className="grid gap-5" onSubmit={submit} noValidate>
        {errors.form && <p role="alert" className="rounded-lg bg-bad-soft px-4 py-3 text-sm text-bad">{errors.form}</p>}
        <Input name="email" label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(event) => setEmail(event.target.value)} />
        <PasswordInput name="password" label="Password" autoComplete="current-password" value={password} error={errors.password} onChange={(event) => setPassword(event.target.value)} />
        <Button type="submit" size="lg" busy={busy}>Sign in</Button>
      </form>
    </AuthShell>
  );
}
