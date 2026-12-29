import express from "express";
import { auditAdminWrite, requireAdminToken } from "../middleware/adminAuthMiddleware.js";
import {
  analytics,
  listUsers,
  listJobsAdmin,
  listRecruiters,
  listApplicationsAdmin,
  listFeedbackAdmin,
  resolveFeedback,
  deleteFeedback,
  moderationOverview,
  verifyRecruiter,
  updateRecruiterVerification,
  flagJob,
  unflagJob,
  flagUser,
  unflagUser,
  updateUserAdmin,
  resetUserPassword,
  deleteUserAdmin,
  deleteJobHard,
  blockUser,
  unblockUser,
  removeJob,
  listAuditLogs,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(requireAdminToken, auditAdminWrite);

router.get("/analytics", analytics);
router.get("/audit-logs", listAuditLogs);
router.get("/jobs", listJobsAdmin);
router.get("/users", listUsers);
router.put("/users/:id", updateUserAdmin);
router.post("/users/:id/reset-password", resetUserPassword);
router.delete("/users/:id", deleteUserAdmin);
router.post("/users/:id/verify-recruiter", verifyRecruiter);
router.patch("/recruiters/:id/verification", updateRecruiterVerification);
router.post("/users/:id/flag", flagUser);
router.post("/users/:id/unflag", unflagUser);
router.get("/recruiters", listRecruiters);
router.get("/applications", listApplicationsAdmin);
router.get("/feedback", listFeedbackAdmin);
router.post("/feedback/:id/resolve", resolveFeedback);
router.delete("/feedback/:id", deleteFeedback);
router.get("/moderation", moderationOverview);
router.post("/jobs/:id/flag", flagJob);
router.post("/jobs/:id/unflag", unflagJob);
router.delete("/jobs/:id/delete", deleteJobHard);
router.post("/users/:id/block", blockUser);
router.post("/users/:id/unblock", unblockUser);
router.post("/jobs/:id/remove", removeJob);

export default router;

