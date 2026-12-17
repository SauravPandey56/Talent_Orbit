import express from "express";
import { getPublicFile, getResume } from "../controllers/fileController.js";
import { protectUserOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/public/:fileId", getPublicFile);
router.get("/resume/:id", protectUserOrAdmin, getResume);

export default router;
