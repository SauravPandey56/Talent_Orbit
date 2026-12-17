import request from "supertest";
import { createCandidate, loginAs } from "../helpers/factories.js";

process.env.ENABLE_RATE_LIMIT_TESTS = "true";
process.env.RATE_LIMIT_AUTH_MAX = "10";
const { default: app } = await import("../../src/app.js");

describe("API security controls", () => {
  it("rate limits the 11th login attempt", async () => {
    const candidate = await createCandidate({ email: "ratelimit@example.test" });
    const agent = request(app);
    let response;
    for (let index = 0; index < 11; index += 1) {
      response = await agent.post("/api/auth/login").send({ email: candidate.email, password: "wrong-password" });
    }
    expect(response.status).toBe(429);
    expect(response.body.error.code).toBe("RATE_LIMITED");
    expect(response.headers["retry-after"]).toBeDefined();
  });

  it("does not allow NoSQL operator objects to authenticate", async () => {
    const response = await request(app).post("/api/auth/login").set("X-Forwarded-For", "198.51.100.2")
      .send({ email: { $gt: "" }, password: "irrelevant" });
    expect([400, 401]).toContain(response.status);
    expect(response.body.token).toBeUndefined();
  });

  it("rejects a fake PDF with invalid magic bytes", async () => {
    const candidate = await createCandidate();
    const response = await request(app)
      .post("/api/users/me/resume")
      .set(loginAs(candidate))
      .attach("resume", Buffer.from("this is not a PDF"), { filename: "fake.pdf", contentType: "application/pdf" });
    expect(response.status).toBe(400);
  });

  it("rejects a JSON body larger than 100kb", async () => {
    const response = await request(app).post("/api/auth/login").set("Content-Type", "application/json")
      .send(JSON.stringify({ email: "large@example.test", password: "x", payload: "x".repeat(110_000) }));
    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });

  it("returns unknown routes in the standard error format without a stack", async () => {
    const response = await request(app).get("/api/route-that-does-not-exist");
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "NOT_FOUND", message: expect.any(String) } });
    expect(response.body.stack).toBeUndefined();
  });

  it("provides versioned health status without secrets", async () => {
    const response = await request(app).get("/api/v1/health");
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: "ok", db: "connected" });
    expect(JSON.stringify(response.body)).not.toContain(process.env.JWT_SECRET);
  });
});
