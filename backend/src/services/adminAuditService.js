import { AdminAuditLog } from "../models/AdminAuditLog.js";

export function recordAdminAudit(entry) {
  return AdminAuditLog.create({
    actorId: entry.actorId || undefined,
    action: String(entry.action || "admin.unknown").slice(0, 120),
    success: Boolean(entry.success),
    ip: entry.ip,
    method: entry.method,
    path: entry.path,
    targetId: entry.targetId,
    statusCode: entry.statusCode,
  });
}
