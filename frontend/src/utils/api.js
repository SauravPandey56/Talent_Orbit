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

export function apiErrorMessage(err) {
  const d = err?.response?.data;
  if (d?.message) return d.message;
  if (Array.isArray(d?.errors) && d.errors[0]?.msg) return d.errors[0].msg;
  return err?.message || "Something went wrong. Please try again.";
}
