import request from "supertest";
import app from "../../src/app.js";
import { Application } from "../../src/models/Application.js";
import { Job } from "../../src/models/Job.js";
import { User } from "../../src/models/User.js";
import { storageService } from "../../src/services/storageService.js";
import { createCandidate, createJob, createRecruiter, loginAs } from "../helpers/factories.js";

async function saveResume(candidate, filename = "resume.pdf") {
  return storageService.save(Buffer.from("%PDF-1.7 test resume"), {
    folder: "resumes", ownerId: candidate._id, filename, contentType: "application/pdf",
  });
}

describe("application lifecycle", () => {
  it("requires a resume before applying", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const response = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate));
    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "RESUME_REQUIRED" } });
  });

  it("creates an application with a resume snapshot and status history", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const resumeFileId = await saveResume(candidate);

    const response = await request(app).post(`/api/applications/apply/${job._id}`)
      .set(loginAs(candidate)).send({ resumeFileId, coverLetter: "I am interested in this role." });

    expect(response.status).toBe(201);
    expect(String(response.body.application.resumeFileId)).toBe(String(resumeFileId));
    expect(String(response.body.application.recruiterId)).toBe(String(recruiter._id));
    expect(response.body.application.statusHistory).toHaveLength(1);
    expect(response.body.application.coverLetter).toBe("I am interested in this role.");
  });

  it("rejects an application when the candidate has no resume", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const response = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate));
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("RESUME_REQUIRED");
  });

  it("returns 409 ALREADY_APPLIED on a duplicate application", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const resumeFileId = await saveResume(candidate);
    const first = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate)).send({ resumeFileId });
    const second = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate)).send({ resumeFileId });

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe("ALREADY_APPLIED");
  });

  it("prevents another recruiter from changing an application status", async () => {
    const candidate = await createCandidate();
    const owner = await createRecruiter({ verified: true });
    const other = await createRecruiter({ verified: true });
    const job = await createJob(owner);
    const resumeFileId = await saveResume(candidate);
    const applied = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate)).send({ resumeFileId });

    const response = await request(app).put(`/api/applications/${applied.body.application._id}/status`)
      .set(loginAs(other)).send({ status: "shortlisted" });
    expect(response.status).toBe(403);
  });

  it("rejects invalid transitions and records successful status changes", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const application = await Application.create({ jobId: job._id, candidateId: candidate._id, status: "rejected" });
    const invalid = await request(app).put(`/api/applications/${application._id}/status`)
      .set(loginAs(recruiter)).send({ status: "selected" });
    expect(invalid.status).toBe(400);

    application.status = "shortlisted";
    await application.save();
    const valid = await request(app).put(`/api/applications/${application._id}/status`)
      .set(loginAs(recruiter)).send({ status: "interview", note: "Schedule a call" });
    expect(valid.status).toBe(200);
    expect(valid.body.application.statusHistory.at(-1)).toMatchObject({ status: "interview", note: "Schedule a call" });
  });

  it("lets a candidate withdraw an early-stage application without freeing the reapply slot", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const resumeFileId = await saveResume(candidate);
    const applied = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate)).send({ resumeFileId });
    const withdrawn = await request(app).patch(`/api/applications/${applied.body.application._id}/withdraw`).set(loginAs(candidate));
    const duplicate = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate)).send({ resumeFileId });

    expect(withdrawn.status).toBe(200);
    expect(withdrawn.body.application.status).toBe("withdrawn");
    expect(duplicate.status).toBe(409);
  });

  it("keeps the application resume snapshot when the profile resume changes", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const original = await saveResume(candidate, "original.pdf");
    const replacement = await saveResume(candidate, "replacement.pdf");
    const response = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate)).send({ resumeFileId: original });
    await User.findByIdAndUpdate(candidate._id, { "resume.fileId": replacement });
    const stored = await Application.findById(response.body.application._id).lean();

    expect(String(stored.resumeFileId)).toBe(String(original));
    expect(String(stored.resumeFileId)).not.toBe(String(replacement));
  });

  it("serves a snapshot resume to a recruiter whose candidate applied to their job", async () => {
    const candidate = await createCandidate();
    const recruiter = await createRecruiter({ verified: true });
    const job = await createJob(recruiter);
    const resumeFileId = await saveResume(candidate);
    const applied = await request(app).post(`/api/applications/apply/${job._id}`).set(loginAs(candidate)).send({ resumeFileId });
    await User.findByIdAndUpdate(candidate._id, { $unset: { "resume.fileId": 1 } });

    const response = await request(app).get(`/api/v1/files/resume/${resumeFileId}`).set(loginAs(recruiter));
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("application/pdf");
    expect(await Application.findById(applied.body.application._id)).toBeTruthy();
  });
});
