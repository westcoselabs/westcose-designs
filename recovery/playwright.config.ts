import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: ".",
  testMatch: "browser.spec.ts",
  outputDir: "../output/recovery/qa/test-results",
  use: { browserName: "chromium", screenshot: "only-on-failure" },
  workers: 1,
  reporter: "list",
});
