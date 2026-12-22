import { test, expect } from "@playwright/test";
const origin = process.env.RECOVERY_URL ?? "http://127.0.0.1:3406";
for (const width of [390, 1440]) {
  test(
    "Recovery pages, navigation, work and overlays at " + width,
    async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url() + " " + r.status());
      });
      for (const slug of [
        "",
        "logo-design/",
        "website-design/",
        "illustration-design/",
        "contact-us/",
        "services/",
        "portfolio/westcose-illustration/",
        "portfolio/",
      ]) {
        await page.goto(origin + "/" + slug, { waitUntil: "networkidle" });
        await expect(page.locator("main h1")).toHaveCount(1);
        await expect(page.locator("main h1")).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect.soft(overflow, slug).toBeLessThan(3);
        await page.screenshot({
          path:
            "output/recovery/qa/" +
            width +
            "-" +
            (slug.replaceAll("/", "-") || "home") +
            ".png",
        });
      }
      await expect(page.locator(".brand-card")).toHaveCount(27);
      const card = page.locator('.brand-card[data-brand="mnt"]');
      await card.click();
      await expect(page.locator(".brand-viewer")).toBeVisible();
      await expect(
        page.locator(".brand-viewer .brand-story__title"),
      ).toHaveText("Golfing Bear");
      await page.locator(".brand-viewer__close").click();
      await expect(page.locator(".brand-viewer")).toHaveCount(0);
      await expect(card).toBeFocused();
      if (width === 390) {
        await page.locator(".pf-open").click();
        await expect(page.locator(".pf-drawer")).toBeVisible();
        await page.locator(".pf-close").click();
      }
      await page.locator(".pf-search input").fill("Greenfield");
      await expect(page.locator(".brand-card")).toHaveCount(1);
      await page.locator(".pf-save").click();
      await page.reload();
      await expect(page.locator(".pf-save").first()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(errors).toEqual([]);
    },
  );
}
