import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const ROOT = path.resolve(new URL(".", import.meta.url).pathname, "../..");
const WEB_PORT = 5283;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  use: { baseURL: `http://localhost:${WEB_PORT}`, trace: "on-first-retry", screenshot: "only-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm --filter web exec next dev -p ${WEB_PORT}`,
    cwd: ROOT,
    port: WEB_PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // No key on purpose: e2e never calls Pricemend — the demo fixtures answer, so tests are offline and free.
    env: { PRICEMEND_API_KEY: "", NEXT_DIST_DIR: ".next-e2e", NEXT_PUBLIC_DEMO_SEED: "0" },
    stdout: "pipe",
  },
});
