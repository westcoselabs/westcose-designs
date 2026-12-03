import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const output = "scrollcraft/builds/interiors/qa/phase6";
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 1000 },
    });
    await page.goto("http://127.0.0.1:3011/services/game-artwork/");
    await page.evaluate(() => document.fonts.ready);
    await page
      .locator(".wi-service-opening img")
      .evaluate((image) => image.decode());
    await page.screenshot({ path: `${output}/game-service-${width}.png` });
    await page.goto("http://127.0.0.1:3011/portfolio/westcose-world/");
    const sign = page.locator("#world-sign");
    await sign.getByRole("tab", { name: "Compare", exact: true }).click();
    await page.waitForTimeout(260);
    await sign
      .locator(".wi-comparison")
      .screenshot({ path: `${output}/comparison-${width}.png` });
    await page
      .getByRole("button", { name: "Inspect the pier sign in 3D" })
      .click();
    await page.getByRole("button", { name: "Wireframe", exact: true }).click();
    await page.waitForTimeout(900);
    await page
      .locator(".wi-viewer")
      .screenshot({ path: `${output}/wireframe-${width}.png` });
    await page
      .getByRole("button", { name: "Close viewer", exact: true })
      .click();
    await page.getByRole("button", { name: "Play the artwork reel" }).click();
    await page.waitForTimeout(180);
    await page
      .locator(".wi-reel")
      .screenshot({ path: `${output}/reel-${width}.png` });
    await page.goto("http://127.0.0.1:3011/portfolio/westcose-illustration/");
    const study = page.locator("#screen-study");
    await study.getByRole("button", { name: "Halftone study" }).click();
    await study.locator("canvas").waitFor({ state: "visible" });
    await study.screenshot({ path: `${output}/halftone-${width}.png` });
    await page.goto("http://127.0.0.1:3011/portfolio/greenfield/");
    await page.locator(".wi-case-opening .wi-enlarge").click();
    await page
      .getByRole("dialog")
      .locator("img")
      .evaluate((image) => image.decode());
    await page.screenshot({ path: `${output}/inspector-${width}.png` });
    await page.close();
    console.log(`Captured Phase 6 interactions at ${width}px.`);
  }
} finally {
  await browser.close();
}
