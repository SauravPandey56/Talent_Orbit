import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, "..");
const temporaryDir = await mkdtemp(path.join(os.tmpdir(), "talent-orbit-load-"));
const tokenFile = path.join(temporaryDir, "tokens.json");
const serverScript = path.join(__dirname, "loadTestServer.js");
const k6Script = path.join(backendDir, "load", "job-portal.k6.js");

let loadServer;
let loadTest;
let startupOutput = "";
let stderrOutput = "";
let baseUrl = "";
let stopping = false;

function stopProcess(child) {
  if (!child || child.exitCode !== null) return Promise.resolve();
  return new Promise((resolve) => {
    child.once("exit", resolve);
    child.kill();
  });
}

try {
  loadServer = spawn(process.execPath, [serverScript], {
    cwd: backendDir,
    env: { ...process.env, LOAD_TEST_TOKEN_FILE: tokenFile },
    stdio: ["ignore", "pipe", "pipe"],
  });
  loadServer.stdout.setEncoding("utf8");
  loadServer.stderr.setEncoding("utf8");
  loadServer.stdout.on("data", (chunk) => {
    startupOutput += chunk;
    const ready = startupOutput.match(/LOAD_TEST_READY=(http:\/\/127\.0\.0\.1:\d+)/);
    if (ready) baseUrl = ready[1];
    if (startupOutput.length > 2048) startupOutput = startupOutput.slice(-1024);
  });
  loadServer.stderr.on("data", (chunk) => {
    stderrOutput = `${stderrOutput}${chunk}`.slice(-8000);
  });
  loadServer.on("exit", (code, signal) => {
    if (stopping || !loadTest || loadTest.exitCode !== null) return;
    process.stderr.write(`Isolated app process exited during load: code=${code}, signal=${signal || "none"}\n${stderrOutput}\n`);
    loadTest.kill();
  });

  const deadline = Date.now() + 120_000;
  while (!baseUrl && Date.now() < deadline) {
    if (loadServer.exitCode !== null) throw new Error(stderrOutput || "Isolated load-test server exited before becoming ready");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!baseUrl) throw new Error(`Isolated load-test server did not become ready. ${stderrOutput}`);

  const health = await fetch(`${baseUrl}/api/v1/health`);
  if (!health.ok) throw new Error(`Isolated test health check failed with HTTP ${health.status}`);
  const maxVUs = Number(process.env.LOAD_TEST_MAX_VUS) || 10000;
  process.stdout.write(`Starting ramped k6 run: 100 to ${maxVUs.toLocaleString()} virtual users against in-memory MongoDB.\n`);

  loadTest = spawn("k6", ["run", "--log-output=none", "-e", `BASE_URL=${baseUrl}`, "-e", `TOKEN_FILE=${tokenFile}`, "-e", `MAX_VUS=${maxVUs}`, k6Script], {
    cwd: backendDir,
    stdio: "inherit",
  });
  const exitCode = await new Promise((resolve, reject) => {
    loadTest.once("error", reject);
    loadTest.once("exit", (code) => resolve(code ?? 1));
  });
  process.exitCode = exitCode;
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
} finally {
  stopping = true;
  if (loadTest && loadTest.exitCode === null) await stopProcess(loadTest);
  await stopProcess(loadServer);
  await rm(temporaryDir, { recursive: true, force: true });
}
