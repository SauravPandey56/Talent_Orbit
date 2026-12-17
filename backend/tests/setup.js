import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import path from "path";
import { jest } from "@jest/globals";

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-with-sufficient-length";
  process.env.ADMIN_USERNAME = "test-admin";
  process.env.ADMIN_PASSWORD = "TestAdminPass!234";
  process.env.ADMIN_JWT_SECRET = "test-admin-jwt-secret-separate-from-user-token";
  process.env.ADMIN_PANEL_PATH = "/ops-test-path-segment-123456";
  process.env.MONGOMS_DOWNLOAD_DIR = path.resolve(process.cwd(), ".cache", "mongodb-binaries");
  process.env.MONGOMS_VERSION = "7.0.14";
  mongoServer = await MongoMemoryServer.create({ binary: { version: process.env.MONGOMS_VERSION } });
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer?.stop();
});

jest.setTimeout(180_000);
