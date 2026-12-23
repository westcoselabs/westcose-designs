/**
 * Run against a local production rehearsal with the public and GA4 flags on.
 * Use a synthetic public origin but serve the site from loopback and mock Google.
 * Example: node scripts/check-analytics.mjs http://127.0.0.1:3434
 */
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const base = new URL(process.argv[2]).origin;
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const origin = "https://westcosedesigns.com";
const tag = "https://www.googletagmanager.com/gtag/js?id=G-2NL548CXW6";

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    const vendors = [];
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        if (/(^|\.)(googletagmanager|google-analytics)\.com$/.test(url.hostname)) {
          vendors.push(url.href);
          return route.fulfill({ contentType: "text/javascript", body: "" });
        }
        return route.abort();
      }
      try {
        const response = await route.fetch({
          url: base + url.pathname + url.search,
          maxRedirects: 0,
        });
        await route.fulfill({ response });
      } catch {
        await route.abort().catch(() => {});
      }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const button = (name) => page.getByRole("button", { name, exact: true });
    const open = async (path) => {
      const result = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
      assert.equal(result.status(), 200);
    };
    const checkView = async (path) => {
      await page.waitForFunction(() => window.dataLayer?.some((x) => x[1] === "page_view"));
      const views = await page.evaluate(() =>
        window.dataLayer
          .filter((x) => x[0] === "event" && x[1] === "page_view")
          .map((x) => x[2].page_location),
      );
      assert.deepEqual(views, [origin + path]);
    };
    await open("/?qa=do-not-track-this-value");
    await button("No thanks").waitFor();
    assert.deepEqual(vendors, []);
    await button("No thanks").click();
    await open("/privacy-policy/#analytics-choice");
    await page.locator('button[aria-pressed="false"]:enabled').filter({
      hasText: "Allow optional analytics",
    }).waitFor();
    assert.deepEqual(vendors, []);
    await Promise.all([
      page.waitForResponse(tag),
      button("Allow optional analytics").click(),
    ]);
    assert.deepEqual(vendors, [tag]);
    await checkView("/privacy-policy/");
    await context.addCookies([{ name: "_ga", value: "test", url: origin }]);
    await Promise.all([
      page.waitForEvent("domcontentloaded"),
      button("Keep analytics off").click(),
    ]);
    assert(!(await context.cookies()).some((c) => c.name === "_ga"));
    await page.evaluate(() => localStorage.clear());
    await open("/contact-us/?test=private");
    await Promise.all([
      page.waitForResponse(tag),
      button("Allow analytics").click(),
    ]);
    await checkView("/contact-us/");
    assert.deepEqual(vendors, [tag, tag]);
    console.log(engine.name(), "passed decline, opt-in, withdrawal and URL checks");
  } finally {
    await browser.close();
  }
}
