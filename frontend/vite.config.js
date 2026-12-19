import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = path.dirname(fileURLToPath(import.meta.url));
const backendEnvPath = path.resolve(frontendDir, "../backend/.env");
const backendEnvText = existsSync(backendEnvPath) ? readFileSync(backendEnvPath, "utf8") : "";
const backendPanelPath = backendEnvText.match(/^\s*(?:export\s+)?ADMIN_PANEL_PATH\s*=\s*(.*)\s*$/m)?.[1]
  ?.trim().replace(/^(["'])(.*)\1$/, "$2");
const adminPanelPath = process.env.ADMIN_PANEL_PATH || backendPanelPath;

if (!adminPanelPath) {
  throw new Error("ADMIN_PANEL_PATH must be available to the frontend build through the build environment or backend/.env");
}

export default defineConfig({
  plugins: [react()],
  define: { "import.meta.env.VITE_ADMIN_PANEL_PATH": JSON.stringify(adminPanelPath) },
  server: { port: 5173 },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    restoreMocks: true,
  },
});

