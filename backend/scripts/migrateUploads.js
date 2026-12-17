import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "../src/config/db.js";
import { User } from "../src/models/User.js";
import { storageService } from "../src/services/storageService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, "..");
dotenv.config({ path: path.join(backendDir, ".env") });

const dryRun = process.argv.includes("--dry-run");
const uploadRoot = path.resolve(backendDir, process.env.UPLOAD_DIR || "uploads");

function legacyPath(value, expectedFolder) {
  if (typeof value !== "string" || !value.trim()) return null;
  let pathname;
  try {
    pathname = new URL(value, "http://local").pathname;
    pathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const prefix = `/uploads/${expectedFolder}/`;
  if (!pathname.startsWith(prefix)) return null;
  const filename = path.basename(pathname.slice(prefix.length));
  if (!filename || filename === "." || filename === "..") return null;
  const sourcePath = path.resolve(uploadRoot, expectedFolder, filename);
  const allowedRoot = path.resolve(uploadRoot) + path.sep;
  if (!sourcePath.startsWith(allowedRoot)) return null;
  return { filename, sourcePath };
}

const references = [
  { urlPath: "resume.url", idPath: "resume.fileId", folder: "resumes", contentType: "application/pdf" },
  { urlPath: "avatarUrl", idPath: "avatarFileId", folder: "images" },
  { urlPath: "company.logoUrl", idPath: "company.logoFileId", folder: "images" },
  { urlPath: "company.bannerUrl", idPath: "company.bannerFileId", folder: "images" },
];

function readPath(object, dottedPath) {
  return dottedPath.split(".").reduce((value, key) => value?.[key], object);
}

async function migrateReference(user, reference, stats, sourceFilesToRemove) {
  const oldUrl = readPath(user, reference.urlPath);
  if (!oldUrl) return;

  const existingFileId = readPath(user, reference.idPath);
  const existingFile = existingFileId ? await storageService.getInfo(existingFileId) : null;
  if (existingFile) {
    if (!dryRun) {
      const updateResult = await User.collection.updateOne(
        { _id: user._id, [reference.urlPath]: oldUrl, [reference.idPath]: existingFileId },
        { $unset: { [reference.urlPath]: "" } }
      );
      const legacy = legacyPath(oldUrl, reference.folder);
      if (legacy && updateResult.matchedCount === 1) sourceFilesToRemove.add(legacy.sourcePath);
    }
    stats.alreadyMigrated += 1;
    return;
  }

  const legacy = legacyPath(oldUrl, reference.folder);
  if (!legacy) {
    stats.skipped += 1;
    console.warn(`Skipped user ${user._id}: unsupported local file URL in ${reference.urlPath}`);
    return;
  }

  let buffer;
  try {
    buffer = await fs.readFile(legacy.sourcePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      stats.missing += 1;
      console.warn(`Missing source file for user ${user._id}: ${legacy.sourcePath}`);
      return;
    }
    throw error;
  }

  const folder = reference.folder === "images"
    ? reference.urlPath === "avatarUrl" ? "avatars" : "logos"
    : "resumes";
  const contentType = reference.contentType || ({
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
    ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif",
  }[path.extname(legacy.filename).toLowerCase()] || "application/octet-stream");

  if (dryRun) {
    stats.planned += 1;
    console.log(`Would migrate ${user._id} ${reference.urlPath} -> ${folder}/${legacy.filename}`);
    return;
  }

  const fileId = await storageService.save(buffer, {
    folder,
    ownerId: user._id,
    filename: legacy.filename,
    contentType,
  });
  const updateResult = await User.collection.updateOne(
    { _id: user._id, [reference.urlPath]: oldUrl, [reference.idPath]: { $exists: false } },
    {
      $set: { [reference.idPath]: fileId },
      $unset: { [reference.urlPath]: "" },
    }
  );
  if (updateResult.matchedCount !== 1) {
    await storageService.delete(fileId);
    stats.skipped += 1;
    return;
  }
  sourceFilesToRemove.add(legacy.sourcePath);
  stats.migrated += 1;
}

async function main() {
  await connectDB(process.env.MONGO_URI);
  const users = await User.collection.find({}).toArray();
  const stats = { migrated: 0, planned: 0, alreadyMigrated: 0, missing: 0, skipped: 0 };
  const sourceFilesToRemove = new Set();
  for (const user of users) {
    for (const reference of references) {
      await migrateReference(user, reference, stats, sourceFilesToRemove);
    }
  }
  if (!dryRun) {
    for (const sourcePath of sourceFilesToRemove) {
      await fs.unlink(sourcePath).catch((error) => {
        console.warn(`Migration completed, but could not remove ${sourcePath}: ${error.message}`);
      });
    }
  }
  console.log(`${dryRun ? "Dry run" : "Migration"} complete: ${JSON.stringify(stats)}`);
}

main()
  .catch((error) => {
    console.error("Upload migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  });
