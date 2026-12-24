// Exercise the protected local build without sending mail or transmitting review credentials to other origins.
import { chromium } from "@playwright/test";
import { strict as assert } from "node:assert";
import fs from "node:fs";
import path from "node:path";
const user = process.env.WESTCOSE_PREVIEW_USER,
  password = process.env.WESTCOSE_PREVIEW_PASSWORD;
assert(user && password);
const root = "http://127.0.0.1:" + Number(process.argv[2] || 3419);
const motion = process.argv.includes("--motion");
const out = path.join(
  fs.readFileSync("output/recovery/design.txt", "utf8").trim(),
  "..",
  motion ? "qa-motion" : "qa",
);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const pages = [
  "/",
  "/logo-design/",
  "/website-design/",
  "/illustration-design/",
  "/services/brand-identity/",
  "/services/apparel-merchandise/",
  "/services/game-artwork/",
  "/services/packaging-labels/",
  "/services/print-design/",
  "/services/",
  "/studio/",
  "/capabilities/",
  "/contact-us/",
  "/portfolio/",
  "/portfolio/mnt/",
  "/start-a-project/",
];
const issues = [],
  report = [];
try {
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 900 },
      deviceScaleFactor: 1,
      reducedMotion: motion ? "no-preference" : "reduce",
      isMobile: width === 390,
      hasTouch: width === 390,
      httpCredentials: { username: user, password, origin: root },
    });
    for (const slug of pages) {
      if (
        motion &&
        ![
          "/",
          "/website-design/",
          "/studio/",
          "/services/game-artwork/",
          "/services/apparel-merchandise/",
          "/portfolio/",
        ].includes(slug)
      )
        continue;
      const page = await ctx.newPage();
      const problems = new Set();
      page.on("pageerror", (e) => problems.add(e.message.slice(0, 140)));
      page.on("response", (r) => {
        if (r.status() >= 400 && r.status() !== 401)
          problems.add(r.status() + " " + new URL(r.url()).pathname);
      });
      try {
        await page.goto(root + slug, {
          waitUntil: "domcontentloaded",
          timeout: 25000,
        });
        await page.waitForSelector("main h1", {
          state: "attached",
          timeout: 7500,
        });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(motion ? 3000 : slug === "/" ? 1900 : 450);
        const metrics = await page.evaluate(() => {
          const el = document.querySelector("main h1"),
            box = el.getBoundingClientRect();
          const res = performance.getEntriesByType("resource");
          return {
            text: el.innerText.slice(0, 75),
            font: parseFloat(getComputedStyle(el).fontSize),
            height: Math.round(box.height),
            overflow: document.documentElement.scrollWidth - innerWidth,
            bytes: res.reduce((n, r) => n + r.transferSize, 0),
            js: res
              .filter((r) => r.name.includes(".js"))
              .reduce((n, r) => n + r.transferSize, 0),
            largest: res
              .sort((a, b) => b.transferSize - a.transferSize)
              .slice(0, 4)
              .map((r) => [new URL(r.name).pathname, r.transferSize]),
          };
        });
        report.push({ slug, width, ...metrics });
        if (metrics.font > 24 || metrics.height < 1 || metrics.overflow > 3)
          problems.add(
            "eyebrow font " +
              metrics.font +
              " height " +
              metrics.height +
              " overflow " +
              metrics.overflow,
          );
        await page.screenshot({
          path: path.join(
            out,
            width +
              "-" +
              (slug.slice(1, -1).replaceAll("/", "-") || "home") +
              ".jpg",
          ),
          quality: 76,
          timeout: 10000,
        });
        if (motion && slug === "/services/game-artwork/") {
          // On desktop the frames sit behind a clipped, pinned panel.
          // Scrolling the frame itself is a no-op until the panel opens.
          await page.mouse.wheel(0, width === 1440 ? 1450 : 1210);
          await page.waitForFunction(
            () => {
              const frames = [...document.querySelectorAll("#frames img")];
              return (
                frames.length === 8 &&
                frames.every((img) => img.complete && img.naturalWidth > 0)
              );
            },
            null,
            { timeout: 11500 },
          );
          // Scroll through the pinned sections. Crossing a pin can shift the
          // next section, so read its position again after each wheel event.
          const wall = page.locator("#spray");
          for (let attempt = 0; attempt < 10; attempt++) {
            const top = await wall.evaluate((el) => el.getBoundingClientRect().top);
            if (top > -100 && top < 500) break;
            await page.mouse.wheel(0, Math.max(-3000, Math.min(3000, top - 160)));
            await page.waitForTimeout(930);
          }
          assert(await wall.evaluate((el) => {
            const bounds = el.getBoundingClientRect();
            return bounds.top < innerHeight && bounds.bottom > 0;
          }), "Mural did not enter the viewport");
          await page.waitForFunction(
            () =>
              document
                .querySelector("#spray image")
                ?.getAttribute("href")
                ?.includes("dead-coast-building-art"),
            null,
            { timeout: 6500 },
          );
        }
        if (motion && slug === "/studio/") {
          await page.locator("#studios .rail").scrollIntoViewIfNeeded();
          await page.waitForTimeout(500);
          const controls = page.locator("#studios .rail a");
          await controls.nth(1).click({ timeout: 5500 });
          await page.waitForFunction(
            () =>
              document.querySelector("#studios .planetarium")?.dataset.index ===
              "1",
            null,
            { timeout: 6500 },
          );
        }
        if (motion && slug !== "/portfolio/") {
          await page.mouse.wheel(0, 1300);
          await page.waitForTimeout(900);
          await page.evaluate(() =>
            window.scrollTo(0, document.body.scrollHeight * 0.59),
          );
          await page.waitForTimeout(1200);
        }
        if (slug === "/portfolio/") {
          assert.equal(await page.locator(".brand-card").count(), 101);
          await page
            .locator('.brand-card[data-brand="mnt"]')
            .click({ timeout: 6000 });
          await page.waitForSelector(".brand-viewer", { timeout: 6000 });
          await page.locator(".brand-viewer .bar .close").click({ timeout: 6000 });
          await page
            .locator(".pf-search input")
            .fill("Greenfield", { timeout: 6000 });
          await page.waitForFunction(
            () => document.querySelectorAll(".brand-card").length === 4,
            null,
            { timeout: 5000 },
          );
        }
        if (slug === "/start-a-project/") {
          let submitted;
          await page.route("**/api/contact/", async (route) => {
            const data = route.request().postDataJSON();
            submitted = data;
            await route.fulfill({
              status: 200,
              json: { ok: true, submissionId: data.submissionId },
            });
          });
          for (const [name, val] of Object.entries({
            name: "WestCose QA",
            email: "westcose.co@gmail.com",
            projectSummary:
              "Test project brief for a printed logo and website.",
          }))
            await page
              .locator('[name="' + name + '"]')
              .fill(val, { timeout: 5000 });
          await page
            .locator('main form button[type="submit"]')
            .click({ timeout: 5500 });
          await page.waitForTimeout(500);
          assert.equal(submitted?.email, "westcose.co@gmail.com");
        }
      } catch (e) {
        problems.add(e.message.slice(0, 145));
      } finally {
        await page.close();
      }
      if (problems.size) issues.push({ width, slug, errors: [...problems] });
      fs.writeFileSync(
        path.join(out, "checks.json"),
        JSON.stringify({ report, issues }, null, 2),
      );
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(
  "Checked",
  report.length,
  "viewports.",
  JSON.stringify(issues).slice(0, 1450),
);
if (issues.length) process.exitCode = 1;
