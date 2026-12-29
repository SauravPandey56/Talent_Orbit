import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL,
});

export function configureApiRequest(config) {
  const path = config.url || "";
  const adminRequest = path.startsWith("/admin/") || path.startsWith("/v1/admin/") || path.startsWith("/admin-auth/");
  if (adminRequest) {
    config.withCredentials = true;
    if (config.headers) delete config.headers.Authorization;
  }
  return config;
}

api.interceptors.request.use(configureApiRequest);

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

const CODE_MESSAGES = {
  VALIDATION_ERROR: "Some fields need attention.",
  RECRUITER_NOT_VERIFIED: "Your company has to be verified before you can post or edit jobs.",
};

/** The API reports errors in three shapes; this returns the one sentence to show. */
export function apiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  const data = err?.response?.data;
  const code = data?.code || data?.error?.code;
  if (CODE_MESSAGES[code]) return CODE_MESSAGES[code];
  if (data?.message) return data.message;
  if (data?.error?.message) return data.error.message;
  if (Array.isArray(data?.errors) && data.errors[0]?.msg) return data.errors[0].msg;
  if (err?.response) return fallback;
  return err?.code === "ERR_NETWORK" ? "Could not reach the server. Check your connection and try again." : err?.message || fallback;
}

/** Field errors from a validation response, keyed by dotted path. */
export function apiFieldErrors(err) {
  const details = err?.response?.data?.error?.details;
  return Array.isArray(details) ? Object.fromEntries(details.map(({ path, message }) => [path, message])) : {};
}
