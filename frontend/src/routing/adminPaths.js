const configuredPath = import.meta.env.VITE_ADMIN_PANEL_PATH || "";

export function adminRoutePaths(panelPath = configuredPath) {
  const segment = String(panelPath || "").replace(/^\/+|\/+$/g, "");
  const base = segment ? `/${segment}` : "";
  if (base === "/") return { base: "", login: "" };
  return { base, login: `${base}/login` };
}

export const adminPaths = adminRoutePaths();
