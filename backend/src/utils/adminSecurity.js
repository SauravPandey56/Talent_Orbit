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
  return "";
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
  if (env.NODE_ENV === "test") return;
  const required = ["ADMIN_USERNAME", "ADMIN_PASSWORD", "ADMIN_JWT_SECRET", "ADMIN_PANEL_PATH"];
  const missing = required.filter((key) => !String(env[key] || "").trim() || String(env[key]).startsWith("replace_with_"));
  if (missing.length) throw new Error(`Missing or placeholder admin environment variables: ${missing.join(", ")}`);
  if (String(env.ADMIN_PASSWORD).length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  if (String(env.ADMIN_JWT_SECRET).length < 32) throw new Error("ADMIN_JWT_SECRET must be at least 32 characters");
  if (env.JWT_SECRET && safeCredentialMatch(env.ADMIN_JWT_SECRET, env.JWT_SECRET)) {
    throw new Error("ADMIN_JWT_SECRET must differ from JWT_SECRET");
  }
  const segment = String(env.ADMIN_PANEL_PATH).replace(/^\//, "").replace(/\/$/, "");
  if (segment.length < 12 || !/^[A-Za-z0-9_-]+$/.test(segment)) throw new Error("ADMIN_PANEL_PATH must be a secret path segment with at least 12 characters");
  const sameSite = String(env.ADMIN_COOKIE_SAME_SITE || "strict").toLowerCase();
  if (!["strict", "lax", "none"].includes(sameSite)) throw new Error("ADMIN_COOKIE_SAME_SITE must be Strict, Lax, or None");
  if (sameSite === "none" && env.NODE_ENV !== "production") throw new Error("ADMIN_COOKIE_SAME_SITE=None requires production HTTPS");
}
