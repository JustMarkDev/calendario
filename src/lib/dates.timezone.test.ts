import { test } from "bun:test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The runner's local time zone changes what "local calendar date" means. Re-run the
// property suite in zones with different DST rules, including a UTC+14 zone with none.
const ZONES = ["UTC", "Europe/Rome", "America/New_York", "Australia/Sydney", "Pacific/Kiritimati"];
const propertyFile = join(dirname(fileURLToPath(import.meta.url)), "dates.property.test.ts");

test(
  "date properties hold in every time zone",
  () => {
    for (const zone of ZONES) {
      const result = Bun.spawnSync([process.execPath, "test", propertyFile], {
        cwd: process.cwd(),
        env: { ...process.env, TZ: zone, EXPECT_TZ: zone },
        stdout: "pipe",
        stderr: "pipe",
      });
      if (result.exitCode !== 0) {
        const output = `${result.stdout.toString()}\n${result.stderr.toString()}`.trim();
        throw new Error(`date properties failed in ${zone} (exit ${result.exitCode}):\n${output}`);
      }
    }
  },
  { timeout: 120_000 },
);
