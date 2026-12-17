const HTTP_CATEGORIES = new Map([
  [401, "invalid_credentials"],
  [403, "admin_ip_not_allowed"],
  [404, "wrong_api_url"],
  [429, "rate_limited"],
]);

export function adminLoginFailureMessage(category) {
  const messages = {
    invalid_credentials: "Invalid admin credentials",
    admin_ip_not_allowed: "Admin login is blocked by the server IP allowlist.",
    wrong_api_url: "Admin login API route was not found. Check VITE_API_BASE_URL.",
    rate_limited: "Too many admin login attempts. Wait before trying again.",
    server_error: "Admin login failed on the server. Check the backend logs.",
    cors_blocked: "The backend is reachable, but the browser blocked the request. Check CLIENT_ORIGINS in backend/.env.",
    network_unreachable: "Cannot reach the backend. Check that it is running and VITE_API_BASE_URL points to it.",
    request_failed: "Admin login request failed. Check the backend connection.",
  };
  return messages[category] || messages.request_failed;
}

export async function classifyAdminLoginFailure(error, apiBaseURL, fetchImpl = globalThis.fetch) {
  const status = error?.response?.status;
  if (HTTP_CATEGORIES.has(status)) return HTTP_CATEGORIES.get(status);
  if (Number.isInteger(status) && status >= 500) return "server_error";
  if (Number.isInteger(status)) return "request_failed";
  if (globalThis.navigator?.onLine === false) return "network_unreachable";

  let healthUrl;
  try {
    const base = new URL(apiBaseURL);
    base.pathname = `${base.pathname.replace(/\/+$/, "")}/health`;
    base.search = "";
    base.hash = "";
    healthUrl = base;
  } catch {
    return "wrong_api_url";
  }
  if (typeof fetchImpl !== "function") return "network_unreachable";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);
  try {
    // A no-cors health probe reveals reachability without reading or logging a response body.
    await fetchImpl(healthUrl, { mode: "no-cors", cache: "no-store", signal: controller.signal });
    return "cors_blocked";
  } catch {
    return "network_unreachable";
  } finally {
    clearTimeout(timeout);
  }
}
