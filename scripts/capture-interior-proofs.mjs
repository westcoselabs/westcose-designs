import fs from "node:fs/promises";
import { chromium } from "@playwright/test";
const root = process.env.QA_OUTPUT || "scrollcraft/builds/interiors/qa/proofs";
await fs.mkdir(root, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [size, width, height] of [
    ["desktop", 1440, 1000],
    ["phone", 390, 844],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    for (const [name, route] of [
      ["portfolio", "portfolio/"],
      ["brand-identity", "services/brand-identity/"],
      ["greenfield", "portfolio/greenfield/"],
      ["world", "portfolio/westcose-world/"],
    ]) {
      await page.goto(
        `${process.env.QA_URL || "http://127.0.0.1:3011"}/${route}`,
        { waitUntil: "networkidle" },
      );
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${root}/${size}-${name}-opening.png` });
      // Load native lazy images by visiting them, without activating high-resolution/media controls.
      for (const img of await page.locator("main img").all())
        if (await img.isVisible()) {
          await img.scrollIntoViewIfNeeded();
          await img.evaluate((image) => image.decode().catch(() => {}));
        }
      await page.locator("[data-site-footer]").scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${root}/${size}-${name}-close.png` });
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({
        path: `${root}/${size}-${name}-full.png`,
        fullPage: true,
      });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(root);
