import { jest } from "@jest/globals";
import mongoose from "mongoose";
import { connectDB } from "../../src/config/db.js";

describe("MongoDB connection diagnostics", () => {
  afterEach(() => jest.restoreAllMocks());

  it("reports SRV DNS failures without exposing URI credentials", async () => {
    const dnsError = Object.assign(new Error("querySrv ECONNREFUSED _mongodb._tcp.cluster.example"), {
      code: "ECONNREFUSED",
      syscall: "querySrv",
    });
    jest.spyOn(mongoose, "connect").mockRejectedValue(dnsError);

    let thrown;
    try {
      await connectDB("mongodb+srv://portal-user:private-password@cluster.example/job_portal_saas");
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(Error);
    expect(thrown.message).toMatch(/SRV DNS lookup failed/i);
    expect(thrown.message).not.toContain("private-password");
  });
});
