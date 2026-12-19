import { User } from "../../src/models/User.js";
import { Job } from "../../src/models/Job.js";
import { signAccessToken } from "../../src/utils/jwt.js";
import { AdminSession } from "../../src/models/AdminSession.js";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

const DEFAULT_PASSWORD = "FactoryPass!234";

async function createUser(role, fields = {}) {
  const passwordHash = await User.hashPassword(fields.password || DEFAULT_PASSWORD);
  return User.create({
    name: fields.name || `Test ${role}`,
    email: fields.email || `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
    passwordHash,
    role,
    ...fields,
    passwordHash,
  });
}

export function createCandidate(overrides = {}) {
  return createUser("candidate", overrides);
}

export function createRecruiter({ verified, verificationStatus, ...overrides } = {}) {
  const status = verificationStatus || (verified ? "approved" : "pending");
  return createUser("recruiter", {
    ...overrides,
    company: {
      name: `${overrides.name || "Test recruiter"} Company`,
      ...(overrides.company || {}),
    },
    verificationStatus: status,
    recruiterVerified: status === "approved",
  });
}

export function createAdmin(overrides = {}) {
  return createUser("admin", overrides);
}

export function createJob(recruiter, overrides = {}) {
  return Job.create({
    recruiterId: recruiter._id,
    title: "Software Engineer",
    description: "Build and maintain software.",
    ...overrides,
  });
}

export function loginAs(user) {
  return { authorization: `Bearer ${signAccessToken(user)}` };
}

export async function loginAsAdmin(user) {
  const jti = randomUUID();
  const token = jwt.sign(
    { sub: String(user._id), role: "admin", typ: "admin", name: user.name, jti },
    process.env.ADMIN_JWT_SECRET,
    { expiresIn: "30m", issuer: "talent-orbit-admin" },
  );
  await AdminSession.create({ jti, adminId: user._id, expiresAt: new Date(Date.now() + 30 * 60 * 1000) });
  return { authorization: `Bearer ${token}` };
}
