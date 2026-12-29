import { useSearchParams } from "react-router-dom";
import AdminTable from "../components/admin/AdminTable.jsx";
import { Badge, PageHeader, Pagination } from "../components/ui/index.jsx";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import { api } from "../utils/api.js";
import { formatDateTime, sentence } from "../utils/format.js";

const NAMED = {
  "admin.login.success": "Signed in",
  "admin.login.failure": "Failed sign-in",
  "admin.login.rate_limited": "Sign-in blocked after too many attempts",
  "admin.login.ip_denied": "Sign-in refused from this network",
  "admin.logout": "Signed out",
};
const ROUTES = [
  [/^PUT .*\/users\/[^/]+$/, "Edited an account"],
  [/^DELETE .*\/users\/[^/]+$/, "Deleted an account"],
  [/\/users\/[^/]+\/reset-password$/, "Set a new password"],
  [/\/users\/[^/]+\/unblock$/, "Unblocked a user"],
  [/\/users\/[^/]+\/block$/, "Blocked a user"],
  [/\/users\/[^/]+\/unflag$/, "Cleared a user flag"],
  [/\/users\/[^/]+\/flag$/, "Flagged a user"],
  [/\/(verification|verify-recruiter)$/, "Reviewed a recruiter"],
  [/\/jobs\/[^/]+\/remove$/, "Took down a job"],
  [/\/jobs\/[^/]+\/delete$/, "Deleted a job"],
  [/\/jobs\/[^/]+\/unflag$/, "Cleared a job flag"],
  [/\/jobs\/[^/]+\/flag$/, "Flagged a job"],
  [/\/feedback\/[^/]+\/resolve$/, "Resolved feedback"],
  [/^DELETE .*\/feedback\/[^/]+$/, "Deleted feedback"],
];

export function describeAction({ action, method, path }) {
  const request = `${method} ${String(path || "").split("?")[0]}`;
  return NAMED[action] || ROUTES.find(([pattern]) => pattern.test(request))?.[1] || sentence(action);
}

export default function AdminActivityLogs() {
  useTitle("Activity log");
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const { data, loading, error, reload } = useLoad(() => api.get("/admin/audit-logs", { params: { page, limit: 50 } }).then((res) => res.data), [page]);
  return (
    <>
      <PageHeader title="Activity log" description="Admin sign-ins and every change made from this panel" />
      <AdminTable label="activity" rows={data?.logs} loading={loading} error={error} onRetry={reload} empty={{ title: "Nothing recorded yet" }} columns={[
        { label: "Action", main: true, render: (log) => <><p className="font-medium text-ink">{describeAction(log)}</p>{log.targetId && <p className="text-ink-3">Record {log.targetId}</p>}</> },
        { label: "Result", render: (log) => <Badge tone={log.success ? "good" : "bad"}>{log.success ? "Done" : "Failed"}</Badge> },
        { label: "By", render: (log) => log.actorId?.name || "Not signed in" },
        { label: "Network address", render: (log) => log.ip || "Not recorded" },
        { label: "Time", className: "whitespace-nowrap", render: (log) => formatDateTime(log.createdAt) },
      ]} />
      <div className="mt-6"><Pagination page={page} totalPages={data?.pages} onPageChange={(next) => setParams({ page: String(next) })} /></div>
    </>
  );
}
