import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../state/AuthContext.jsx";
import { api, apiErrorMessage } from "../../utils/api.js";
import { EMAIL_INVALID_MESSAGE, isValidEmail } from "../../utils/validation.js";
import { Button, Input, Textarea } from "../ui/index.jsx";

export default function ContactSection() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", message: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })) });

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!isValidEmail(form.email)) next.email = EMAIL_INVALID_MESSAGE;
    if (!form.message.trim()) next.message = "Write a message first.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await api.post("/feedback", { name: form.name.trim(), email: form.email.trim(), message: form.message.trim() });
      toast.success("Message sent");
      setForm((current) => ({ ...current, message: "" }));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Your message could not be sent"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-20">
      <div className="page grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 className="text-title">Tell us what is not working</h2>
          <p className="mt-3 max-w-md leading-7 text-ink-2">Questions, problems and requests go to the TalentOrbit team. Include the page or job title if it is about one.</p>
        </div>
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" autoComplete="name" maxLength={120} {...bind("name")} />
          <Input label="Email" type="email" autoComplete="email" {...bind("email")} />
          <Textarea label="Message" rows={5} maxLength={8000} wrapperClassName="sm:col-span-2" {...bind("message")} />
          <Button type="submit" size="lg" busy={busy} className="justify-self-start">Send message</Button>
        </form>
      </div>
    </section>
  );
}
