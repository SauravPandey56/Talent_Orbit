export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_MAX_AGE_MS = 30 * 60 * 1000;

export function adminSessionCookieOptions(env = process.env) {
  const configuredSameSite = String(env.ADMIN_COOKIE_SAME_SITE || "strict").toLowerCase();
  const sameSite = ["strict", "lax", "none"].includes(configuredSameSite) ? configuredSameSite : "strict";
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite,
    path: "/api",
    maxAge: ADMIN_SESSION_MAX_AGE_MS,
  };
}

export function clearAdminSessionCookie(res, env = process.env) {
  const { maxAge: _maxAge, ...options } = adminSessionCookieOptions(env);
  res.clearCookie(ADMIN_SESSION_COOKIE, options);
}
