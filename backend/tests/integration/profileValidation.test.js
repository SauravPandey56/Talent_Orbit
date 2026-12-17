import request from "supertest";
import app from "../../src/app.js";
import { User } from "../../src/models/User.js";
import { createCandidate, createRecruiter, loginAs } from "../helpers/factories.js";

describe("profile updates", () => {
  it("ignores candidate company data because company fields are outside the candidate schema", async () => {
    const candidate = await createCandidate({ company: { name: "Original" } });
    const response = await request(app).put("/api/users/me").set(loginAs(candidate)).send({ company: { name: "Injected" } });
    const updated = await User.findById(candidate._id).lean();

    expect(response.status).toBe(200);
    expect(updated.company.name).toBe("Original");
  });

  it("does not allow any role to change their role through profile updates", async () => {
    const candidate = await createCandidate();
    const response = await request(app).put("/api/users/me").set(loginAs(candidate)).send({ role: "admin", name: "Updated Name" });
    const updated = await User.findById(candidate._id).lean();

    expect(response.status).toBe(200);
    expect(updated.role).toBe("candidate");
  });

  it("returns validation details for an invalid social URL", async () => {
    const candidate = await createCandidate();
    const response = await request(app).put("/api/users/me").set(loginAs(candidate)).send({ socialLinks: { linkedin: "not a url" } });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.details).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: "socialLinks.linkedin" }),
    ]));
  });

  it("allows a recruiter to update company name", async () => {
    const recruiter = await createRecruiter({ verified: true });
    const response = await request(app).put("/api/users/me").set(loginAs(recruiter)).send({ company: { name: "Orbit Systems" } });

    expect(response.status).toBe(200);
    expect(response.body.user.company.name).toBe("Orbit Systems");
  });
});
