import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../src/models/User.js";
import { Job } from "../src/models/Job.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const tokenFile = process.env.LOAD_TEST_TOKEN_FILE;
if (!tokenFile) throw new Error("LOAD_TEST_TOKEN_FILE is required");

process.env.NODE_ENV = "load";
process.env.JWT_SECRET = randomBytes(32).toString("hex");
process.env.RATE_LIMIT_GLOBAL_MAX = "10000000";
process.env.RATE_LIMIT_WINDOW_MS = "60000";
process.env.MONGOMS_VERSION = process.env.MONGOMS_VERSION || "7.0.14";
process.env.MONGOMS_DOWNLOAD_DIR = path.resolve(__dirname, "../.cache/mongodb-binaries");

const mongo = await MongoMemoryServer.create({ binary: { version: process.env.MONGOMS_VERSION } });
let server;
let closing = false;

async function close() {
  if (closing) return;
  closing = true;
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop();
}

process.once("SIGINT", () => close().finally(() => process.exit(0)));
process.once("SIGTERM", () => close().finally(() => process.exit(0)));

try {
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Job.init()]);

  const recruiter = await User.create({
    name: "Isolated Load Test Recruiter",
    email: "load-test-recruiter@example.invalid",
    passwordHash: "not-used-by-load-test",
    role: "recruiter",
    verificationStatus: "approved",
    company: { name: "Load Test Company" },
  });

  const jobs = Array.from({ length: 1000 }, (_, index) => ({
    recruiterId: recruiter._id,
    title: `Load Test Role ${index + 1}`,
    description: "Backend and frontend job test data for an isolated load run.",
    requiredSkills: ["Node.js", "React", "MongoDB"],
    jobType: index % 2 ? "full-time" : "contract",
    salaryMin: 60 + (index % 40),
    salaryMax: 100 + (index % 60),
    experienceMin: 1,
    experienceMax: 8,
    location: index % 2 ? "Remote" : "Toronto",
    status: "published",
    isActive: true,
    expiresAt: null,
  }));
  await Job.insertMany(jobs, { ordered: false });

  const candidateIds = Array.from({ length: 10000 }, (_, index) => new mongoose.Types.ObjectId());
  const candidates = candidateIds.map((id, index) => ({
    _id: id,
    name: `Load Test Candidate ${index + 1}`,
    email: `load-test-candidate-${index + 1}@example.invalid`,
    passwordHash: "not-used-by-load-test",
    role: "candidate",
    skills: ["Node.js", "React", "MongoDB"],
    location: "Remote",
    expectedSalary: 90,
  }));
  const insertedCandidates = await User.insertMany(candidates, { ordered: false });
  const tokens = insertedCandidates.map((user) => jwt.sign(
    { role: "candidate", email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { subject: String(user._id), expiresIn: "1h" },
  ));
  await writeFile(tokenFile, JSON.stringify(tokens), { mode: 0o600 });

  const { default: app } = await import("../src/app.js");
  server = app.listen(0, "127.0.0.1", 16384, () => {
    const address = server.address();
    process.stdout.write(`LOAD_TEST_READY=http://127.0.0.1:${address.port}\n`);
  });
} catch (error) {
  process.stderr.write(`Isolated load-test server failed to start: ${error.message}\n`);
  await close();
  process.exitCode = 1;
}
