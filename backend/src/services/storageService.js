import mongoose from "mongoose";

const BUCKET_NAME = "files";

function bucket() {
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB is not connected");
  return new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
}

function toObjectId(fileId) {
  if (!mongoose.isValidObjectId(fileId)) return null;
  return new mongoose.Types.ObjectId(fileId);
}

export async function save(buffer, { folder, ownerId, filename, contentType }) {
  if (!Buffer.isBuffer(buffer)) throw new TypeError("buffer must be a Buffer");
  if (!folder || !ownerId || !filename || !contentType) {
    throw new TypeError("folder, ownerId, filename and contentType are required");
  }

  const upload = bucket().openUploadStream(filename, {
    contentType,
    metadata: {
      folder: String(folder),
      ownerId: String(ownerId),
      filename: String(filename),
      contentType: String(contentType),
    },
  });
  await new Promise((resolve, reject) => {
    upload.once("finish", resolve);
    upload.once("error", reject);
    upload.end(buffer);
  });
  return upload.id;
}

export function getStream(fileId) {
  const id = toObjectId(fileId);
  if (!id) throw new TypeError("Invalid file id");
  return bucket().openDownloadStream(id);
}

export async function deleteFile(fileId) {
  const id = toObjectId(fileId);
  if (!id) return false;
  if (!(await getInfo(id))) return false;
  await bucket().delete(id);
  return true;
}

export async function getInfo(fileId) {
  const id = toObjectId(fileId);
  if (!id) return null;
  return bucket().find({ _id: id }).limit(1).next();
}

export const storageService = Object.freeze({
  save,
  getStream,
  delete: deleteFile,
  getInfo,
});
