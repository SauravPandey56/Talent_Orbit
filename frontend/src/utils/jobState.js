/** One reading of a job's status and isActive fields, shared by the recruiter and admin lists. */
export const JOB_STATES = {
  open: { label: "Open", tone: "good" },
  draft: { label: "Draft", tone: "warn" },
  closed: { label: "Closed", tone: "neutral" },
  filled: { label: "Filled", tone: "neutral" },
};

export function jobState(job) {
  if (job.status === "filled" || job.status === "closed") return job.status;
  if (job.status === "draft" || !job.isActive) return "draft";
  return job.expiresAt && new Date(job.expiresAt) < new Date() ? "closed" : "open";
}
