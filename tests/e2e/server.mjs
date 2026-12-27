import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
const dir = mkdtempSync(join(tmpdir(), "smartbank-"));
const db = join(dir, "e2e.sqlite");
writeFileSync(db, "");
const options = {
  cwd: "backend",
  env: {
    ...process.env,
    APP_ENV: "local",
    APP_DEBUG: "false",
    DB_DATABASE: db,
    APP_CONFIG_CACHE: join(dir, "config.php"),
    MAIL_MAILER: "array",
    QUEUE_CONNECTION: "sync",
    DB_URL: "",
    DB_CONNECTION: "sqlite",
    APP_KEY: "base64:" + randomBytes(32).toString("base64"),
    SESSION_DRIVER: "database",
    CACHE_STORE: "database",
  },
  stdio: "inherit",
};
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
execFileSync(
  "php",
  ["artisan", "migrate", "--seed", "--no-interaction"],
  options,
);
const server = spawn(
  "php",
  [
    "artisan",
    "serve",
    "--no-reload",
    "--host=127.0.0.1",
    "--port=" + (process.env.TEST_API_PORT || "8000"),
    "--tries=1",
  ],
  options,
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.kill(signal));
server.on("exit", (code) => process.exit(code ?? 0));
