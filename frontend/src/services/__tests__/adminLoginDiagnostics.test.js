import { afterEach, describe, expect, it, vi } from "vitest";
import { classifyAdminLoginFailure, adminLoginFailureMessage } from "../adminLoginDiagnostics.js";

afterEach(() => vi.unstubAllGlobals());

describe("admin login failure diagnostics", () => {
  it.each([
    [401, "invalid_credentials"],
    [403, "admin_ip_not_allowed"],
    [404, "wrong_api_url"],
    [429, "rate_limited"],
    [503, "server_error"],
  ])("categorizes HTTP %s without exposing response details", async (status, expected) => {
    const error = { response: { status, data: { message: "private response detail" } } };
    await expect(classifyAdminLoginFailure(error, "http://localhost:5000/api")).resolves.toBe(expected);
  });

  it("distinguishes a reachable API with blocked CORS from an unreachable API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ type: "opaque" }));
    await expect(classifyAdminLoginFailure({ code: "ERR_NETWORK" }, "http://localhost:5000/api")).resolves.toBe("cors_blocked");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    await expect(classifyAdminLoginFailure({ code: "ERR_NETWORK" }, "http://localhost:5000/api")).resolves.toBe("network_unreachable");
  });

  it("maps each cause to a specific safe message", () => {
    expect(adminLoginFailureMessage("invalid_credentials")).toBe("Invalid admin credentials");
    expect(adminLoginFailureMessage("rate_limited")).toMatch(/too many/i);
    expect(adminLoginFailureMessage("network_unreachable")).toMatch(/backend.*running/i);
    expect(adminLoginFailureMessage("cors_blocked")).toMatch(/CLIENT_ORIGINS/i);
    expect(adminLoginFailureMessage("wrong_api_url")).toMatch(/VITE_API_BASE_URL/i);
    expect(adminLoginFailureMessage("server_error")).toMatch(/backend logs/i);
  });
});
