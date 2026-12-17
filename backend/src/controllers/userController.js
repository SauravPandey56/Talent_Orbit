import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Job } from "../models/Job.js";
import { Notification } from "../models/Notification.js";
import { Application } from "../models/Application.js";
import { storageService } from "../services/storageService.js";

export async function updateProfile(req, res) {
  const update = {};
  const allowed = req.user.role === "recruiter"
    ? ["name", "headline", "summary", "location", "phone", "socialLinks", "designation"]
    : ["name", "headline", "summary", "location", "phone", "skills", "experience", "education", "expectedSalary", "socialLinks", "qualification", "preferredCategory", "projects", "certifications"];
  for (const key of allowed) if (req.body[key] !== undefined) update[key] = req.body[key];
  if (req.user.role === "recruiter" && req.body.company) {
    for (const key of ["name", "description", "website", "size", "industry", "culture"]) {
      if (req.body.company[key] !== undefined) update[`company.${key}`] = req.body.company[key];
    }
  }
  
  const user = await User.findByIdAndUpdate(req.user.id, { $set: update }, { new: true }).lean();
  return res.json({ user });
}

export async function uploadImage(req, res) {
  if (!req.file) return res.status(400).json({ message: "No image uploaded" });
  const bytes = req.file.buffer;
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isWebp = bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  if (!isPng && !isJpeg && !isWebp) return res.status(400).json({ message: "Invalid image file" });
  const contentType = isPng ? "image/png" : isJpeg ? "image/jpeg" : "image/webp";
  const type = req.query.type;
  const folder = type === "company_logo" || type === "company_banner" ? "logos" : "avatars";
  const field = type === "company_logo"
    ? "company.logoFileId"
    : type === "company_banner"
      ? "company.bannerFileId"
      : "avatarFileId";
  const fileId = await storageService.save(req.file.buffer, {
    folder,
    ownerId: req.user.id,
    filename: req.file.originalname,
    contentType,
  });
  const previous = await User.findById(req.user.id).select(field).lean();
  const user = await User.findByIdAndUpdate(req.user.id, { $set: { [field]: fileId } }, { new: true }).lean();
  const previousFileId = field === "avatarFileId"
    ? previous?.avatarFileId
    : previous?.company?.[type === "company_logo" ? "logoFileId" : "bannerFileId"];
  if (previousFileId && String(previousFileId) !== String(fileId)) {
    await storageService.delete(previousFileId).catch(() => {});
  }
  return res.json({
    user,
    imageUrl: `/api/v1/files/public/${fileId}`,
    fileId: String(fileId),
  });
}

export async function uploadResume(req, res) {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  if (!req.file.buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
    return res.status(400).json({ message: "The uploaded file is not a valid PDF" });
  }
  const fileId = await storageService.save(req.file.buffer, {
    folder: "resumes",
    ownerId: req.user.id,
    filename: req.file.originalname,
    contentType: "application/pdf",
  });
  const previous = await User.findById(req.user.id).select("resume.fileId").lean();
  const resume = {
    fileId,
    originalName: req.file.originalname,
    fileSize: req.file.size,
    uploadedAt: new Date(),
  };
  const user = await User.findByIdAndUpdate(req.user.id, { resume }, { new: true }).lean();
  if (previous?.resume?.fileId && String(previous.resume.fileId) !== String(fileId)) {
    const retainedByApplication = await Application.exists({ resumeFileId: previous.resume.fileId });
    if (!retainedByApplication) await storageService.delete(previous.resume.fileId).catch(() => {});
  }
  return res.json({ user });
}

export async function deleteResume(req, res) {
  const user = await User.findById(req.user.id).select("resume.fileId").lean();
  const fileId = user?.resume?.fileId;
  await User.updateOne({ _id: req.user.id }, { $unset: { resume: 1 } });
  if (fileId) {
    const retainedByApplication = await Application.exists({ resumeFileId: fileId });
    if (!retainedByApplication) await storageService.delete(fileId).catch(() => {});
  }
  return res.json({ ok: true });
}

const MAX_SAVED_JOBS = 50;

export async function listSavedJobs(req, res) {
  const user = await User.findById(req.user.id).select("savedJobs").lean();
  const savedIds = user?.savedJobs || [];
  const existingJobs = savedIds.length
    ? await Job.find({ _id: { $in: savedIds } }).select("_id").lean()
    : [];
  const existingIdSet = new Set(existingJobs.map((job) => String(job._id)));
  const danglingIds = savedIds.filter((id) => !existingIdSet.has(String(id)));
  if (danglingIds.length) {
    await User.updateOne({ _id: req.user.id }, { $pull: { savedJobs: { $in: danglingIds } } });
  }
  const activeIds = savedIds.filter((id) => existingIdSet.has(String(id)));
  const jobs = activeIds.length
    ? await Job.find({ _id: { $in: activeIds }, isActive: true })
        .populate("recruiterId", "_id company.name company.logoFileId company.website company.location company.description")
        .lean()
    : [];
  return res.json({ jobs });
}

export async function saveJob(req, res) {
  const { jobId } = req.params;
  if (!mongoose.isValidObjectId(jobId)) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });
  const job = await Job.findById(jobId).lean();
  if (!job?.isActive) return res.status(404).json({ message: "Job not found" });

  const userId = req.user.id;
  const alreadySaved = await User.exists({ _id: userId, savedJobs: job._id });
  if (alreadySaved) return res.json({ ok: true });
  const updated = await User.findOneAndUpdate(
    { _id: userId, $expr: { $lt: [{ $size: { $ifNull: ["$savedJobs", []] } }, MAX_SAVED_JOBS] } },
    { $addToSet: { savedJobs: job._id } },
    { new: true, select: "_id" }
  ).lean();
  if (!updated) {
    const exists = await User.exists({ _id: userId });
    if (!exists) return res.status(404).json({ message: "User not found" });
    const addedConcurrently = await User.exists({ _id: userId, savedJobs: job._id });
    if (addedConcurrently) return res.json({ ok: true });
    return res.status(409).json({ error: { code: "SAVED_LIMIT_REACHED", message: "Saved jobs limit reached" } });
  }
  return res.json({ ok: true });
}

export async function unsaveJob(req, res) {
  const { jobId } = req.params;
  if (!mongoose.isValidObjectId(jobId)) return res.status(400).json({ message: "Invalid job id" });
  await User.findByIdAndUpdate(req.user.id, { $pull: { savedJobs: jobId } });
  return res.json({ ok: true });
}

export async function listNotifications(req, res) {
  const items = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(100).lean();
  return res.json({ notifications: items });
}

export async function markNotificationRead(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid id" });
  const doc = await Notification.findOneAndUpdate(
    { _id: id, userId: req.user.id },
    { read: true },
    { new: true }
  ).lean();
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json({ notification: doc });
}

