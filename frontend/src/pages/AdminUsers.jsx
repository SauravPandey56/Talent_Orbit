import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Ban, ClipboardList, Flag, KeyRound, Pencil, Search, Trash2 } from "lucide-react";
import AdminTable, { RowMenu } from "../components/admin/AdminTable.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import PasswordInput from "../components/ui/PasswordInput.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import { Badge, Button, Input, Modal, PageHeader, Pagination } from "../components/ui/index.jsx";
import useAdminAction from "../hooks/useAdminAction.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { adminPaths } from "../routing/adminPaths.js";
import { api } from "../utils/api.js";
import { formatDate, plural } from "../utils/format.js";
import { EMAIL_INVALID_MESSAGE, isValidEmail } from "../utils/validation.js";

const ROLES = { candidate: "Job seeker", recruiter: "Recruiter", admin: "Admin" };
const ROLE_TABS = [{ value: "", label: "Everyone" }, { value: "candidate", label: "Job seekers" }, { value: "recruiter", label: "Recruiters" }, { value: "admin", label: "Admins" }];

function EditUserDialog({ user, busy, onClose, onSave }) {
  const [form, setForm] = useState({ name: "", email: "" });
  const [errors, setErrors] = useState({});
  useEffect(() => { if (user) { setForm({ name: user.name || "", email: user.email || "" }); setErrors({}); } }, [user]);
  const submit = (event) => {
    event.preventDefault();
    const next = { ...(form.name.trim() ? {} : { name: "Enter a name." }), ...(isValidEmail(form.email) ? {} : { email: EMAIL_INVALID_MESSAGE }) };
    setErrors(next);
    if (!Object.keys(next).length) onSave({ name: form.name.trim(), email: form.email.trim() });
  };
  return (
    <Modal open={Boolean(user)} title="Edit account" onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <Input label="Name" maxLength={80} value={form.name} error={errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <Input label="Email" type="email" hint="They sign in with this address" value={form.email} error={errors.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <div className="flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" busy={busy}>Save account</Button></div>
      </form>
    </Modal>
  );
}

function PasswordDialog({ user, busy, onClose, onSave }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { setPassword(""); setError(""); }, [user]);
  const submit = (event) => {
    event.preventDefault();
    if (password.length < 8) { setError("Use at least 8 characters."); return; }
    onSave(password);
  };
  return (
    <Modal open={Boolean(user)} title="Set a new password" onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <PasswordInput label="New password" autoComplete="new-password" hint="The old password stops working. No email is sent, so pass this on yourself." value={password} error={error} onChange={(event) => setPassword(event.target.value)} />
        <div className="flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" busy={busy}>Set password</Button></div>
      </form>
    </Modal>
  );
}

export default function AdminUsers() {
  useTitle("Users");
  const [params, setParams] = useSearchParams();
  const role = ROLES[params.get("role")] ? params.get("role") : "";
  const search = params.get("search") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [term, setTerm] = useState(search);
  useEffect(() => setTerm(search), [search]);
  const [editing, setEditing] = useState(null);
  const [resetting, setResetting] = useState(null);
  const { data, loading, error, reload } = useLoad(() => api.get("/admin/users", { params: { role, search, page, limit: 25 } }).then((res) => res.data), [role, search, page]);
  const { run, ask, busy, dialog } = useAdminAction(reload);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    if (!("page" in changes)) next.delete("page");
    for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const menu = (user) => {
    const url = `/admin/users/${user._id}`;
    const isAdmin = user.role === "admin";
    return [
      { label: "Edit account", icon: Pencil, onSelect: () => setEditing(user) },
      { label: "Set new password", icon: KeyRound, onSelect: () => setResetting(user) },
      !isAdmin && { label: "View applications", icon: ClipboardList, to: `${adminPaths.base}/applications?${user.role === "recruiter" ? "recruiterId" : "candidateId"}=${user._id}` },
      !isAdmin && { label: user.moderationFlagged ? "Clear flag" : "Flag for review", icon: Flag, onSelect: () => run(() => api.post(`${url}/${user.moderationFlagged ? "unflag" : "flag"}`), user.moderationFlagged ? "Flag cleared" : "User flagged") },
      "divider",
      user.isBlocked
        ? { label: "Unblock", icon: Ban, onSelect: () => run(() => api.post(`${url}/unblock`), "User unblocked") }
        : { label: "Block", icon: Ban, tone: "danger", onSelect: () => ask({ title: `Block ${user.name}?`, body: "They will not be able to sign in until you unblock them. Nothing is deleted.", confirmLabel: "Block user", success: "User blocked", action: () => api.post(`${url}/block`) }) },
      { label: "Delete account", icon: Trash2, tone: "danger", onSelect: () => ask({ title: `Delete ${user.name}?`, body: user.role === "recruiter" ? "This removes the account and closes their open jobs. It cannot be undone." : "This removes the account and all of its applications. It cannot be undone.", confirmLabel: "Delete account", success: "Account deleted", action: () => api.delete(url) }) },
    ];
  };

  return (
    <>
      <PageHeader title="Users" description={data && plural(data.total, role ? ROLES[role].toLowerCase() : "account")} />
      <Tabs label="Role" value={role} onChange={(value) => update({ role: value })} tabs={ROLE_TABS} />
      <form role="search" onSubmit={(event) => { event.preventDefault(); update({ search: term.trim() }); }} className="my-4 flex max-w-md gap-2">
        <div className="relative flex-1"><Search size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input type="search" aria-label="Search by name or email" placeholder="Name or email" className="field pl-9" value={term} onChange={(event) => setTerm(event.target.value)} /></div>
        <Button type="submit" variant="secondary">Search</Button>
      </form>
      <AdminTable label="users" rows={data?.users} loading={loading} error={error} onRetry={reload} empty={{ title: "No accounts match", description: "Try another role or a shorter search.", actionLabel: "Clear search", onAction: () => setParams({}) }} columns={[
        { label: "Name", main: true, render: (user) => <div className="flex items-center gap-3"><Avatar name={user.name} fileId={user.avatarFileId} /><div className="min-w-0"><p className="font-medium text-ink">{user.name}</p><p className="truncate text-ink-3">{user.email}</p></div></div> },
        { label: "Role", render: (user) => ROLES[user.role] || user.role },
        { label: "Status", render: (user) => <span className="inline-flex flex-wrap justify-end gap-x-4 md:justify-start">{user.isBlocked ? <Badge tone="bad">Blocked</Badge> : <Badge tone="good">Active</Badge>}{user.moderationFlagged && <Badge tone="warn">Flagged</Badge>}</span> },
        { label: "Joined", className: "whitespace-nowrap", render: (user) => formatDate(user.createdAt) },
        { label: "Actions", menu: true, render: (user) => <RowMenu label={`Actions for ${user.name}`} items={menu(user)} /> },
      ]} />
      <div className="mt-6"><Pagination page={page} totalPages={data?.pages} onPageChange={(next) => update({ page: String(next) })} /></div>
      <EditUserDialog user={editing} busy={busy} onClose={() => setEditing(null)} onSave={async (body) => { if (await run(() => api.put(`/admin/users/${editing._id}`, body), "Account updated")) setEditing(null); }} />
      <PasswordDialog user={resetting} busy={busy} onClose={() => setResetting(null)} onSave={async (password) => { if (await run(() => api.post(`/admin/users/${resetting._id}/reset-password`, { password }), "Password changed")) setResetting(null); }} />
      {dialog}
    </>
  );
}
