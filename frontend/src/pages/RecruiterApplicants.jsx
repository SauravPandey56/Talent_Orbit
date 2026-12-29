import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import { api, apiErrorMessage } from "../utils/api.js";
import { formatDate, plural, statusLabel } from "../utils/format.js";
import useLoad from "../hooks/useLoad.js";
import useTitle from "../hooks/useTitle.js";
import StageTrack, { STAGES } from "../components/applications/StageTrack.jsx";
import StatusBadge from "../components/applications/StatusBadge.jsx";
import ApplicantSheet, { matchedSkills } from "../components/recruiter/ApplicantSheet.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import { ErrorState, ListSkeleton, PageHeader } from "../components/ui/index.jsx";

const isClosed = (item) => !STAGES.includes(item.status);

export default function RecruiterApplicants() {
  const { jobId } = useParams();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const { data: job } = useLoad(() => api.get(`/jobs/${jobId}`).then((res) => res.data.job).catch(() => null), [jobId]);
  const { data: items, loading, error, reload, setData } = useLoad(() => api.get(`/applications/job/${jobId}`).then((res) => res.data.applications || []), [jobId]);
  useTitle(job ? `Applicants for ${job.title}` : "Applicants");

  const all = items || [];
  const required = job?.requiredSkills || [];
  const tabs = [
    { value: "all", label: "All", count: all.length },
    ...STAGES.map((stage) => ({ value: stage, label: statusLabel(stage), count: all.filter((item) => item.status === stage).length })),
    { value: "closed", label: "Closed", count: all.filter(isClosed).length },
  ];
  const term = search.trim().toLowerCase();
  const shown = all
    .filter((item) => view === "all" || (view === "closed" ? isClosed(item) : item.status === view))
    .filter((item) => !term || [item.candidateId?.name, item.candidateId?.email, item.candidateId?.qualification, ...(item.candidateId?.skills || [])].some((value) => String(value || "").toLowerCase().includes(term)));
  if (sort === "skills") shown.sort((a, b) => matchedSkills(b, required).length - matchedSkills(a, required).length);

  const openId = params.get("application");
  const selected = all.find((item) => item._id === openId) || null;
  const open = (item) => setParams(item ? { application: item._id } : {}, { replace: true });
  const position = selected ? shown.findIndex((item) => item._id === selected._id) : -1;

  return (
    <div className="page py-6 sm:py-8">
      <Link to="/recruiter/jobs" className="btn btn-ghost btn-sm -ml-3 mb-4"><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />My jobs</Link>
      <PageHeader title={job?.title || "Applicants"} description={items ? `${plural(all.length, "applicant")}${required.length ? `. Looking for ${required.join(", ")}` : ""}` : undefined} />
      {all.length > 0 && (
        <>
          <Tabs label="Stage" value={view} onChange={setView} tabs={tabs} />
          <div className="my-4 flex flex-wrap gap-3">
            <div className="relative min-w-0 flex-1 basis-56 sm:max-w-sm">
              <Search size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
              <input type="search" aria-label="Search applicants by name, email or skill" placeholder="Name, email or skill" className="field pl-9" value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
            {required.length > 0 && <select aria-label="Sort applicants" value={sort} onChange={(event) => setSort(event.target.value)} className="field w-auto"><option value="newest">Newest first</option><option value="skills">Most matching skills</option></select>}
          </div>
        </>
      )}
      <div className="panel overflow-hidden">
        {loading && !items ? <ListSkeleton label="Loading applicants" />
          : error ? <ErrorState title="Applicants could not be loaded" description={apiErrorMessage(error)} onRetry={reload} />
            : !all.length ? <EmptyState title="No applicants yet" description="They appear here as soon as someone applies." actionLabel="Back to my jobs" to="/recruiter/jobs" />
              : !shown.length ? <EmptyState title="No applicants match" description="Try another stage or a shorter search." actionLabel="Show all applicants" onAction={() => { setView("all"); setSearch(""); }} />
                : (
                  <table className="data-table">
                    <thead><tr><th scope="col">Candidate</th>{required.length > 0 && <th scope="col">Skills matched</th>}<th scope="col">Stage</th><th scope="col">Applied</th></tr></thead>
                    <tbody>
                      {shown.map((item) => {
                        const matched = matchedSkills(item, required);
                        return (
                          <tr key={item._id} className="relative">
                            <td className="cell-main">
                              <div className="flex items-center gap-3">
                                <Avatar name={item.candidateId?.name} fileId={item.candidateId?.avatarFileId} />
                                <div className="min-w-0">
                                  <button type="button" onClick={() => open(item)} className="text-left font-medium text-ink after:absolute after:inset-0 hover:text-accent">{item.candidateId?.name || "Deleted account"}</button>
                                  <p className="truncate text-ink-3">{item.candidateId?.qualification || item.candidateId?.email}</p>
                                </div>
                              </div>
                            </td>
                            {required.length > 0 && <td data-label="Skills matched"><span className="tabular">{matched.length} of {required.length}</span></td>}
                            <td data-label="Stage"><span className="inline-flex flex-wrap items-center justify-end gap-x-4 gap-y-1 md:justify-start"><StageTrack compact status={item.status} history={item.statusHistory} /><StatusBadge status={item.status} /></span></td>
                            <td data-label="Applied" className="whitespace-nowrap">{formatDate(item.appliedDate)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
      </div>
      <ApplicantSheet
        application={selected}
        required={required}
        onClose={() => open(null)}
        onPrevious={position > 0 ? () => open(shown[position - 1]) : undefined}
        onNext={position >= 0 && position < shown.length - 1 ? () => open(shown[position + 1]) : undefined}
        onReload={reload}
        onUpdated={(updated) => setData((current) => current.map((item) => (item._id === updated._id ? { ...item, status: updated.status, statusHistory: updated.statusHistory } : item)))}
      />
    </div>
  );
}
