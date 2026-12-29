import request from "supertest";
import app from "../../src/app.js";
import { createAdmin, createCandidate, createJob, createRecruiter, loginAs, loginAsAdmin } from "../helpers/factories.js";

describe("public job data and filtering", () => {
  it("does not expose recruiter contact or verification data on public job details or list", async () => {
    const recruiter = await createRecruiter({
      verified: true,
      email: "private-contact@example.test",
      phone: "+15555550123",
      verificationNote: "private review note",
    });
    const job = await createJob(recruiter);

    const [detail, list] = await Promise.all([
      request(app).get(`/api/jobs/${job._id}`),
      request(app).get("/api/jobs"),
    ]);

    expect(detail.status).toBe(200);
    expect(list.status).toBe(200);
    for (const response of [detail, list]) {
      const recruiterJson = response === detail ? response.body.job.recruiterId : response.body.items[0].recruiterId;
      expect(JSON.stringify(recruiterJson)).not.toContain("private-contact@example.test");
      expect(recruiterJson).not.toHaveProperty("email");
      expect(recruiterJson).not.toHaveProperty("phone");
      expect(recruiterJson).not.toHaveProperty("verificationStatus");
      expect(recruiterJson).not.toHaveProperty("verificationNote");
      expect(recruiterJson).not.toHaveProperty("passwordHash");
    }
  });

  it.each([
    ["min only", { minSalary: 100 }, [[50, 100], [100, 150]], [[0, 50]]],
    ["max only", { maxSalary: 100 }, [[50, 100], [100, 150]], [[101, 200]]],
    ["both bounds", { minSalary: 80, maxSalary: 120 }, [[80, 120], [50, 100], [100, 150]], [[0, 79], [121, 200]]],
  ])("filters salary correctly (%s)", async (_label, params, included, excluded) => {
    const recruiter = await createRecruiter({ verified: true });
    for (const [salaryMin, salaryMax] of included) await createJob(recruiter, { salaryMin, salaryMax });
    for (const [salaryMin, salaryMax] of excluded) await createJob(recruiter, { salaryMin, salaryMax });

    const response = await request(app).get("/api/jobs").query(params);
    expect(response.status).toBe(200);
    expect(response.body.total).toBe(included.length);
    expect(response.body.items).toHaveLength(included.length);
  });

  it("lists public companies with their open jobs and no private data", async () => {
    const company = (name) => ({ name, description: "About us" });
    const hiring = await createRecruiter({ verified: true, email: "secret@example.test", company: company("Hiring Co") });
    const idle = await createRecruiter({ verified: true, company: company("Idle Co") });
    await createRecruiter({ verificationStatus: "pending", company: company("Pending Co") });
    await createRecruiter({ verified: true, isBlocked: true, company: company("Blocked Co") });
    const rejected = await createRecruiter({ verificationStatus: "rejected", company: company("Rejected Co") });
    const job = await createJob(hiring);
    await createJob(hiring, { isActive: false });
    await createJob(rejected);

    const all = await request(app).get("/api/jobs/companies");
    expect(all.status).toBe(200);
    expect(all.body.items).toEqual([
      { _id: String(hiring._id), name: "Hiring Co", description: "About us", openJobs: 1 },
      { _id: String(idle._id), name: "Idle Co", description: "About us", openJobs: 0 },
    ]);

    const second = await request(app).get("/api/jobs/companies").query({ page: 2, limit: 1 });
    expect(second.body).toMatchObject({ page: 2, pages: 2, total: 2, items: [{ name: "Idle Co" }] });
    expect((await request(app).get("/api/jobs/companies").query({ page: 0 })).status).toBe(400);

    const jobs = await request(app).get("/api/jobs").query({ company: String(hiring._id) });
    expect(jobs.body.items.map((item) => item._id)).toEqual([String(job._id)]);
    expect((await request(app).get("/api/jobs").query({ company: "nope" })).status).toBe(400);
  });

  it("returns an empty company list when none are listed", async () => {
    const response = await request(app).get("/api/jobs/companies");
    expect(response.body).toMatchObject({ total: 0, items: [] });
  });

  it("rejects invalid salary bounds", async () => {
    const negative = await request(app).get("/api/jobs").query({ minSalary: -1 });
    const nonNumeric = await request(app).get("/api/jobs").query({ maxSalary: "abc" });
    const reversed = await request(app).get("/api/jobs").query({ minSalary: 200, maxSalary: 100 });

    expect(negative.status).toBe(400);
    expect(nonNumeric.status).toBe(400);
    expect(reversed.status).toBe(400);
  });

  it("returns a structured invalid id error before looking up a job", async () => {
    const response = await request(app).get("/api/jobs/not-an-object-id");
    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "INVALID_ID" } });
  });

  it("returns 404 for an unknown valid job id", async () => {
    const mongoose = await import("mongoose");
    const response = await request(app).get(`/api/jobs/${new mongoose.default.Types.ObjectId()}`);
    expect(response.status).toBe(404);
  });

  it("keeps recruiter contact info visible to the owning recruiter and admin", async () => {
    const recruiter = await createRecruiter({ verified: true, email: "owner@example.test", phone: "+15555550124" });
    const admin = await createAdmin();
    const job = await createJob(recruiter);

    const owner = await request(app).get(`/api/jobs/${job._id}`).set(loginAs(recruiter));
    const adminResponse = await request(app).get(`/api/jobs/${job._id}`).set(await loginAsAdmin(admin));
    const publicResponse = await request(app).get(`/api/jobs/${job._id}`);

    expect(owner.body.job.recruiterId.email).toBe("owner@example.test");
    expect(adminResponse.body.job.recruiterId.email).toBe("owner@example.test");
    expect(publicResponse.body.job.recruiterId).not.toHaveProperty("email");
  });

  it("keeps recruiter contact info hidden from candidates who applied", async () => {
    const recruiter = await createRecruiter({ verified: true, email: "applied-owner@example.test" });
    const candidate = await createCandidate();
    const job = await createJob(recruiter);
    await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate));

    const response = await request(app).get(`/api/jobs/${job._id}`).set(loginAs(candidate));
    expect(response.status).toBe(200);
    expect(response.body.job.recruiterId).not.toHaveProperty("email");
    expect(response.body.job.recruiterId.company).toHaveProperty("name");
  });
});
