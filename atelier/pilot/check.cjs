// Compatibility entry point. The runner explicitly refuses a configured pilot.
const { spawnSync } = require("node:child_process");
const job = spawnSync(
  "python3",
  ["-B", "qa/run.py", ...process.argv.slice(2)],
  { cwd: __dirname, stdio: "inherit" },
);
if (job.error) throw job.error;
process.exitCode = job.status ?? 1;
