import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { memo } from "react";
import { motion } from "framer-motion";
import { SuccessButton } from "../motion/InteractionPrimitives.jsx";
import { MOTION } from "../motion/motionTokens.js";

function workModeLabel(mode) {
  if (mode === "remote") return "Remote";
  if (mode === "hybrid") return "Hybrid";
  return "On-site";
}

function JobCard({ job, saved, onToggleSave, showSave, saveStatus = "idle" }) {
  const company = job.recruiterId?.company?.name || job.recruiterId?.name || "Company details unavailable";
  const matchedSkills = Array.isArray(job.matchedSkills) ? job.matchedSkills : [];
  const requiredSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  const missingSkills = requiredSkills.filter((skill) => !matchedSkills.some((matched) => matched.toLowerCase() === skill.toLowerCase()));

  return (
    <motion.article layoutId={`job-${job._id}`} transition={{ layout: { duration: MOTION.page, ease: MOTION.ease } }} className="press-feedback border-b border-[var(--border-subtle)] py-5 transition-colors hover:border-[var(--color-emerald)]/50">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/jobs/${job._id}`} className="font-display text-xl font-semibold leading-tight text-[var(--text-main)] hover:text-[var(--color-emerald)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-emerald)]">
            {job.title}
          </Link>
          <p className="mt-1 truncate text-sm text-[var(--text-muted)]">{company} <span aria-hidden="true">·</span> {job.location || "Location not specified"}</p>
        </div>
        {showSave && <SuccessButton type="button" aria-label={saved ? "Remove from saved" : "Save job"} disabled={saveStatus === "pending"} status={saveStatus} onClick={() => onToggleSave?.(job._id, saved)} className="rounded-md p-2 text-[var(--text-muted)] transition-colors hover:text-[var(--color-emerald)]"><Bookmark className={`bookmark-icon h-5 w-5 ${saved ? "is-saved fill-current text-[var(--color-emerald)]" : ""}`} /></SuccessButton>}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-main)]">
        <span>{job.salaryMin || job.salaryMax ? `₹${job.salaryMin || 0}–${job.salaryMax || "—"} LPA` : "Salary not listed"}</span>
        <span aria-hidden="true" className="text-[var(--text-muted)]">·</span><span className="capitalize">{job.jobType || "Type not specified"}</span>
        <span aria-hidden="true" className="text-[var(--text-muted)]">·</span><span>{job.openings ?? 1} openings</span>
        {Number.isFinite(Number(job.matchPercent)) && <span className="font-semibold text-[var(--color-emerald)]">{job.matchPercent}% match</span>}
      </div>
      {matchedSkills.length > 0 && <div className="mt-3 rounded-lg bg-[var(--color-ivory)] p-3 text-xs text-[var(--text-main)] dark:bg-slate-800/60 motion-safe:animate-[chip-fade-in_180ms_ease-out_both]">
        <p><span className="font-semibold text-[var(--color-emerald)]">Matched:</span> {matchedSkills.join(", ")}</p>
        {missingSkills.length > 0 && <p className="mt-1"><span className="font-semibold text-[var(--text-muted)]">Skills to develop:</span> {missingSkills.join(", ")}</p>}
      </div>}
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-[var(--text-muted)]">{job.experienceLevel ? `${job.experienceLevel} years experience` : "Experience not specified"} <span aria-hidden="true">·</span> {workModeLabel(job.workMode)}</span>
        <Link to={`/jobs/${job._id}`} className="shrink-0 text-sm font-semibold text-[var(--color-emerald)] hover:underline">View role</Link>
      </div>
    </motion.article>
  );
}

export default memo(JobCard);
