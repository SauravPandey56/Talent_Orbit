import mongoose from "mongoose";
import { Application } from "../models/Application.js";
import { Job } from "../models/Job.js";
import { Notification } from "../models/Notification.js";
import { APPLICATION_STATUS } from "../utils/constants.js";
import { User } from "../models/User.js";
import { storageService } from "../services/storageService.js";

const recruiterTransitions = {
  [APPLICATION_STATUS.APPLIED]: [APPLICATION_STATUS.UNDER_REVIEW, APPLICATION_STATUS.SHORTLISTED, APPLICATION_STATUS.REJECTED, APPLICATION_STATUS.SELECTED],
  [APPLICATION_STATUS.UNDER_REVIEW]: [APPLICATION_STATUS.SHORTLISTED, APPLICATION_STATUS.INTERVIEW, APPLICATION_STATUS.REJECTED, APPLICATION_STATUS.SELECTED],
  [APPLICATION_STATUS.SHORTLISTED]: [APPLICATION_STATUS.INTERVIEW, APPLICATION_STATUS.REJECTED, APPLICATION_STATUS.SELECTED],
  [APPLICATION_STATUS.INTERVIEW]: [APPLICATION_STATUS.SHORTLISTED, APPLICATION_STATUS.REJECTED, APPLICATION_STATUS.SELECTED],
};

export async function applyToJob(req, res) {
  const { jobId } = req.params;
  if (!mongoose.isValidObjectId(jobId)) return res.status(400).json({ message: "Invalid job id" });
  const job = await Job.findById(jobId).lean();
  if (!job || !job.isActive || job.status === "filled" || job.status === "closed" || job.status === "draft" || (job.status && job.status !== "published") || (job.expiresAt && job.expiresAt <= new Date())) {
    return res.status(404).json({ error: { code: "JOB_UNAVAILABLE", message: "Job is no longer accepting applications" } });
  }

  const candidateId = req.user.id;
  const existing = await Application.exists({ candidateId, jobId });
  if (existing) return res.status(409).json({ error: { code: "ALREADY_APPLIED", message: "You have already applied to this job" } });

  if (req.body.coverLetter !== undefined && typeof req.body.coverLetter !== "string") {
    return res.status(400).json({ error: { code: "INVALID_COVER_LETTER", message: "Cover letter must be text" } });
  }
  const coverLetter = typeof req.body.coverLetter === "string" ? req.body.coverLetter.trim() : "";
  if (coverLetter.length > 3000) return res.status(400).json({ error: { code: "INVALID_COVER_LETTER", message: "Cover letter must be 3000 characters or fewer" } });

  const candidate = await User.findById(candidateId).select("resume.fileId").lean();
  const selectedResumeId = req.body.resumeFileId || candidate?.resume?.fileId;
  if (!selectedResumeId) return res.status(400).json({ error: { code: "RESUME_REQUIRED", message: "Upload or choose a resume before applying" } });
  if (!mongoose.isValidObjectId(selectedResumeId)) return res.status(400).json({ error: { code: "INVALID_RESUME", message: "Selected resume is invalid" } });
  const resume = await storageService.getInfo(selectedResumeId);
  if (!resume || resume.metadata?.folder !== "resumes" || String(resume.metadata?.ownerId) !== candidateId) {
    return res.status(400).json({ error: { code: "INVALID_RESUME", message: "Selected resume could not be found" } });
  }

  const application = await Application.create({
    candidate: candidateId,
    job: job._id,
    recruiter: job.recruiterId,
    jobId,
    candidateId,
    recruiterId: job.recruiterId,
    resumeFileId: resume._id,
    coverLetter,
    status: APPLICATION_STATUS.APPLIED,
    statusHistory: [{ status: APPLICATION_STATUS.APPLIED, at: new Date(), by: candidateId, note: "" }],
    appliedDate: new Date(),
  }).catch((err) => {
    if (err?.code === 11000) return null;
    throw err;
  });

  if (!application) return res.status(409).json({ error: { code: "ALREADY_APPLIED", message: "You have already applied to this job" } });

  try {
    await Notification.create({
      userId: req.user.id,
      title: "Application sent",
      body: `You applied to ${job.title}.`,
      type: "application",
    });
  } catch {
    /* non-fatal */
  }

  return res.status(201).json({ application });
}

