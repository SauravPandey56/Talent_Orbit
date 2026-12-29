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

  it("sets an HttpOnly admin session cookie that authenticates refresh session checks", async () => {
    const response = await adminLogin();
    expect(response.status).toBe(200);
    expect(response.headers["set-cookie"]).toEqual(expect.arrayContaining([
      expect.stringMatching(/admin_session=.*; Path=\/api;.*HttpOnly/i),
    ]));
    expect(response.headers["set-cookie"].join(";")).toMatch(/SameSite=Strict/i);
    expect(response.body.token).toBeDefined();
    const cookie = response.headers["set-cookie"].find((value) => value.startsWith("admin_session="));
    const session = await request(app).get("/api/admin-auth/me").set("Cookie", cookie.split(";")[0]);
    expect(session.status).toBe(200);
    expect(session.body.user.role).toBe("admin");
    const adminApi = await request(app).get("/api/v1/admin/analytics").set("Cookie", cookie.split(";")[0]);
    expect(adminApi.status).toBe(200);
  });

  it("clears the admin session cookie on logout and rejects it afterwards", async () => {
    const login = await adminLogin();
    const cookie = login.headers["set-cookie"].find((value) => value.startsWith("admin_session=")).split(";")[0];
    const logout = await request(app).post("/api/admin-auth/logout").set("Cookie", cookie);
    expect(logout.status).toBe(200);
    expect(logout.headers["set-cookie"].join(";")).toMatch(/admin_session=;/i);
    const session = await request(app).get("/api/admin-auth/me").set("Cookie", cookie);
    expect(session.status).toBe(401);
  });

  it("honors an empty allowlist and restricts a configured allowlist", async () => {
    const previous = process.env.ADMIN_IP_ALLOWLIST;
    try {
      process.env.ADMIN_IP_ALLOWLIST = "";
      const unrestricted = await request(app).get("/api/v1/admin/analytics").set("X-Forwarded-For", "203.0.113.9");
      expect(unrestricted.status).toBe(401);
      process.env.ADMIN_IP_ALLOWLIST = "203.0.113.10,198.51.100.0/24";
      const allowed = await request(app).get("/api/v1/admin/analytics").set("X-Forwarded-For", "203.0.113.10");
      const cidrAllowed = await request(app).get("/api/v1/admin/analytics").set("X-Forwarded-For", "198.51.100.20");
      const denied = await request(app).get("/api/v1/admin/analytics").set("X-Forwarded-For", "192.0.2.10");
      expect(allowed.status).toBe(401);
      expect(cidrAllowed.status).toBe(401);
      expect(denied.status).toBe(403);
    } finally {
      if (previous === undefined) delete process.env.ADMIN_IP_ALLOWLIST;
      else process.env.ADMIN_IP_ALLOWLIST = previous;
    }
  });

  it("checks browser origins when cross-site admin cookies are enabled", async () => {
    const previousSameSite = process.env.ADMIN_COOKIE_SAME_SITE;
    const previousOrigins = process.env.CLIENT_ORIGINS;
    try {
      process.env.ADMIN_COOKIE_SAME_SITE = "none";
      process.env.CLIENT_ORIGINS = "http://localhost:5173";
      const allowed = await request(app).post("/api/admin-auth/logout").set("Origin", "http://localhost:5173");
      const rejected = await request(app).post("/api/admin-auth/logout").set("Origin", "https://attacker.example");
      expect(allowed.status).toBe(401);
      expect(rejected.status).toBe(403);
      expect(rejected.body.error.code).toBe("ADMIN_ORIGIN_FORBIDDEN");
    } finally {
      if (previousSameSite === undefined) delete process.env.ADMIN_COOKIE_SAME_SITE;
      else process.env.ADMIN_COOKIE_SAME_SITE = previousSameSite;
      if (previousOrigins === undefined) delete process.env.CLIENT_ORIGINS;
      else process.env.CLIENT_ORIGINS = previousOrigins;
    }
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

  it("lists the audit log to admins only, newest first and paged", async () => {
    await createAdmin({ email: "admin@local.jobportal" });
    // Its own address, because earlier tests use up the sign-in limit.
    const login = await adminLogin().set("X-Forwarded-For", "203.0.113.80");
    expect(login.status).toBe(200);
    const headers = { Authorization: `Bearer ${login.body.token}` };
    const recruiter = await createRecruiter({ verificationStatus: "pending" });
    await request(app).patch(`/api/v1/admin/recruiters/${recruiter._id}/verification`).set(headers).send({ status: "approved" });

    const response = await request(app).get("/api/v1/admin/audit-logs?page=1&limit=1").set(headers);
    expect(response.status).toBe(200);
    expect(response.body.logs).toHaveLength(1);
    expect(response.body.logs[0]).toMatchObject({ method: "PATCH" });
    expect(response.body.logs[0].path).toContain(String(recruiter._id));
    expect(Object.keys(response.body.logs[0].actorId).sort()).toEqual(["_id", "name"]);
    expect(response.body.pages).toBeGreaterThan(1);

    expect((await request(app).get("/api/v1/admin/audit-logs")).status).toBe(401);
    expect((await request(app).get("/api/v1/admin/audit-logs").set(loginAs(await createRecruiter({ verified: true })))).status).toBe(403);
  });
});
