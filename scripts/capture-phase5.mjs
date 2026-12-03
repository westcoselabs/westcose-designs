import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const output = "scrollcraft/builds/interiors/qa/phase5";
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const routes = [
  "/portfolio/",
  "/portfolio/kern-energy/",
  "/portfolio/lafferty-daniels/",
  "/portfolio/off-label/",
  "/portfolio/west-coast-construction/",
  "/services/game-artwork/",
  "/services/packaging-labels/",
  "/industries/education/",
  "/insights/building-a-school-identity-family/",
  "/studio/",
  "/process/",
  "/contact-us/",
  "/capabilities/",
];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 1000 },
      reducedMotion: "reduce",
    });
    for (const route of routes) {
      const response = await page.goto(`http://127.0.0.1:3011${route}`);
      if (response?.status() !== 200) throw Error(route);
      await page.evaluate(async () => {
        await document.fonts.ready;
        const images = Array.from(document.querySelectorAll("main img"));
        for (const image of images) image.loading = "eager";
        await Promise.all(images.map((image) => image.decode()));
      });
      const name = route.split("/").filter(Boolean).join("-");
      await page.screenshot({ path: `${output}/${name}-${width}-opening.png` });
      await page.screenshot({
        path: `${output}/${name}-${width}-full.png`,
        fullPage: true,
      });
      console.log(`Captured ${width} ${route}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
