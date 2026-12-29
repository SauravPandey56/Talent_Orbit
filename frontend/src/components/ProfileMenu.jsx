import { Bell, Bookmark, Briefcase, LayoutDashboard, LogOut, Route, Settings, User } from "lucide-react";
import { useAuth } from "../state/AuthContext.jsx";
import Avatar from "./ui/Avatar.jsx";
import Menu from "./ui/Menu.jsx";

const ROLE_LABELS = { candidate: "Candidate", recruiter: "Recruiter", admin: "Admin" };

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const isCandidate = user.role === "candidate";
  const avatar = <Avatar name={user.name} fileId={user.avatarFileId} size="h-9 w-9" />;

  return (
    <Menu
      label="Account menu"
      trigger={avatar}
      triggerClassName="grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform active:scale-[0.98]"
      header={(
        <div className="mb-1.5 flex items-center gap-3 border-b border-line px-3 pb-3 pt-2">
          {avatar}
          <div className="min-w-0"><p className="truncate text-sm font-medium text-ink">{user.name}</p><p className="text-sm text-ink-3">{ROLE_LABELS[user.role] || "Member"}</p></div>
        </div>
      )}
      items={[
        { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
        isCandidate && { label: "My applications", to: "/candidate/applications", icon: Route },
        isCandidate && { label: "Saved jobs", to: "/candidate/saved-jobs", icon: Bookmark },
        isCandidate && { label: "Notifications", to: "/candidate/notifications", icon: Bell },
        user.role === "recruiter" && { label: "My jobs", to: "/recruiter/jobs", icon: Briefcase },
        { label: "Profile", to: "/profile", icon: User },
        { label: "Settings", to: "/profile#account", icon: Settings },
        "divider",
        { label: "Sign out", onSelect: logout, icon: LogOut },
      ]}
    />
  );
}
