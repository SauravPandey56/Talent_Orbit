import { User } from "../models/User.js";

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error("Not authorized");
    }
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error("Forbidden");
    }
    next();
  };
}

export async function requireVerifiedRecruiter(req, res, next) {
  if (req.user?.role === "admin") return next();
  if (req.user?.role !== "recruiter") {
    return res.status(403).json({ code: "RECRUITER_NOT_VERIFIED" });
  }
  const user = await User.findById(req.user.id).select("verificationStatus").lean();
  if (!user || user.verificationStatus !== "approved") {
    return res.status(403).json({ code: "RECRUITER_NOT_VERIFIED" });
  }
  return next();
}

