import express from "express";
import { adminLogin, adminSession } from "../controllers/adminAuthController.js";
import { requireAdminToken } from "../middleware/adminAuthMiddleware.js";

const router = express.Router();

router.post("/login", adminLogin);
router.get("/me", requireAdminToken, adminSession);

export default router;

