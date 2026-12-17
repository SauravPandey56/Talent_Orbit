import jwt from "jsonwebtoken";
import { getAdminJwtSecret, isIpAllowed } from "../utils/adminSecurity.js";
import { recordAdminAudit } from "../services/adminAuditService.js";
import { AdminAuditLog } from "../models/AdminAuditLog.js";

export function setAdminResponseHeaders(_req, res, next) {
  res.set({
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
    Pragma: "no-cache",
    Expires: "0",
  });
  next();
}

export function requireAdminIp(req, res, next) {
  if (!isIpAllowed(req.ip, process.env.ADMIN_IP_ALLOWLIST)) {
    if (req.path.endsWith("/login")) {
      import("../services/adminAuditService.js").then(({ recordAdminAudit }) => recordAdminAudit({
        action: "admin.login.ip_denied", success: false, ip: req.ip, method: req.method, path: req.originalUrl, statusCode: 403,
      })).catch(() => {});
    }
    return res.status(403).json({ error: { code: "ADMIN_IP_FORBIDDEN", message: "Access denied" } });
  }
  return next();
}

export function requireAdminToken(req, res, next) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return res.status(401).json({ error: { code: "ADMIN_AUTH_REQUIRED", message: "Authentication required" } });
  try {
    const payload = jwt.verify(token, getAdminJwtSecret(), { issuer: "talent-orbit-admin" });
    if (payload.typ !== "admin" || payload.role !== "admin" || !payload.sub) {
      return res.status(403).json({ error: { code: "ADMIN_FORBIDDEN", message: "Access denied" } });
    }
    req.admin = { id: String(payload.sub), role: payload.role, name: payload.name || "Admin" };
    req.user = { id: req.admin.id, role: "admin", name: req.admin.name };
    return next();
  } catch {
    try {
      const userPayload = jwt.verify(token, process.env.JWT_SECRET);
      if (userPayload) return res.status(403).json({ error: { code: "ADMIN_FORBIDDEN", message: "Access denied" } });
    } catch { /* Invalid, expired, or wrongly signed admin tokens are unauthenticated. */ }
    return res.status(401).json({ error: { code: "ADMIN_TOKEN_INVALID", message: "Authentication required" } });
  }
}

export async function auditAdminWrite(req, res, next) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
  let audit;
  try {
    audit = await recordAdminAudit({
      actorId: req.admin?.id,
      action: `admin.${req.method.toLowerCase()}.${req.baseUrl}${req.route?.path || req.path}`,
      success: false,
      ip: req.ip,
      method: req.method,
      path: req.originalUrl,
      targetId: req.params?.id,
      statusCode: 0,
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error("Admin audit write failed", error.message);
  }
  if (audit) res.once("finish", () => {
    AdminAuditLog.updateOne({ _id: audit._id }, { $set: { success: res.statusCode < 400, statusCode: res.statusCode } }).catch(() => {});
  });
  next();
}
