import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const destination = path.resolve(
  "scrollcraft/builds/interiors/qa",
  process.argv[2] || "baseline",
);
await fs.mkdir(destination, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["phone", 390, 844],
  ]) {
    for (const reducedMotion of ["reduce", "no-preference"]) {
      const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion,
      });
      const page = await context.newPage();
      await page.goto(process.env.QA_URL || "http://127.0.0.1:3011", {
        waitUntil: "networkidle",
      });
      await page
        .locator('html[data-home-opening="complete"]')
        .waitFor({ timeout: 20000 });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(destination, `${name}-${reducedMotion}-home.png`),
      });
      for (const id of ["scene-03", "scene-07"]) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        await page.waitForTimeout(700);
        await page.screenshot({
          path: path.join(destination, `${name}-${reducedMotion}-${id}.png`),
        });
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}
console.log(destination);
