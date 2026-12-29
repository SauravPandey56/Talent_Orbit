import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { requireRole, requireVerifiedRecruiter } from "../middleware/roleMiddleware.js";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { getAdminJwtSecret } from "../utils/adminSecurity.js";
import {
  createJob,
  updateJob,
  deleteJob,
  listJobs,
  listCompanies,
  getJob,
  listRecruiterJobs,
  getRecruiterDashboard,
  recommendedJobs,
} from "../controllers/jobController.js";

const router = express.Router();

router.get("/", listJobs);
router.get("/companies", listCompanies);
router.get("/recommended", protect, requireRole("candidate"), recommendedJobs);
router.get("/mine/dashboard", protect, requireRole("recruiter", "admin"), getRecruiterDashboard);
router.get("/mine", protect, requireRole("recruiter", "admin"), listRecruiterJobs);
router.get("/:id", async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (token) {
    let accepted = false;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.sub).lean();
      if (user && !user.isBlocked) {
        req.user = { id: String(user._id), role: user.role };
        accepted = true;
      }
    } catch {
      // Try the separate admin session token below.
    }
    if (!accepted) {
      try {
        const decoded = jwt.verify(token, getAdminJwtSecret(), { issuer: "talent-orbit-admin" });
        if (decoded.typ === "admin" && decoded.role === "admin" && decoded.sub) {
          req.user = { id: String(decoded.sub), role: "admin" };
        }
      } catch {
        // Invalid optional credentials do not make public job details unavailable.
      }
    }
  }
  return getJob(req, res, next);
});
router.post("/", protect, requireRole("recruiter", "admin"), requireVerifiedRecruiter, createJob);
router.put("/:id", protect, requireRole("recruiter", "admin"), requireVerifiedRecruiter, updateJob);
router.delete("/:id", protect, requireRole("recruiter", "admin"), deleteJob);

export default router;

