import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";
import { apiErrorMessage } from "../utils/api.js";
import { CATEGORIES } from "../utils/format.js";
import { EMAIL_INVALID_MESSAGE, isStrongPassword, isValidEmail, PASSWORD_POLICY_MESSAGE } from "../utils/validation.js";
import useTitle from "../hooks/useTitle.js";
import AuthShell from "../components/AuthShell.jsx";
import PasswordInput from "../components/ui/PasswordInput.jsx";
import { Button, Input, Textarea } from "../components/ui/index.jsx";

const ROLES = [
  { value: "candidate", label: "Find a job", detail: "Apply and track applications" },
  { value: "recruiter", label: "Hire people", detail: "Post jobs and review applicants" },
];

const NEXT_STEPS = {
  candidate: ["Add your resume once. Every application uses it.", "Jobs that match your skills appear on your dashboard.", "Each application shows its stage, with any note the recruiter leaves."],
  recruiter: ["An admin checks your company before your first job goes live.", "You will see the review status on your dashboard.", "Once approved, post roles and review applicants in one place."],
};

export default function Register() {
  useTitle("Create account");
  const { register, isAuthed } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get("intent")?.toLowerCase() === "recruiter" ? "recruiter" : "candidate");
  const [form, setForm] = useState({ name: "", email: "", password: "", skills: "", qualification: "", preferredCategory: "", companyName: "", companyDescription: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const isCandidate = role === "candidate";
  const destination = (isCandidate && state?.from) || "/dashboard";
  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })) });

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Enter your name, 2 letters or more.";
    if (!isValidEmail(form.email)) next.email = EMAIL_INVALID_MESSAGE;
    if (!isStrongPassword(form.password)) next.password = PASSWORD_POLICY_MESSAGE;
    if (!isCandidate && !form.companyName.trim()) next.companyName = "Enter your company name.";
    setErrors(next);
    if (Object.keys(next).length) {
      event.currentTarget.elements.namedItem(Object.keys(next)[0])?.focus();
      return;
    }
    const { name, email, password, skills, qualification, preferredCategory, companyName, companyDescription } = form;
    setBusy(true);
    try {
      await register({ role, name, email: email.trim(), password, ...(isCandidate ? { skills, qualification, preferredCategory } : { companyName, companyDescription }) });
      navigate(destination, { replace: true });
    } catch (error) {
      setErrors({ form: apiErrorMessage(error) });
      setBusy(false);
    }
  };

  if (isAuthed && !busy) return <Navigate to="/dashboard" replace />;

  return (
    <AuthShell
      title="Create your account"
      footer={<>Already registered? <Link to="/login" state={state} className="link">Sign in</Link></>}
      aside={(
        <div className="rounded-2xl bg-plate p-8 text-plate-ink">
          <h2 className="text-section">What happens next</h2>
          <ol className="mt-6">
            {NEXT_STEPS[role].map((step, index) => (
              <li key={step} className="relative flex gap-4 pb-6 leading-7 last:pb-0">
                {index < 2 && <span aria-hidden="true" className="absolute left-[5px] top-4 h-full w-[1.5px] bg-plate-accent/40" />}
                <span aria-hidden="true" className="relative mt-2 h-3 w-3 shrink-0 rounded-full bg-plate-accent" />{step}
              </li>
            ))}
          </ol>
        </div>
      )}
    >
      <form className="grid gap-5" onSubmit={submit} noValidate>
        {errors.form && <p role="alert" className="rounded-lg bg-bad-soft px-4 py-3 text-sm text-bad">{errors.form}</p>}
        <fieldset>
          <legend className="field-label">I want to</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-3">
            {ROLES.map(({ value, label, detail }) => (
              <label key={value} className="flex cursor-pointer gap-3 rounded-lg border border-field bg-surface p-3 transition-colors hover:border-ink-2 has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
                <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="check mt-0.5 shrink-0" />
                <span><span className="block text-sm font-medium">{label}</span><span className="mt-0.5 block text-sm leading-5 text-ink-2">{detail}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <Input label="Full name" autoComplete="name" maxLength={80} {...bind("name")} />
        <Input label="Email" type="email" autoComplete="email" {...bind("email")} />
        <PasswordInput label="Password" autoComplete="new-password" hint="8 or more characters with upper case, lower case and a symbol" {...bind("password")} />
        {isCandidate ? (
          <>
            <Input label="Skills (optional)" hint="Separate with commas" placeholder="React, Node.js, SQL" {...bind("skills")} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Qualification (optional)" placeholder="B.Tech" {...bind("qualification")} />
              <Input label="Preferred field (optional)" list="register-categories" {...bind("preferredCategory")} />
              <datalist id="register-categories">{CATEGORIES.map((name) => <option key={name} value={name} />)}</datalist>
            </div>
          </>
        ) : (
          <>
            <Input label="Company name" autoComplete="organization" {...bind("companyName")} />
            <Textarea label="What the company does (optional)" hint="Applicants see this, and it speeds up the review" rows={3} {...bind("companyDescription")} />
          </>
        )}
        <Button type="submit" size="lg" busy={busy}>Create account</Button>
      </form>
    </AuthShell>
  );
}
