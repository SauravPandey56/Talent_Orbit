import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES } from "../utils/constants.js";

const userSocialSchema = new mongoose.Schema(
  {
    linkedin: { type: String, trim: true },
    github: { type: String, trim: true },
    portfolio: { type: String, trim: true },
  },
  { _id: false }
);

const recruiterCompanySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    description: { type: String, trim: true },
    website: { type: String, trim: true },
    logoFileId: { type: mongoose.Schema.Types.ObjectId },
    bannerFileId: { type: mongoose.Schema.Types.ObjectId },
    size: { type: String, trim: true },
    industry: { type: String, trim: true },
    culture: { type: String, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      required: true,
      index: true,
    },
    // Generic profile
    avatarFileId: { type: mongoose.Schema.Types.ObjectId },
    headline: { type: String, trim: true },
    summary: { type: String, trim: true, maxlength: 2000 },
    location: { type: String, trim: true },
    phone: { type: String, trim: true },
    socialLinks: { type: userSocialSchema, default: {} },

    // Candidate profile
    skills: { type: [String], default: [] },
    qualification: { type: String, trim: true },
    preferredCategory: { type: String, trim: true },
    expectedSalary: { type: Number, min: 0 },
    experience: { type: mongoose.Schema.Types.Mixed, default: [] },
    education: { type: mongoose.Schema.Types.Mixed, default: [] },
    projects: { type: mongoose.Schema.Types.Mixed, default: [] },
    certifications: { type: mongoose.Schema.Types.Mixed, default: [] },

    resume: {
      fileId: { type: mongoose.Schema.Types.ObjectId },
      originalName: { type: String },
      fileSize: { type: Number, min: 0 },
      uploadedAt: { type: Date },
    },

    // Recruiter profile
    designation: { type: String, trim: true },
    company: { type: recruiterCompanySchema, default: {} },

    /** Candidate bookmarked jobs (max enforced in controller) */
    savedJobs: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
      default: [],
    },

    isBlocked: { type: Boolean, default: false, index: true },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: function verificationDefault() { return this.role === "recruiter" ? "pending" : undefined; },
      index: true,
    },
    verificationNote: { type: String, trim: true, maxlength: 1000 },
    verifiedAt: { type: Date },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    /** Moderation queue for reported accounts (non-admin) */
    moderationFlagged: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

userSchema.methods.verifyPassword = async function verifyPassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.statics.hashPassword = async function hashPassword(plain) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plain, salt);
};

userSchema.set("toJSON", {
  transform(doc, ret) {
    delete ret.passwordHash;
    return ret;
  },
});

export const User = mongoose.model("User", userSchema);

