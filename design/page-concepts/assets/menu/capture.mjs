/* Phone captures of the real pages the menu leads to, without the header.
 * Needs the site running. From the repo root:
 *   node design/page-concepts/assets/menu/capture.mjs [name ...]   (QA_URL, default http://127.0.0.1:3011) */
import { chromium } from "playwright";
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "pages");
const base = process.env.QA_URL || "http://127.0.0.1:3011";
const PAGES = {
  home: "/", portfolio: "/portfolio/", contact: "/contact-us/", project: "/start-a-project/",
  about: "/studio/", capabilities: "/capabilities/", services: "/services/",
  logo: "/logo-design/", identity: "/services/brand-identity/", illustration: "/illustration-design/",
  apparel: "/services/apparel-merchandise/", packaging: "/services/packaging-labels/",
  print: "/services/print-design/", web: "/website-design/", game: "/services/game-artwork/", shop: "/shop/",
};
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAGES);
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const name of names) {
  const page = await context.newPage();
  try {
    await page.goto(base + PAGES[name], { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.addStyleTag({ content: "[data-site-header],nextjs-portal{visibility:hidden!important}" });
    await page.waitForTimeout(name === "home" || name === "web" ? 6500 : 4000);
    const png = await page.screenshot({ timeout: 20000 });
    await sharp(png).webp({ quality: 82 }).toFile(path.join(out, name + ".webp"));
    console.log("ok", name);
  } catch (error) { console.log("FAILED", name, String(error).split("\n")[0]); }
  await page.close();
}
await browser.close();
