/** Client-side email check (aligned with backend). */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EMAIL_INVALID_MESSAGE = "Please enter a valid email address.";

export const PASSWORD_POLICY_MESSAGE =
  "Password must be at least 8 characters long and include uppercase, lowercase, and a special symbol.";

export function isValidEmail(value) {
  return typeof value === "string" && EMAIL_REGEX.test(value.trim());
}

export function isStrongPassword(value) {
  if (typeof value !== "string") return false;
  if (value.length < 8) return false;
  if (!/[A-Z]/.test(value)) return false;
  if (!/[a-z]/.test(value)) return false;
  if (!/[^A-Za-z0-9]/.test(value)) return false;
  return true;
}

/** Mirrors the API's resume rules so the person hears about a problem before uploading. */
export function validateResume(file) {
  if (!file || !/\.pdf$/i.test(file.name)) return "Choose a PDF file.";
  if (file.size > 2 * 1024 * 1024) return "The resume must be 2 MB or smaller.";
  return "";
}
