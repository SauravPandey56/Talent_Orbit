import request from "supertest";
import app from "../../src/app.js";
import { createAdmin, createRecruiter, loginAs, loginAsAdmin } from "../helpers/factories.js";

const jobPayload = {
  title: "Platform Engineer",
  description: "Build reliable platform services.",
};

describe("recruiter verification", () => {
  it("blocks pending recruiters from posting jobs", async () => {
    const recruiter = await createRecruiter({ verificationStatus: "pending" });

    const response = await request(app).post("/api/jobs").set(loginAs(recruiter)).send(jobPayload);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ code: "RECRUITER_NOT_VERIFIED" });
  });

  it("allows approved recruiters to post jobs", async () => {
    const recruiter = await createRecruiter({ verificationStatus: "approved" });

    const response = await request(app).post("/api/jobs").set(loginAs(recruiter)).send(jobPayload);

    expect(response.status).toBe(201);
    expect(response.body.job.title).toBe(jobPayload.title);
  });

  it("blocks rejected recruiters from posting jobs", async () => {
    const recruiter = await createRecruiter({ verificationStatus: "rejected" });

    const response = await request(app).post("/api/jobs").set(loginAs(recruiter)).send(jobPayload);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ code: "RECRUITER_NOT_VERIFIED" });
  });

  it("allows a recruiter to post after an admin approves them", async () => {
    const recruiter = await createRecruiter({ verificationStatus: "pending" });
    const admin = await createAdmin();
    const approval = await request(app)
      .patch(`/api/v1/admin/recruiters/${recruiter._id}/verification`)
      .set(await loginAsAdmin(admin))
      .send({ status: "approved" });

    expect(approval.status).toBe(200);
    expect(approval.body.user.verificationStatus).toBe("approved");

    const posting = await request(app).post("/api/jobs").set(loginAs(recruiter)).send(jobPayload);
    expect(posting.status).toBe(201);
  });

  it("requires an admin for recruiter verification endpoints", async () => {
    const recruiter = await createRecruiter({ verificationStatus: "pending" });
    const otherRecruiter = await createRecruiter({ verificationStatus: "approved" });

    const response = await request(app)
      .patch(`/api/v1/admin/recruiters/${recruiter._id}/verification`)
      .set(loginAs(otherRecruiter))
      .send({ status: "approved" });

    expect(response.status).toBe(403);
  });

  it("requires a note when an admin rejects a recruiter", async () => {
    const recruiter = await createRecruiter({ verificationStatus: "pending" });
    const admin = await createAdmin();

    const response = await request(app)
      .patch(`/api/v1/admin/recruiters/${recruiter._id}/verification`)
      .set(await loginAsAdmin(admin))
      .send({ status: "rejected" });

    expect(response.status).toBe(400);
  });
});
