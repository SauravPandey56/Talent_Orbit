import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { getAdminJwtSecret } from "../utils/adminSecurity.js";

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
      res.status(401);
      throw new Error("Not authorized");
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub)
      .select("_id role email name isBlocked skills experience location expectedSalary")
      .lean();
    if (!user) {
      res.status(401);
      throw new Error("Not authorized");
    }
    if (user.isBlocked) {
      res.status(403);
      throw new Error("User is blocked");
    }
    req.user = {
      id: String(user._id),
      role: user.role,
      email: user.email,
      name: user.name,
      skills: user.skills,
      experience: user.experience,
      location: user.location,
      expectedSalary: user.expectedSalary,
    };
    next();
  } catch (err) {
    res.status(res.statusCode !== 200 ? res.statusCode : 401);
    next(err);
  }
}

export function protectUserOrAdmin(req, res, next) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (token) {
    try {
      const payload = jwt.verify(token, getAdminJwtSecret(), { issuer: "talent-orbit-admin" });
      if (payload.typ === "admin" && payload.role === "admin" && payload.sub) {
        req.user = { id: String(payload.sub), role: "admin", name: payload.name || "Admin" };
        return next();
      }
    } catch {
      // User tokens continue through the ordinary user authentication path.
    }
  }
  return protect(req, res, next);
}

