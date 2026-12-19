import mongoose from "mongoose";
import request from "supertest";
import app from "../../src/app.js";
import { Application } from "../../src/models/Application.js";
import { User } from "../../src/models/User.js";
import { createAdmin, createCandidate, createJob, createRecruiter, loginAs, loginAsAdmin } from "../helpers/factories.js";

function parseBinary(response, callback) {
  const chunks = [];
  response.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
  response.on("end", () => callback(null, Buffer.concat(chunks)));
}

const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/" +
    "l8sAAAAASUVORK5CYII=",
  "base64",
);

async function addGridFsFile({ folder, ownerId, filename, contentType = "application/pdf", data = "%PDF-1.7 test" }) {
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "files" });
  const upload = bucket.openUploadStream(filename, {
    metadata: { folder, ownerId: String(ownerId), contentType },
  });
  const fileId = upload.id;
  await new Promise((resolve, reject) => {
    upload.once("finish", resolve);
    upload.once("error", reject);
    upload.end(Buffer.from(data));
  });
  return fileId;
}

async function candidateWithResume(email = "resume-owner@example.test") {
  const candidate = await createCandidate({ email });
  const fileId = await addGridFsFile({ folder: "resumes", ownerId: candidate._id, filename: "resume.pdf" });
  await User.collection.updateOne(
    { _id: candidate._id },
    { $set: { resume: { fileId, originalName: "resume.pdf", uploadedAt: new Date() } } }
  );
  return { candidate, fileId };
}

describe("file access", () => {
  it("lets a candidate fetch their own resume", async () => {
    const { candidate, fileId } = await candidateWithResume();

    const response = await request(app)
      .get(`/api/v1/files/resume/${fileId}`)
      .set(loginAs(candidate))
      .buffer(true)
      .parse(parseBinary);

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/^application\/pdf/);
    expect(response.headers["content-disposition"]).toMatch(/^inline/);
    expect(response.body.toString()).toContain("%PDF-1.7");
  });

  it("stores uploaded resumes in GridFS and returns a file id", async () => {
    const candidate = await createCandidate();
    const response = await request(app)
      .post("/api/users/me/resume")
      .set(loginAs(candidate))
      .attach("resume", Buffer.from("%PDF-1.7 upload test"), {
        filename: "candidate.pdf",
        contentType: "application/pdf",
      });

    expect(response.status).toBe(200);
    expect(response.body.user.resume.fileId).toMatch(/^[a-f\d]{24}$/i);
    const stored = await request(app)
      .get(`/api/v1/files/resume/${response.body.user.resume.fileId}`)
      .set(loginAs(candidate))
      .buffer(true)
      .parse(parseBinary);
    expect(stored.status).toBe(200);
    expect(stored.body.toString()).toContain("upload test");
  });

  it("stores uploaded avatars in GridFS and returns a public file URL", async () => {
    const candidate = await createCandidate();
    const response = await request(app)
      .post("/api/users/me/avatar")
      .set(loginAs(candidate))
      .attach("image", tinyPng, {
        filename: "avatar.png",
        contentType: "image/png",
      });

    expect(response.status).toBe(200);
    expect(response.body.imageUrl).toBe(`/api/v1/files/public/${response.body.fileId}`);
    const image = await request(app).get(response.body.imageUrl);
    expect(image.status).toBe(200);
    expect(image.headers["content-type"]).toMatch(/^image\/png/);
  });

  it("rejects image uploads with a valid extension but invalid magic bytes", async () => {
    const candidate = await createCandidate();
    const response = await request(app)
      .post("/api/users/me/avatar")
      .set(loginAs(candidate))
      .attach("image", Buffer.from("not a png"), {
        filename: "avatar.png",
        contentType: "image/png",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/valid image/i);
  });

  it("lets a recruiter fetch a candidate resume when they own an applied-to job", async () => {
    const [{ candidate, fileId }, recruiter] = await Promise.all([
      candidateWithResume(),
      createRecruiter({ verified: true }),
    ]);
    const job = await createJob(recruiter);
    await Application.create({ candidateId: candidate._id, jobId: job._id });

    const response = await request(app)
      .get(`/api/v1/files/resume/${fileId}`)
      .set(loginAs(recruiter));

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/^application\/pdf/);
  });

  it("hides a resume from an unrelated recruiter", async () => {
    const [{ fileId }, recruiter] = await Promise.all([
      candidateWithResume(),
      createRecruiter({ verified: true }),
    ]);

    const response = await request(app)
      .get(`/api/v1/files/resume/${fileId}`)
      .set(loginAs(recruiter));

    expect(response.status).toBe(404);
  });

  it("requires authentication to fetch a resume", async () => {
    const { fileId } = await candidateWithResume();

    const response = await request(app).get(`/api/v1/files/resume/${fileId}`);

    expect(response.status).toBe(401);
  });

  it("allows an admin to fetch a resume", async () => {
    const [{ fileId }, admin] = await Promise.all([
      candidateWithResume(),
      createAdmin(),
    ]);

    const response = await request(app)
      .get(`/api/v1/files/resume/${fileId}`)
      .set(await loginAsAdmin(admin));

    expect(response.status).toBe(200);
  });

  it("does not serve files from the old uploads path", async () => {
    const response = await request(app)
      .get("/uploads/resumes/resume_69d3e95020d1871cfad3bc56_1775495542661.pdf");

    expect(response.status).toBe(404);
  });

  it("refuses to serve a resume through the public file route", async () => {
    const { fileId } = await candidateWithResume();

    const response = await request(app).get(`/api/v1/files/public/${fileId}`);

    expect(response.status).toBe(404);
  });

  it.each(["avatars", "logos"])("serves a public %s image", async (folder) => {
    const owner = await createCandidate();
    const fileId = await addGridFsFile({
      folder,
      ownerId: owner._id,
      filename: "public.png",
      contentType: "image/png",
      data: Buffer.from([137, 80, 78, 71]),
    });

    const response = await request(app).get(`/api/v1/files/public/${fileId}`);

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/^image\/png/);
  });
});
