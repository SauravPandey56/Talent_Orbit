import mongoose from "mongoose";
import { APPLICATION_STATUS } from "../utils/constants.js";

const applicationSchema = new mongoose.Schema(
  {
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", index: true },
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    resumeFileId: { type: mongoose.Schema.Types.ObjectId, ref: "fs.files" },
    coverLetter: { type: String, trim: true, maxlength: 3000, default: "" },
    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUS),
      default: APPLICATION_STATUS.APPLIED,
      index: true,
    },
    closedAt: { type: Date },
    statusHistory: [{
      status: { type: String, enum: Object.values(APPLICATION_STATUS), required: true },
      at: { type: Date, default: Date.now },
      by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      note: { type: String, trim: true, maxlength: 1000, default: "" },
    }],
    appliedDate: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index(
  { candidate: 1, job: 1 },
  { unique: true, partialFilterExpression: { candidate: { $type: "objectId" }, job: { $type: "objectId" } } }
);

export const Application = mongoose.model("Application", applicationSchema);

