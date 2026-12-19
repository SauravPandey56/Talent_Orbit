import mongoose from "mongoose";

const adminSessionSchema = new mongoose.Schema({
  jti: { type: String, required: true, unique: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  revokedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });

export const AdminSession = mongoose.model("AdminSession", adminSessionSchema);
