import request from "supertest";
import app from "../../src/app.js";
import { createAdmin, createCandidate, createRecruiter, loginAs } from "../helpers/factories.js";

const password = "StrongPass!234";

describe("authentication", () => {
  it.each(["candidate", "recruiter"])("registers and logs in a %s", async (role) => {
    const email = `${role}@example.test`;
    const registration = await request(app).post("/api/auth/register").send({
      name: `Test ${role}`,
      email,
      password,
      role,
      companyName: role === "recruiter" ? "Orbit Labs" : undefined,
    });

    expect(registration.status).toBe(201);
    expect(registration.body.user).toMatchObject({ email, role });
    expect(registration.body.user.passwordHash).toBeUndefined();
    expect(registration.body.token).toEqual(expect.any(String));

    const login = await request(app).post("/api/auth/login").send({ email, password });
    expect(login.status).toBe(200);
    expect(login.body.user).toMatchObject({ email, role });
    expect(login.body.user.passwordHash).toBeUndefined();
    expect(login.body.token).toEqual(expect.any(String));
  });

  it("logs in an admin through the existing admin login route", async () => {
    await createAdmin({ email: "admin@local.jobportal" });
    const response = await request(app).post("/api/admin-auth/login").send({
      username: process.env.ADMIN_USERNAME,
      password: process.env.ADMIN_PASSWORD,
    });

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe("admin");
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.token).toEqual(expect.any(String));
  });

  it("supports authenticated requests for each role using bearer tokens", async () => {
    const users = await Promise.all([
      createCandidate({ email: "candidate-auth@example.test" }),
      createRecruiter({ verified: true, email: "recruiter-auth@example.test" }),
      createAdmin({ email: "admin-auth@example.test" }),
    ]);

    for (const user of users) {
      const response = await request(app)
        .get("/api/auth/me")
        .set(loginAs(user));
      expect(response.status).toBe(200);
      expect(response.body.user.role).toBe(user.role);
    }
  });

  it("returns the saved profile from /auth/me, so editing it later does not blank fields", async () => {
    const experience = [{ company: "Acme", title: "Engineer", startDate: new Date("2020-01-01") }];
    const candidate = await createCandidate({ headline: "Backend engineer", location: "Pune", phone: "12345", expectedSalary: 900000, experience });
    const response = await request(app).get("/api/auth/me").set(loginAs(candidate));
    expect(response.body.user).toMatchObject({ headline: "Backend engineer", location: "Pune", phone: "12345", expectedSalary: 900000, experience: [{ company: "Acme", title: "Engineer" }] });
    expect(response.body.user.passwordHash).toBeUndefined();
  });
});
