
import mongoose from "mongoose";
import dns from "node:dns";

// Use public DNS without changing Windows system settings.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error("MONGO_URI is required");
  }

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected successfully");
  } catch (error) {
    const isSrvUri = /^mongodb\+srv:\/\//i.test(mongoUri);
    const code = error?.code;
    const syscall = error?.syscall || "";
    const message = error?.message || "";

    const isDnsFailure =
      ["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED"].includes(code) &&
      (/querySrv|resolveTxt|getaddrinfo/i.test(syscall) ||
        /querySrv|resolveTxt|getaddrinfo/i.test(message));

    if (isDnsFailure && isSrvUri) {
      throw new Error(
        "MongoDB SRV DNS lookup failed. Check cluster hostname and DNS connectivity."
      );
    }

    if (isDnsFailure) {
      throw new Error(
        `MongoDB hostname DNS lookup failed (${code}). Check MONGO_URI.`
      );
    }

    const safeCode =
      typeof code === "string" || typeof code === "number"
        ? ` (${code})`
        : "";

    throw new Error(
      `MongoDB connection failed${safeCode}. Check MONGO_URI, network access, and database credentials.`
    );
  }
}
