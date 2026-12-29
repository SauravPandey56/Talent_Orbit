import { useState } from "react";
import toast from "react-hot-toast";
import { api, apiErrorMessage } from "../utils/api.js";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import JobCard from "../components/jobs/JobCard.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { ErrorState, ListSkeleton, PageHeader } from "../components/ui/index.jsx";

export default function CandidateSavedJobs() {
  useTitle("Saved jobs");
  const [pendingId, setPendingId] = useState(null);
  const { data: jobs, loading, error, reload, setData } = useLoad(() => api.get("/users/me/saved-jobs").then((res) => res.data.jobs || []));

  const remove = async (id) => {
    setPendingId(String(id));
    try {
      await api.delete(`/users/me/saved-jobs/${id}`);
      setData((items) => items.filter((job) => job._id !== id));
      toast.success("Removed from saved jobs");
    } catch (removeError) {
      toast.error(apiErrorMessage(removeError, "Could not remove this job"));
    } finally {
      setPendingId(null);
    }
  };
  const save = { canSave: true, saved: new Set((jobs || []).map((job) => String(job._id))), pendingId, toggle: remove };

  return (
    <div className="page py-8 sm:py-10">
      <PageHeader title="Saved jobs" />
      <div className="panel overflow-hidden">
        {loading && !jobs ? <ListSkeleton label="Loading saved jobs" />
          : error ? <ErrorState title="Saved jobs could not be loaded" description={apiErrorMessage(error)} onRetry={reload} />
            : jobs.length ? <div className="divide-y divide-line">{jobs.map((job) => <JobCard key={job._id} job={job} save={save} />)}</div>
              : <EmptyState title="No saved jobs yet" description="Use the bookmark on any job to keep it here while you decide." actionLabel="Find jobs" to="/jobs" />}
      </div>
    </div>
  );
}