export async function myApplications(req, res) {
  const apps = await Application.find({ candidateId: req.user.id })
    .sort({ appliedDate: -1 })
    .populate({
      path: "jobId",
      select: "title category location salaryMin salaryMax recruiterId workMode",
      populate: { path: "recruiterId", select: "name company" },
    })
    .lean();
  return res.json({ applications: apps });
}

export async function recruiterApplicants(req, res) {
  const { jobId } = req.params;
  if (!mongoose.isValidObjectId(jobId)) return res.status(400).json({ message: "Invalid job id" });
  const job = await Job.findById(jobId).lean();
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (String(job.recruiterId) !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  const apps = await Application.find({ jobId })
    .sort({ appliedDate: -1 })
    .populate("candidateId", "name email skills qualification preferredCategory avatarFileId resume")
    .lean();
  return res.json({ applications: apps });
}

export async function updateApplicationStatus(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid application id" });

  const app = await Application.findById(id);
  if (!app) return res.status(404).json({ message: "Application not found" });

  const job = await Job.findById(app.jobId).lean();
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (String(job.recruiterId) !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  const status = (req.body.status || "").toString().toLowerCase();
  if (!Object.values(APPLICATION_STATUS).filter((value) => value !== APPLICATION_STATUS.JOB_CLOSED).includes(status))
    return res.status(400).json({ message: "Invalid status" });

  const previousStatus = app.status;
  if (!(recruiterTransitions[previousStatus] || []).includes(status)) {
    return res.status(400).json({ error: { code: "INVALID_STATUS_TRANSITION", message: `Cannot move an application from ${previousStatus} to ${status}` } });
  }
  const note = typeof req.body.note === "string" ? req.body.note.trim() : "";
  if (note.length > 1000) return res.status(400).json({ message: "Status note must be 1000 characters or fewer" });
  const updatedApplication = await Application.findOneAndUpdate(
    { _id: app._id, status: previousStatus },
    { $set: { status }, $push: { statusHistory: { status, at: new Date(), by: req.user.id, note } } },
    { new: true }
  );
  if (!updatedApplication) return res.status(409).json({ message: "Application status changed; refresh and try again" });

  const countDelta = (status === APPLICATION_STATUS.SELECTED ? 1 : 0) - (previousStatus === APPLICATION_STATUS.SELECTED ? 1 : 0);
  if (countDelta > 0) {
    await Job.updateOne({ _id: job._id }, { $inc: { applicationsCount: countDelta } });
    await Job.updateOne(
      { _id: job._id, $expr: { $gte: ["$applicationsCount", "$openings"] } },
      { $set: { status: "filled", isActive: false } }
    );
  } else if (countDelta < 0) {
    await Job.updateOne({ _id: job._id, applicationsCount: { $gt: 0 } }, { $inc: { applicationsCount: countDelta } });
  }

  try {
    await Notification.create({
      userId: app.candidateId,
      title: "Application update",
      body: `Your application status is now “${status.replaceAll("_", " ")}".`,
      type: "application",
    });
  } catch {
    /* non-fatal */
  }

  return res.json({ application: updatedApplication });
}

export async function withdrawApplication(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid application id" });
  const application = await Application.findOne({ _id: id, candidateId: req.user.id });
  if (!application) return res.status(404).json({ message: "Application not found" });
  if (![APPLICATION_STATUS.APPLIED, APPLICATION_STATUS.SHORTLISTED].includes(application.status)) {
    return res.status(400).json({ error: { code: "WITHDRAWAL_NOT_ALLOWED", message: "This application can no longer be withdrawn" } });
  }
  const updated = await Application.findOneAndUpdate(
    { _id: application._id, status: application.status },
    { $set: { status: APPLICATION_STATUS.WITHDRAWN }, $push: { statusHistory: { status: APPLICATION_STATUS.WITHDRAWN, at: new Date(), by: req.user.id, note: "Withdrawn by candidate" } } },
    { new: true }
  );
  if (!updated) return res.status(409).json({ message: "Application status changed; refresh and try again" });
  return res.json({ application: updated });
}

