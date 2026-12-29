import toast from "react-hot-toast";
import { Button, PageHeader } from "../components/ui/index.jsx";
import useTitle from "../hooks/useTitle.js";
import { useAdminSession } from "../state/AdminSessionContext.jsx";
import { ThemeToggle } from "../theme/ThemeProvider.jsx";

export default function AdminSettings() {
  useTitle("Settings");
  const { user, logout } = useAdminSession();
  // Ending the session makes the route guard return to the sign-in page.
  const signOut = async () => { if (!(await logout())) toast.error("Could not end the admin session. Check the connection and try again."); };
  const rows = [
    { label: "Signed in as", detail: user?.name || "Admin", control: <Button variant="secondary" onClick={signOut}>Sign out</Button> },
    { label: "Appearance", detail: "Light or dark, saved in this browser", control: <ThemeToggle className="btn btn-secondary btn-icon" /> },
    { label: "Admin username, password and access", detail: "Set in the server's environment, so they cannot be changed from the browser" },
  ];
  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" />
      <ul className="border-t border-line">
        {rows.map((row) => <li key={row.label} className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-line py-4"><div><h2 className="font-medium">{row.label}</h2><p className="text-sm text-ink-2">{row.detail}</p></div>{row.control}</li>)}
      </ul>
    </div>
  );
}
