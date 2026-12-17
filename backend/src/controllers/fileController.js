import mongoose from "mongoose";
import { Application } from "../models/Application.js";
import { Job } from "../models/Job.js";
import { User } from "../models/User.js";
import { storageService } from "../services/storageService.js";

function sendFile(res, file, stream, { privateFile = false } = {}) {
  const contentType = file.metadata?.contentType || file.contentType || "application/octet-stream";
  const filename = String(file.metadata?.filename || file.filename || "file").replace(/[\r\n"\\]/g, "_");
  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(filename)}`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (privateFile) res.setHeader("Cache-Control", "private, no-store");
  stream.on("error", (error) => {
    if (res.headersSent) return res.destroy(error);
    res.status(404).end();
  });
  stream.pipe(res);
}

export async function getPublicFile(req, res) {
  const file = await storageService.getInfo(req.params.fileId);
  if (!file || !["avatars", "logos"].includes(file.metadata?.folder)) {
    return res.status(404).json({ message: "File not found" });
  }
  return sendFile(res, file, storageService.getStream(file._id));
}

export async function getResume(req, res) {
  const fileId = req.params.id;
  if (!mongoose.isValidObjectId(fileId)) return res.status(404).json({ message: "Resume not found" });

  const file = await storageService.getInfo(fileId);
  if (!file || file.metadata?.folder !== "resumes") {
    return res.status(404).json({ message: "Resume not found" });
  }

  const candidate = await User.findOne({
    _id: file.metadata.ownerId,
    role: "candidate",
  }).select("_id resume.fileId").lean();
  if (!candidate) return res.status(404).json({ message: "Resume not found" });

  const isOwner = req.user.role === "candidate" && String(candidate._id) === req.user.id;
  const isAdmin = req.user.role === "admin";
  let isHiringRecruiter = false;

  if (!isOwner && !isAdmin && req.user.role === "recruiter") {
    const applications = await Application.find({
      candidateId: candidate._id,
      $or: [
        { resumeFileId: file._id },
        ...(String(candidate.resume?.fileId) === String(file._id) ? [{ resumeFileId: { $exists: false } }] : []),
      ],
    }).select("jobId").lean();
    isHiringRecruiter = applications.length > 0 && Boolean(
      await Job.exists({
        _id: { $in: applications.map((application) => application.jobId) },
        recruiterId: req.user.id,
      })
    );
  }

  if (!isOwner && !isAdmin && !isHiringRecruiter) {
    return res.status(404).json({ message: "Resume not found" });
  }

  return sendFile(res, file, storageService.getStream(file._id), { privateFile: true });
}
