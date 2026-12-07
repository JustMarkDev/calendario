/**
 * E2E smoke runner for the Expo web UI.
 *
 * Starts `bun run web`, waits for http://127.0.0.1:8081, then drives the real
 * Ardia browser through its CLI:
 *   ardia browse open http://127.0.0.1:8081
 *   ardia browse script < e2e/ardia/smoke.js
 *
 * Requires the Ardia app and its `ardia` command on PATH.
 */
import { spawn, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const scriptPath = join(root, "e2e", "ardia", "smoke.js");
const url = "http://127.0.0.1:8081";
const isWindows = process.platform === "win32";

const log = (message) => console.log(`[e2e] ${message}`);

function stopServer(server) {
  if (!server || server.exitCode !== null) return;
  if (isWindows) {
    spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"], { stdio: "ignore" });
  } else {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {
      server.kill("SIGTERM");
    }
  }
}

async function waitForServer(server) {
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`bun run web exited with code ${server.exitCode} before ${url} was ready`);
    }
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2_000) });
      if (response.ok) return;
    } catch {
      // Metro is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`timed out waiting for ${url}; is port 8081 free?`);
}

function ardia(args, input) {
  log(`ardia ${args.join(" ")}`);
  const result = spawnSync("ardia", args, {
    cwd: root,
    input,
    encoding: "utf8",
    stdio: ["pipe", "inherit", "inherit"],
    // Windows command-line shims for the CLI are .cmd files, which need a shell.
    shell: isWindows,
  });
  if (result.error) {
    throw new Error(
      `could not run the Ardia CLI (${result.error.message}). Install Ardia and its Command Line plugin, then retry.`,
    );
  }
  if (result.status !== 0) {
    throw new Error(`ardia ${args.join(" ")} exited with code ${result.status}`);
  }
}

log(`starting bun run web in ${root}`);
const server = spawn("bun", ["run", "web"], {
  cwd: root,
  stdio: ["ignore", "inherit", "inherit"],
  env: { ...process.env, BROWSER: "none", CI: "1" },
  detached: !isWindows,
});

let failed = false;
try {
  await waitForServer(server);
  log(`${url} is ready`);

  ardia(["browse", "open", url]);
  ardia(["browse", "script"], readFileSync(scriptPath));
  log("smoke test passed");
} catch (error) {
  failed = true;
  console.error(`[e2e] ${error.message}`);
} finally {
  stopServer(server);
}

process.exitCode = failed ? 1 : 0;
