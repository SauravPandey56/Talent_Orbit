import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api, apiErrorMessage } from "../utils/api.js";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import ApplicationCard, { isActive } from "../components/applications/ApplicationCard.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import { ConfirmDialog, ErrorState, ListSkeleton, PageHeader } from "../components/ui/index.jsx";

export default function CandidateApplications() {
  useTitle("My applications");
  const [view, setView] = useState("active");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data: applications, loading, error, reload, setData } = useLoad(() => api.get("/applications/me").then((res) => res.data.applications || []));

  const withdraw = async () => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/applications/${target._id}/withdraw`);
      setData((items) => items.map((item) => item._id === target._id ? { ...item, status: data.application.status, statusHistory: data.application.statusHistory } : item));
      toast.success("Application withdrawn");
      setTarget(null);
    } catch (withdrawError) {
      toast.error(apiErrorMessage(withdrawError, "The application could not be withdrawn"));
    } finally {
      setBusy(false);
    }
  };

  const items = applications || [];
  const active = items.filter(isActive);
  const closed = items.filter((item) => !isActive(item));
  const shown = view === "active" ? active : closed;

  return (
    <div className="page py-8 sm:py-10">
      <PageHeader title="My applications" />
      {loading && !applications ? <div className="panel"><ListSkeleton label="Loading applications" /></div>
        : error ? <div className="panel"><ErrorState title="Your applications could not be loaded" description={apiErrorMessage(error)} onRetry={reload} /></div>
          : !items.length ? <div className="panel"><EmptyState title="No applications yet" description="Apply for a job and its progress is plotted here, from sent to decided." actionLabel="Find jobs" to="/jobs" /></div>
            : (
              <>
                <Tabs label="Application status" value={view} onChange={setView} tabs={[{ value: "active", label: "In progress", count: active.length }, { value: "closed", label: "Decided", count: closed.length }]} />
                <div className="mt-5 grid gap-4">
                  {shown.map((item) => <ApplicationCard key={item._id} application={item} onWithdraw={setTarget} />)}
                  {!shown.length && <p className="py-6 text-ink-2">{view === "active" ? <>Nothing in progress. <Link to="/jobs" className="link">Find jobs</Link></> : "No decisions yet"}</p>}
                </div>
              </>
            )}
      <ConfirmDialog open={Boolean(target)} title="Withdraw this application?" confirmLabel="Withdraw application" busy={busy} onCancel={() => setTarget(null)} onConfirm={withdraw}>
        The recruiter for {target?.jobId?.title || "this job"} will see that you withdrew. You cannot apply for the same job again.
      </ConfirmDialog>
    </div>
  );
}
