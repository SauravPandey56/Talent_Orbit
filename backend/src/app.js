import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { protect } from "./middleware/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import { requireAdminIp, requireAdminOrigin, setAdminResponseHeaders } from "./middleware/adminAuthMiddleware.js";
import { recordAdminAudit } from "./services/adminAuditService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Load env from the backend directory so imports behave consistently from any cwd.
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();

app.set("trust proxy", 1);

app.use(helmet());

const limitsEnabled = process.env.NODE_ENV !== "test" || process.env.ENABLE_RATE_LIMIT_TESTS === "true";
const rateLimitHandler = (_req, res) => {
  const message = "Too many requests. Please try again later.";
  return res.status(429).json({ error: { code: "RATE_LIMITED", message } });
};
const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;
const rateLimitOptions = (limit, keyGenerator) => ({
  windowMs,
  limit,
  keyGenerator,
  skip: (req) => req.method === "OPTIONS",
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: rateLimitHandler,
});
const globalLimit = Number(process.env.RATE_LIMIT_GLOBAL_MAX) || 300;
const authLimit = Number(process.env.RATE_LIMIT_AUTH_MAX) || 10;
const sensitiveLimit = Number(process.env.RATE_LIMIT_SENSITIVE_MAX) || 30;
const globalRateLimit = limitsEnabled ? rateLimit(rateLimitOptions(globalLimit)) : (_req, _res, next) => next();
const authRateLimit = limitsEnabled ? rateLimit(rateLimitOptions(authLimit)) : (_req, _res, next) => next();
const userRateLimit = limitsEnabled
  ? rateLimit(rateLimitOptions(sensitiveLimit, (req) => req.user?.id || ipKeyGenerator(req.ip)))
  : (_req, _res, next) => next();
const protectRateLimit = (limiter) => (req, res, next) => protect(req, res, () => limiter(req, res, next));
const adminLoginRateLimit = limitsEnabled ? rateLimit({
  windowMs,
  limit: Number(process.env.ADMIN_LOGIN_LIMIT) || 5,
  skip: (req) => req.method === "OPTIONS",
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => {
    const retrySeconds = Math.max(1, Math.ceil(((req.rateLimit?.resetTime?.getTime?.() || Date.now() + windowMs) - Date.now()) / 1000));
    res.set("Retry-After", String(retrySeconds));
    recordAdminAudit({ action: "admin.login.rate_limited", success: false, ip: req.ip, method: req.method, path: req.originalUrl, statusCode: 429 }).catch(() => {});
    return res.status(429).json({ error: { code: "RATE_LIMITED", message: "Too many admin login attempts. Please try again later." } });
  },
}) : (_req, _res, next) => next();

const clientOrigins = [...new Set([process.env.CLIENT_ORIGINS, process.env.CLIENT_ORIGIN]
  .filter(Boolean)
  .flatMap((value) => value.split(",").map((origin) => origin.trim()).filter(Boolean)))];
const corsOptions = {
  origin: (origin, callback) => callback(null, !origin || clientOrigins.includes(origin)),
  credentials: true,
  optionsSuccessStatus: 204,
};
const siteCors = cors(corsOptions);
const adminCors = cors(corsOptions);
app.use((req, res, next) => (
  req.path.startsWith("/api/admin") || req.path.startsWith("/api/v1/admin")
    ? adminCors(req, res, next)
    : siteCors(req, res, next)
));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use((req, res, next) => {
  let routeParams = {};
  Object.defineProperty(req, "params", {
    configurable: true,
    get: () => routeParams,
    set: (value) => {
      routeParams = value && typeof value === "object"
        ? mongoSanitize.sanitize(value, { replaceWith: "_" })
        : {};
    },
  });
  for (const key of ["body", "query", "params"]) {
    if (!req[key] || typeof req[key] !== "object") continue;
    // sanitize() mutates its input. Express exposes req.query through a getter,
    // so mutating and then assigning it back can erase every parsed query value.
    const sanitized = mongoSanitize.sanitize(structuredClone(req[key]), { replaceWith: "_" });
    if (key === "body") req.body = sanitized;
    else if (key === "query") {
      Object.defineProperty(req, "query", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: sanitized,
      });
    }
  }
  return next();
});
// HPP equivalent: for scalar query options, keep only the last repeated value.
app.use((req, _res, next) => {
  for (const [key, value] of Object.entries(req.query || {})) {
    if (Array.isArray(value)) req.query[key] = value.at(-1);
  }
  return next();
});

app.use("/api/auth/login", authRateLimit);
app.use("/api/auth/register", authRateLimit);
app.use("/api/admin-auth", setAdminResponseHeaders, requireAdminOrigin, requireAdminIp);
app.use("/api/admin-auth/login", adminLoginRateLimit);
app.use("/api/applications/apply", protectRateLimit(userRateLimit));
app.use("/api/users/me/resume", protectRateLimit(userRateLimit));
app.use("/api/users/me/avatar", protectRateLimit(userRateLimit));
app.use(globalRateLimit);

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/v1/health", (_req, res) => res.json({
  status: "ok",
  uptime: process.uptime(),
  db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
}));

app.use("/api/auth", authRoutes);
app.use("/api/admin-auth", adminAuthRoutes);
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/admin", setAdminResponseHeaders, requireAdminOrigin, requireAdminIp, adminRoutes);
app.use("/api/v1/admin", setAdminResponseHeaders, requireAdminOrigin, requireAdminIp, adminRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/v1/files", fileRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
