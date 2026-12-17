import mongoose from "mongoose";

const adminAuditLogSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  action: { type: String, required: true, index: true },
  success: { type: Boolean, required: true, default: true },
  ip: { type: String, maxlength: 64 },
  method: { type: String, maxlength: 10 },
  path: { type: String, maxlength: 500 },
  targetId: { type: String, maxlength: 100 },
  statusCode: { type: Number },
}, { timestamps: true, versionKey: false });

export const AdminAuditLog = mongoose.model("AdminAuditLog", adminAuditLogSchema);
