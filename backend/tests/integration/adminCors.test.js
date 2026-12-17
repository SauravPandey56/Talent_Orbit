import request from "supertest";

let app;

describe("admin route CORS configuration", () => {
  beforeAll(async () => {
    process.env.CLIENT_ORIGINS = "";
    process.env.CLIENT_ORIGIN = "http://localhost:5173";
    ({ default: app } = await import("../../src/app.js"));
  });

  it.each(["/api/admin-auth/login", "/api/v1/admin/analytics"])("allows localhost preflight for %s using CLIENT_ORIGIN", async (path) => {
    const response = await request(app)
      .options(path)
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", path.endsWith("login") ? "POST" : "GET")
      .set("Access-Control-Request-Headers", "content-type,authorization");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });
});
