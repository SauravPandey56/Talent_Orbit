import { describe, expect, it } from "@jest/globals";
import { validateAdminEnvironment } from "../../src/utils/adminSecurity.js";

const validEnvironment = {
  NODE_ENV: "development",
  ADMIN_USERNAME: "ops-admin",
  ADMIN_PASSWORD: "long-enough-password",
  ADMIN_JWT_SECRET: "a-distinct-admin-jwt-signing-secret-value",
  ADMIN_PANEL_PATH: "/a-long-private-route-segment",
  JWT_SECRET: "a-different-user-jwt-signing-secret-value",
};

describe("admin startup configuration", () => {
  it("accepts a complete distinct admin configuration", () => {
    expect(() => validateAdminEnvironment(validEnvironment)).not.toThrow();
  });

  it("rejects a shared admin and user JWT secret", () => {
    expect(() => validateAdminEnvironment({ ...validEnvironment, ADMIN_JWT_SECRET: validEnvironment.JWT_SECRET }))
      .toThrow(/must differ from JWT_SECRET/);
  });

  it("rejects missing or placeholder admin settings in development too", () => {
    expect(() => validateAdminEnvironment({ ...validEnvironment, ADMIN_PANEL_PATH: "" }))
      .toThrow(/ADMIN_PANEL_PATH/);
  });

  it("requires HTTPS production for cross-site admin cookies", () => {
    expect(() => validateAdminEnvironment({ ...validEnvironment, ADMIN_COOKIE_SAME_SITE: "none" }))
      .toThrow(/requires production HTTPS/);
  });
});
