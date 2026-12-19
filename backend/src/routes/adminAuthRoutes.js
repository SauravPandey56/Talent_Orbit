import express from "express";
import { adminLogin, adminLogout, adminSession } from "../controllers/adminAuthController.js";
import { requireAdminToken } from "../middleware/adminAuthMiddleware.js";

const router = express.Router();

router.post("/login", adminLogin);
router.get("/me", requireAdminToken, adminSession);
router.post("/logout", requireAdminToken, adminLogout);

export default router;

