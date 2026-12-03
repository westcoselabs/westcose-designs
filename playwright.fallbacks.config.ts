import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  testMatch: "redesign.spec.ts",
  outputDir: "scrollcraft/builds/interiors/qa/redesign/fallbacks",
  reporter: [["line"], ["json", { outputFile: "scrollcraft/builds/interiors/qa/redesign/fallback-report.json" }]],
  use: { ...base.use, channel: undefined },
  projects: [
    { name: "Firefox", use: { browserName: "firefox" } },
    { name: "WebKit", use: { browserName: "webkit" } },
  ],
});
