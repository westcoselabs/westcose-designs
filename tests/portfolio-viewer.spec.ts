import { test, expect, devices } from "@playwright/test";

test("desktop popup navigates a filtered collection and keeps one history entry", async ({
  page,
}) => {
  await page.goto("/portfolio/?brand=mnt");
  const cards = page.locator(".brand-directory [data-brand]");
  const first = cards.first(),
    secondPath = await cards.nth(1).getAttribute("href");
  await first.click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.locator(".art canvas").first()).toBeVisible();
  const sheet = await viewer.locator(".sheet").boundingBox();
  expect(sheet!.x).toBeGreaterThan(20);
  await viewer.locator(".closer").click();
  await expect(
    viewer.getByRole("group", { name: "Closer look" }),
  ).toBeVisible();
  const detail = viewer.locator(".lenses button").nth(1);
  await detail.click();
  await expect(detail).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(viewer.locator(".zoom")).toBeHidden();
  const shirt = viewer.locator(".dock button").last();
  await shirt.click();
  await expect(shirt).toHaveAttribute("aria-current", "true");
  await viewer.locator(".k-tee").getByRole("button", {name:"Back", exact:true}).click();
  await expect(viewer.locator(".k-tee .turn button").last()).toHaveAttribute("aria-pressed", "true");
  await viewer
    .locator(".steps")
    .getByRole("button", { name: "Next project" })
    .click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(secondPath);
  await viewer.getByRole("button", { name: "Close project" }).click();
  await expect(page).toHaveURL(/\/portfolio\/\?brand=mnt$/);
  await expect(first).toBeFocused();
  await page.goForward();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(secondPath);
  await expect(page.getByRole("dialog").locator(".name")).toHaveText(
    (await cards.nth(1).locator("strong").textContent())!,
  );
});

test("touch drawer expands, reveals a close-up, and dismisses with a pull", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    ...devices["iPhone 13"],
    baseURL,
    httpCredentials: test.info().project.use.httpCredentials,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("/portfolio/?brand=mnt");
    await page.locator('[data-brand="mnt"]').tap();
    const viewer = page.getByRole("dialog");
    const sheet = viewer.locator(".sheet");
    await expect
      .poll(async () => (await sheet.boundingBox())?.y ?? 0)
      .toBeGreaterThan(200);
    await sheet.locator(".art").tap();
    await expect(viewer).toHaveAttribute("data-expanded", "true");
    await viewer.locator(".closer").tap();
    await expect(viewer.locator(".zoom")).toBeVisible();
    await viewer.getByRole("button", { name: "Back to the project" }).tap();
    await expect(viewer.locator(".zoom")).toBeHidden();
    const touch = await context.newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: 195, y: 40 }],
    });
    for (const y of [62, 115, 210, 340, 500, 670])
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: 195, y }],
      });
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(viewer).toHaveCount(0);
    await expect(page).toHaveURL(/\/portfolio\/\?brand=mnt$/);
  } finally {
    await context.close();
  }
});
