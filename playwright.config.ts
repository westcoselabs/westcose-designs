import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  timeout: 45000,
  outputDir: "scrollcraft/builds/interiors/qa/test-results",
  reporter: [
    ["list"],
    [
      "json",
      { outputFile: "scrollcraft/builds/interiors/qa/test-report.json" },
    ],
  ],
  use: {
    baseURL: process.env.QA_URL || "http://127.0.0.1:3011",
    browserName: "chromium",
    channel: "chrome",
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});
