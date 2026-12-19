import request from "supertest";
import mongoose from "mongoose";
import app from "../../src/app.js";
import { Application } from "../../src/models/Application.js";
import { Job } from "../../src/models/Job.js";
import { User } from "../../src/models/User.js";
import { createAdmin, createCandidate, createJob, createRecruiter, loginAs, loginAsAdmin } from "../helpers/factories.js";

describe("saved jobs and recruiter deletion", () => {
  it("saves a job idempotently", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);

    const first = await request(app).post(`/api/users/me/saved-jobs/${job._id}`).set(loginAs(candidate));
    const second = await request(app).post(`/api/users/me/saved-jobs/${job._id}`).set(loginAs(candidate));
    const saved = await User.findById(candidate._id).lean();

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(saved.savedJobs).toHaveLength(1);
  });

  it("returns 409 when adding the 51st distinct saved job", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const jobs = await Promise.all(Array.from({ length: 51 }, (_, index) =>
      createJob(recruiter, { title: `Job ${index}`, description: `Description ${index}` })
    ));
    await User.findByIdAndUpdate(candidate._id, { savedJobs: jobs.slice(0, 50).map((job) => job._id) });

    const response = await request(app).post(`/api/users/me/saved-jobs/${jobs[50]._id}`).set(loginAs(candidate));
    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "SAVED_LIMIT_REACHED" } });
  });

  it("rejects an invalid job id before querying", async () => {
    const candidate = await createCandidate();
    const response = await request(app).post("/api/users/me/saved-jobs/nope").set(loginAs(candidate));
    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "INVALID_ID" } });
  });

  it("cleans saved references and closes application history when admin deletes a recruiter", async () => {
    const recruiter = await createRecruiter({ verified: true });
    const admin = await createAdmin();
    const candidate = await createCandidate();
    const job = await createJob(recruiter);
    const application = await Application.create({ jobId: job._id, candidateId: candidate._id });
    await User.findByIdAndUpdate(candidate._id, { $addToSet: { savedJobs: job._id } });

    const deleted = await request(app).delete(`/api/admin/users/${recruiter._id}`).set(await loginAsAdmin(admin));
    const userAfter = await User.findById(candidate._id).lean();
    const applicationAfter = await Application.findById(application._id).lean();
    const list = await request(app).get("/api/users/me/saved-jobs").set(loginAs(candidate));

    expect(deleted.status).toBe(200);
    expect(userAfter.savedJobs).not.toContainEqual(job._id);
    expect(applicationAfter).toBeTruthy();
    expect(applicationAfter.status).toBe("job_closed");
    expect(list.body.jobs).toEqual([]);
  });

  it("removes dangling job references from saved list and database", async () => {
    const candidate = await createCandidate();
    const missingJobId = new mongoose.Types.ObjectId();
    await User.findByIdAndUpdate(candidate._id, { savedJobs: [missingJobId] });

    const response = await request(app).get("/api/users/me/saved-jobs").set(loginAs(candidate));
    const updated = await User.findById(candidate._id).lean();
    expect(response.body.jobs).toEqual([]);
    expect(updated.savedJobs).toEqual([]);
  });
});
