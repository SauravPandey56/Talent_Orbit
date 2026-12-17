import crypto from "crypto";
import net from "net";

export function safeCredentialMatch(actual, expected) {
  const key = "talent-orbit-admin-credential-comparison";
  const left = crypto.createHmac("sha256", key).update(String(actual ?? "")).digest();
  const right = crypto.createHmac("sha256", key).update(String(expected ?? "")).digest();
  return crypto.timingSafeEqual(left, right);
}

export function getAdminJwtSecret(env = process.env) {
  if (env.ADMIN_JWT_SECRET) return env.ADMIN_JWT_SECRET;
  if (env.NODE_ENV === "production" || !env.JWT_SECRET) return "";
  return crypto.createHmac("sha256", env.JWT_SECRET).update("talent-orbit-admin-development-key").digest("hex");
}

function ipv4Number(address) {
  return address.split(".").reduce((total, octet) => (total * 256) + Number(octet), 0);
}

export function ipMatchesCidr(address, cidr) {
  const [network, prefixRaw] = cidr.split("/");
  if (net.isIP(address) !== 4 || net.isIP(network) !== 4) return address === network;
  const prefix = prefixRaw === undefined ? 32 : Number(prefixRaw);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return false;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  return (ipv4Number(address) & mask) === (ipv4Number(network) & mask);
}

export function isIpAllowed(address, allowlist = "") {
  const entries = allowlist.split(",").map((value) => value.trim()).filter(Boolean);
  return !entries.length || entries.some((entry) => ipMatchesCidr(address, entry));
}

export function validateAdminEnvironment(env = process.env) {
  if (env.NODE_ENV !== "production") return;
  const missing = ["ADMIN_USERNAME", "ADMIN_PASSWORD", "ADMIN_JWT_SECRET", "ADMIN_PANEL_PATH"].filter((key) => !env[key]);
  if (missing.length) throw new Error(`Missing production admin environment variables: ${missing.join(", ")}`);
  if (String(env.ADMIN_PASSWORD).length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters in production");
  if (String(env.ADMIN_JWT_SECRET).length < 32) throw new Error("ADMIN_JWT_SECRET must be at least 32 characters in production");
  const segment = String(env.ADMIN_PANEL_PATH).replace(/^\//, "").replace(/\/$/, "");
  if (segment.length < 12 || !/^[A-Za-z0-9_-]+$/.test(segment)) throw new Error("ADMIN_PANEL_PATH must be a secret path segment with at least 12 characters");
}
