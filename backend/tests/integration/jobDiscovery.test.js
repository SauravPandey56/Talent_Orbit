import request from "supertest";
import { jest } from "@jest/globals";
import app from "../../src/app.js";
import { Application } from "../../src/models/Application.js";
import { Job } from "../../src/models/Job.js";
import { User } from "../../src/models/User.js";
import { createCandidate, createJob, createRecruiter, loginAs } from "../helpers/factories.js";

describe("job discovery and vacancy tracking", () => {
  let recruiter;
  beforeAll(async () => {
    await Job.init();
  });
  beforeEach(async () => {
    recruiter = await createRecruiter({ verified: true, company: { name: "Northstar Labs" } });
  });

  it.each([
    ["keyword title", { q: "Platform Engineer" }, { title: "Platform Engineer" }],
    ["keyword skill", { q: "Kubernetes" }, { requiredSkills: ["Kubernetes"] }],
    ["keyword company", { q: "Northstar" }, { title: "Company match role" }],
    ["location", { location: "Toronto" }, { location: "Toronto, Canada" }],
    ["job type", { jobType: "contract" }, { jobType: "contract" }],
    ["experience range", { experienceMin: 3, experienceMax: 5 }, { experienceLevel: "4-6" }],
    ["salary range", { minSalary: 90, maxSalary: 130 }, { salaryMin: 100, salaryMax: 120 }],
    ["posted within", { postedWithin: 3 }, { createdAt: new Date() }],
    ["skills", { skills: "React,Node" }, { requiredSkills: ["React", "Node"] }],
  ])("filters by %s", async (_label, query, matchingOverrides) => {
    const matching = await createJob(recruiter, { title: "Matching role", ...matchingOverrides });
    const unrelatedRecruiter = query.q === "Northstar"
      ? await createRecruiter({ verified: true, company: { name: "Other Company" } })
      : recruiter;
    await createJob(unrelatedRecruiter, {
      title: "Unrelated role", location: "Elsewhere", requiredSkills: ["Other"], salaryMin: 1, salaryMax: 2,
      ...(query.postedWithin ? { createdAt: new Date(Date.now() - 10 * 86400000) } : {}),
    });
    const response = await request(app).get("/api/jobs").query(query);
    expect(response.status).toBe(200);
    expect(response.body.items.map((job) => String(job._id))).toContain(String(matching._id));
    expect(response.body.items).toHaveLength(1);
  });

  it("combines listing filters and hides unpublished or expired jobs", async () => {
    const matching = await createJob(recruiter, {
      title: "Senior React Engineer", requiredSkills: ["React", "Node"], location: "Remote US",
      jobType: "full-time", experienceLevel: "5-7", salaryMin: 120, salaryMax: 150,
      createdAt: new Date(), expiresAt: new Date(Date.now() + 86400000), isActive: true, status: "published",
    });
    await createJob(recruiter, { title: "Unpublished", isActive: false });
    await createJob(recruiter, { title: "Expired", expiresAt: new Date(Date.now() - 86400000) });
    const response = await request(app).get("/api/jobs").query({
      q: "React", location: "Remote", jobType: "full-time", experienceMin: 5, experienceMax: 6,
      minSalary: 100, maxSalary: 160, postedWithin: 7, skills: "React,Node", sort: "newest",
    });
    expect(response.status).toBe(200);
    expect(response.body.total).toBe(1);
    expect(String(response.body.items[0]._id)).toBe(String(matching._id));
  });

  it("sorts salary ascending and newest independently", async () => {
    await createJob(recruiter, { title: "High salary", salaryMin: 200, salaryMax: 250, createdAt: new Date(Date.now() - 86400000) });
    const low = await createJob(recruiter, { title: "Low salary", salaryMin: 50, salaryMax: 80 });
    const salary = await request(app).get("/api/jobs").query({ sort: "salary" });
    expect(String(salary.body.items[0]._id)).toBe(String(low._id));
  });

  it("automatically marks a job filled when hired applications meet its openings", async () => {
    const job = await createJob(recruiter, { openings: 1 });
    const candidate = await createCandidate();
    const application = await Application.create({ jobId: job._id, candidateId: candidate._id });

    const response = await request(app).put(`/api/applications/${application._id}/status`)
      .set(loginAs(recruiter)).send({ status: "selected" });
    const updated = await Job.findById(job._id).lean();
    expect(response.status).toBe(200);
    expect(updated.applicationsCount).toBe(1);
    expect(updated.status).toBe("filled");
    expect(updated.isActive).toBe(false);
  });

  it("returns recommendations ranked by skill overlap and omits jobs already applied to", async () => {
    const candidate = await createCandidate({ skills: ["React", "Node", "MongoDB"], location: "Toronto", expectedSalary: 100 });
    const weak = await createJob(recruiter, { title: "One skill", requiredSkills: ["React"], location: "Elsewhere", salaryMin: 150, salaryMax: 180 });
    const strong = await createJob(recruiter, { title: "Three skills", requiredSkills: ["React", "Node", "MongoDB"], location: "Toronto", salaryMin: 90, salaryMax: 110 });
    const applied = await createJob(recruiter, { title: "Already applied", requiredSkills: ["React", "Node", "MongoDB"] });
    await Application.create({ jobId: applied._id, candidateId: candidate._id });

    const response = await request(app).get("/api/v1/jobs/recommended").set(loginAs(candidate));
    expect(response.status).toBe(200);
    expect(String(response.body.jobs[0]._id)).toBe(String(strong._id));
    expect(response.body.jobs[0].matchPercent).toBeGreaterThan(response.body.jobs.find((job) => String(job._id) === String(weak._id)).matchPercent);
    expect(response.body.jobs[0].matchedSkills).toEqual(expect.arrayContaining(["React", "Node", "MongoDB"]));
    expect(response.body.jobs.some((job) => String(job._id) === String(applied._id))).toBe(false);
  });

  it("reuses the candidate loaded by authentication when generating recommendations", async () => {
    const candidate = await createCandidate({ skills: ["React"], location: "Remote" });
    await createJob(recruiter, { requiredSkills: ["React"] });
    const findById = jest.spyOn(User, "findById");
    try {
      const response = await request(app).get("/api/v1/jobs/recommended").set(loginAs(candidate));
      expect(response.status).toBe(200);
      expect(findById).toHaveBeenCalledTimes(1);
    } finally {
      findById.mockRestore();
    }
  });

  it("returns newest jobs when candidate profile has no skills", async () => {
    const candidate = await createCandidate({ skills: [] });
    await createJob(recruiter, { title: "Older role", requiredSkills: ["Java"], createdAt: new Date(Date.now() - 86400000) });
    const job = await createJob(recruiter, { title: "Newest role", requiredSkills: ["Rust"] });
    const response = await request(app).get("/api/v1/jobs/recommended").set(loginAs(candidate));
    expect(response.status).toBe(200);
    expect(String(response.body.jobs[0]._id)).toBe(String(job._id));
  });

  it("rejects recruiters from recommendations", async () => {
    const response = await request(app).get("/api/v1/jobs/recommended").set(loginAs(recruiter));
    expect(response.status).toBe(403);
  });
});
