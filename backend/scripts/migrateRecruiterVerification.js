import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(dirname, "../.env") });

const dryRun = process.argv.includes("--dry-run");
const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;
if (!uri) throw new Error("Set MONGO_URI, MONGODB_URI, or DATABASE_URL before running migration");

await mongoose.connect(uri);
try {
  const users = mongoose.connection.collection("users");
  const legacy = await users.find({ role: "recruiter", verificationStatus: { $exists: false } }).toArray();
  const updates = legacy.map((user) => ({
    updateOne: {
      filter: { _id: user._id, verificationStatus: { $exists: false } },
      update: {
        $set: { verificationStatus: user.recruiterVerified === true ? "approved" : "pending" },
        $unset: { recruiterVerified: "" },
      },
    },
  }));
  if (!dryRun && updates.length) await users.bulkWrite(updates);
  console.log(`${dryRun ? "Would migrate" : "Migrated"} ${updates.length} recruiter records`);
} finally {
  await mongoose.disconnect();
}
