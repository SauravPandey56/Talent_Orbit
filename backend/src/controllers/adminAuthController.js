import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { User } from "../models/User.js";
import { AdminSession } from "../models/AdminSession.js";
import { getAdminJwtSecret, safeCredentialMatch } from "../utils/adminSecurity.js";
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_MAX_AGE_MS, adminSessionCookieOptions, clearAdminSessionCookie } from "../utils/adminSession.js";
import { recordAdminAudit } from "../services/adminAuditService.js";

const GENERIC_LOGIN_ERROR = "Invalid admin credentials";

export async function adminLogin(req, res, next) {
  const { username, password } = req.body || {};
  const expectedUser = process.env.ADMIN_USERNAME || "";
  const expectedPass = process.env.ADMIN_PASSWORD || "";
  const usernameMatches = safeCredentialMatch(username, expectedUser);
  const passwordMatches = safeCredentialMatch(password, expectedPass);
  if (!expectedUser || !expectedPass || !(usernameMatches & passwordMatches)) {
    await recordAdminAudit({ action: "admin.login.failure", success: false, ip: req.ip, method: req.method, path: req.originalUrl, statusCode: 401 });
    return res.status(401).json({ message: GENERIC_LOGIN_ERROR });
  }

  try {
    const email = "admin@local.jobportal";
    let admin = await User.findOne({ email }).select("+passwordHash");
    if (!admin) {
      const passwordHash = await User.hashPassword(expectedPass);
      admin = await User.create({ name: expectedUser, email, passwordHash, role: "admin" });
    } else {
      let dirty = false;
      if (admin.role !== "admin") { admin.role = "admin"; dirty = true; }
      if (admin.name !== expectedUser) { admin.name = expectedUser; dirty = true; }
      if (!(await admin.verifyPassword(expectedPass))) { admin.passwordHash = await User.hashPassword(expectedPass); dirty = true; }
      if (dirty) await admin.save();
    }
    const jti = randomUUID();
    const token = jwt.sign(
      { sub: String(admin._id), role: "admin", typ: "admin", name: admin.name, jti },
      getAdminJwtSecret(),
      { expiresIn: "30m", issuer: "talent-orbit-admin" },
    );
    await AdminSession.create({
      jti,
      adminId: admin._id,
      expiresAt: new Date(Date.now() + ADMIN_SESSION_MAX_AGE_MS),
    });
    await recordAdminAudit({ actorId: admin._id, action: "admin.login.success", success: true, ip: req.ip, method: req.method, path: req.originalUrl, statusCode: 200 });
    res.cookie(ADMIN_SESSION_COOKIE, token, adminSessionCookieOptions());
    return res.json({ token, user: { id: String(admin._id), name: admin.name, role: "admin" } });
  } catch (error) {
    await recordAdminAudit({ action: "admin.login.failure", success: false, ip: req.ip, method: req.method, path: req.originalUrl, statusCode: 500 });
    return next(error);
  }
}

export function adminSession(req, res) {
  return res.json({ user: { id: req.admin.id, name: req.admin.name, role: "admin" } });
}

export async function adminLogout(req, res, next) {
  try {
    await AdminSession.updateOne(
      { jti: req.admin.jti, adminId: req.admin.id, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    clearAdminSessionCookie(res);
    await recordAdminAudit({ actorId: req.admin.id, action: "admin.logout", success: true, ip: req.ip, method: req.method, path: req.originalUrl, statusCode: 200 });
    return res.status(200).json({ message: "Admin session ended" });
  } catch (error) {
    return next(error);
  }
}
