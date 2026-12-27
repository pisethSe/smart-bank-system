import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";
process.env.DEMO_PASSWORD ??= randomUUID();
// Use the same local origin that Next.js embeds at build time.
const origin = process.env.API_ORIGIN || "http://127.0.0.1:8000";
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
  throw new Error("Run end-to-end tests against a loopback API with a port.");
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 40000,
  use: {
    baseURL: "http://127.0.0.1:3100",
    viewport: { width: 1280, height: 800 },
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    },
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "node tests/e2e/server.mjs",
      url: origin + "/up",
      env: { TEST_API_PORT: new URL(origin).port },
      reuseExistingServer: false,
    },
    {
      command: "npm run start -- --hostname 127.0.0.1 --port 3100",
      url: "http://127.0.0.1:3100",
      reuseExistingServer: false,
    },
  ],
});
