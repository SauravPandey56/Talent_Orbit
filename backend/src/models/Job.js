import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 6000 },
    requiredSkills: { type: [String], default: [], index: true },
    jobType: { type: String, trim: true, lowercase: true, index: true },
    salaryMin: { type: Number, default: 0 },
    salaryMax: { type: Number, default: 0 },
    experienceLevel: { type: String, trim: true }, // e.g. "0-1", "2-4", "5+"
    experienceMin: { type: Number, min: 0, default: 0 },
    experienceMax: { type: Number, min: 0, default: 99 },
    openings: { type: Number, min: 1, default: 1 },
    applicationsCount: { type: Number, min: 0, default: 0 },
    expiresAt: { type: Date, index: true },
    status: { type: String, enum: ["draft", "published", "filled", "closed"], default: "published", index: true },
    category: { type: String, trim: true, index: true },
    location: { type: String, trim: true, index: true },
    workMode: {
      type: String,
      enum: ["onsite", "remote", "hybrid"],
      default: "onsite",
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    isFlagged: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

jobSchema.pre("validate", function normalizeExperienceRange(next) {
  if (this.isModified("experienceLevel") && this.experienceLevel) {
    const match = String(this.experienceLevel).match(/^(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?|\+))?$/);
    if (match) {
      this.experienceMin = Number(match[1]);
      this.experienceMax = match[2] === "+" || !match[2] ? 99 : Number(match[2]);
    }
  }
  next();
});

jobSchema.index({ title: "text", description: "text", requiredSkills: "text" }, { weights: { title: 10, requiredSkills: 5, description: 1 } });

export const Job = mongoose.model("Job", jobSchema);

