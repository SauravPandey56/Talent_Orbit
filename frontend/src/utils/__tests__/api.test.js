import { describe, expect, it } from "vitest";
import { configureApiRequest } from "../api.js";

describe("admin API requests", () => {
  it("uses the HttpOnly cookie and removes normal user bearer headers", () => {
    const request = configureApiRequest({
      url: "/v1/admin/analytics",
      headers: { Authorization: "Bearer normal-user-token" },
    });
    expect(request.withCredentials).toBe(true);
    expect(request.headers.Authorization).toBeUndefined();
  });

  it("does not change credentials on ordinary user requests", () => {
    const request = configureApiRequest({ url: "/jobs", headers: {} });
    expect(request.withCredentials).toBeUndefined();
  });
});
