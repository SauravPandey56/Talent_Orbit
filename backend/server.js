import dotenv from "dotenv";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import mongoose from "mongoose";
import { connectDB } from "./src/config/db.js";
import { validateAdminEnvironment } from "./src/utils/adminSecurity.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Load env from this file's directory so variables work when cwd is not `backend/`
dotenv.config({ path: path.join(__dirname, ".env") });

export async function startServer() {
  if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters in production");
  }
  validateAdminEnvironment();
  await connectDB(process.env.MONGO_URI);
  const { default: app } = await import("./src/app.js");
  const port = process.env.PORT || 5000;
  const server = app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`API running on http://localhost:${port}`);
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    // eslint-disable-next-line no-console
    console.log(`${signal} received; shutting down gracefully`);
    server.close(async (error) => {
      if (error) {
        // eslint-disable-next-line no-console
        console.error("HTTP server shutdown failed:", error);
        process.exitCode = 1;
      }
      try {
        await mongoose.disconnect();
      } catch (disconnectError) {
        // eslint-disable-next-line no-console
        console.error("MongoDB shutdown failed:", disconnectError);
        process.exitCode = 1;
      }
    });
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  startServer().catch((error) => {
    // eslint-disable-next-line no-console
    console.error("API startup failed:", error);
    process.exitCode = 1;
  });
}

