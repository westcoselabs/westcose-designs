import { expect, test } from "@playwright/test";

test("Studio scrolls through the three practices and all twelve deck designs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/studio/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Brandon Francis.");
  const tour = page.locator("#studios");
  await expect(tour).toHaveClass(/enhanced/);
  await page.locator('.headline a[href="#studios"]').click();
  await expect(tour.locator(".rail")).toBeInViewport();
  await tour.locator('a[href="#labs"]').click();
  await expect(tour.locator("#labs")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(tour.locator("#shop")).toBeVisible();
  await tour.evaluate(section => section.scrollIntoView({ behavior: "instant" }));
  await expect(tour.locator("#designs")).toBeVisible();

  const wall = page.locator("#never");
  await expect(wall).toHaveClass(/pinned/);
  await expect(wall.locator(".nn-wheel a")).toHaveCount(12);
  for (let index = 0; index < 12; index++) {
    await wall.evaluate((section, i) => {
      const travel = section.clientHeight - section.querySelector(".nn-scene")!.clientHeight;
      window.scrollTo({
        top: window.scrollY + section.getBoundingClientRect().top + travel * i / 11,
        behavior: "instant",
      });
    }, index);
    await expect(wall.locator(".nn-count")).toHaveText(String(index + 1).padStart(2, "0") + " / 12");
  }
  await wall.getByRole("button", { name: "Next deck" }).click();
  await expect(wall.locator(".nn-inspect strong")).toHaveText("Never Nothing");
  await wall.locator(".nn-inspect").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator("img")).toHaveAttribute("src", /wave-rider-full\.webp/);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(wall.locator(".nn-inspect")).toBeFocused();
  await expect(page.locator("html")).not.toHaveAttribute("data-wc-interaction-scroll-lock", "");
});

test("mobile swipes turn the deck wall without opening the tapped artwork", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto("/studio/#never");
    const deck = page.locator(".nn-wheel a[aria-current]");
    await expect(deck).toBeInViewport();
    await expect(page.locator(".nn-inspect")).toBeInViewport({ ratio: .95 });
    const rect = (await deck.boundingBox())!;
    const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - i * 12, y }] });
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(page.locator(".nn-inspect strong")).toHaveText("Wave Rider");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  } finally {
    await page.close();
  }
});

test("reduced motion keeps the résumé, studio controls and artwork accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/studio/");
  await expect(page.locator("#never")).toHaveClass("nn ready");
  await page.locator('.rail a[href="#labs"]').click();
  await expect(page.locator("#labs")).toBeVisible();
  await page.getByText("Incognito Designz", { exact: true }).click();
  await page.getByRole("button", { name: "Read as text" }).click();
  await expect(page.locator(".role[open]")).toHaveCount(4);
  await page.getByRole("button", { name: "Interactive view" }).click();
  await expect(page.locator(".role[open]")).toHaveCount(2);
  await page.getByRole("button", { name: "Previous deck" }).click();
  await expect(page.locator(".nn-inspect strong")).toHaveText("Keep Out");
  await page.getByRole("button", { name: "Street view" }).click();
  await expect(page.getByRole("button", { name: "Island view" })).toHaveAttribute("aria-pressed", "true");
});
