import request from "supertest";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { createAdmin, createCandidate, createRecruiter, loginAs } from "../helpers/factories.js";

let app;

const adminLogin = () => request(app).post("/api/admin-auth/login").send({
  username: process.env.ADMIN_USERNAME,
  password: process.env.ADMIN_PASSWORD,
});

describe("admin authentication boundaries", () => {
  beforeAll(async () => {
    process.env.ENABLE_RATE_LIMIT_TESTS = "true";
    process.env.ADMIN_LOGIN_LIMIT = "5";
    process.env.CLIENT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173";
    ({ default: app } = await import("../../src/app.js"));
  });
  it("answers allowed admin login preflights without consuming login attempts", async () => {
    let response;
    for (let attempt = 0; attempt < 7; attempt += 1) {
      response = await request(app)
        .options("/api/admin-auth/login")
        .set("Origin", "http://127.0.0.1:5173")
        .set("Access-Control-Request-Method", "POST")
        .set("Access-Control-Request-Headers", "content-type");
    }
    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe("http://127.0.0.1:5173");
  });
  it.each(["/api/admin-auth/login", "/api/v1/admin/analytics"])("answers localhost preflight for %s", async (path) => {
    const response = await request(app).options(path)
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", path.endsWith("login") ? "POST" : "GET")
      .set("Access-Control-Request-Headers", "content-type,authorization");
    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });
  it("accepts admin credentials containing quotes and punctuation exactly", async () => {
    const originalUsername = process.env.ADMIN_USERNAME;
    const originalPassword = process.env.ADMIN_PASSWORD;
    const configured = dotenv.parse(Buffer.from([
      `ADMIN_USERNAME=${JSON.stringify('ops.admin@(north)."qa"')}`,
      `ADMIN_PASSWORD=${JSON.stringify('P@ss("word").v2')}`,
    ].join("\n")));
    process.env.ADMIN_USERNAME = configured.ADMIN_USERNAME;
    process.env.ADMIN_PASSWORD = configured.ADMIN_PASSWORD;
    try {
      const response = await adminLogin();
      expect(response.status).toBe(200);
      expect(response.body.user.role).toBe("admin");
    } finally {
      process.env.ADMIN_USERNAME = originalUsername;
      process.env.ADMIN_PASSWORD = originalPassword;
    }
  });
  it("issues an admin-only token that cannot be verified with the user JWT secret", async () => {
    await createAdmin({ email: "admin@local.jobportal" });
    const response = await adminLogin();
    expect(response.status).toBe(200);
    expect(() => jwt.verify(response.body.token, process.env.JWT_SECRET)).toThrow();
  });

  it.each(["candidate", "recruiter", "admin"])("rejects a normal %s token on admin routes", async (role) => {
    const user = role === "candidate" ? await createCandidate() : role === "recruiter" ? await createRecruiter({ verified: true }) : await createAdmin();
    const response = await request(app).get("/api/v1/admin/analytics").set(loginAs(user));
    expect(response.status).toBe(403);
  });

  it("returns generic failures and rate limits the sixth admin login attempt", async () => {
    const first = await request(app).post("/api/admin-auth/login").send({ username: "wrong", password: "wrong" }).set("X-Forwarded-For", "203.0.113.71");
    const second = await request(app).post("/api/admin-auth/login").send({ username: process.env.ADMIN_USERNAME, password: "wrong" }).set("X-Forwarded-For", "203.0.113.72");
    expect(first.status).toBe(401);
    expect(second.status).toBe(401);
    expect(first.body.message).toBe(second.body.message);
    let sixth;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      sixth = await request(app).post("/api/admin-auth/login").send({ username: "wrong", password: "wrong" }).set("X-Forwarded-For", "203.0.113.73");
    }
    expect(sixth.status).toBe(429);
    expect(sixth.headers["retry-after"]).toBeDefined();
  });

  it("rejects an expired dedicated admin token", async () => {
    const token = jwt.sign({ sub: new mongoose.Types.ObjectId().toString(), role: "admin", typ: "admin" }, process.env.ADMIN_JWT_SECRET, { expiresIn: -1 });
    const response = await request(app).get("/api/v1/admin/analytics").set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(401);
  });

  it("marks admin responses private and records successful admin writes", async () => {
    await createAdmin({ email: "admin@local.jobportal" });
    const login = await adminLogin();
    expect(login.status).toBe(200);
    const headers = { Authorization: `Bearer ${login.body.token}` };
    const initial = await mongoose.connection.collection("adminauditlogs").countDocuments();
    const recruiter = await createRecruiter({ verificationStatus: "pending" });
    const response = await request(app).patch(`/api/v1/admin/recruiters/${recruiter._id}/verification`).set(headers).send({ status: "approved", note: "Reviewed" });
    expect(response.status).toBe(200);
    expect(response.headers["x-robots-tag"]).toMatch(/noindex/);
    expect(response.headers["cache-control"]).toMatch(/no-store/);
    expect(await mongoose.connection.collection("adminauditlogs").countDocuments()).toBeGreaterThan(initial);
  });
});
