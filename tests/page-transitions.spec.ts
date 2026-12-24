import { expect, test, type Page } from "@playwright/test";

// A completed wipe can be shorter than the interval between Playwright polls.
async function observeWipes(page: Page) {
  await page.locator(".wc-ink-wipe").evaluate(layer => {
    new MutationObserver(() => {
      if (!layer.hasAttribute("hidden")) performance.mark("wipe-start");
    }).observe(layer, { attributeFilter: ["hidden"] });
  });
}

function wipeCount(page: Page) {
  return page.evaluate(() => performance.getEntriesByName("wipe-start").length);
}

test("HTML service links and home use a single ink wipe per page, and the phone menu at most one", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/services/");
  await observeWipes(page);
  const layer = page.locator(".wc-ink-wipe");
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await page.locator(".sheet-toggle").click();
  await menu.getByRole("link", { name: "Print Design" }).click();
  await expect(page.locator(".wc-print-service.is-enhanced")).toBeVisible();
  await expect(page.locator("main h1")).toBeFocused();
  await expect(menu).toBeHidden();
  await expect(layer).toBeHidden();
  // The menu goes through its own glass. Only its still version, without WebGL, needs the wipe.
  const menuWipes = await wipeCount(page);
  expect(menuWipes).toBeLessThanOrEqual(1);
  await page.locator(".hero-foot a").click();
  await expect(page).toHaveURL(/\/start-a-project\/\?service=print-design$/);
  await expect(page.locator("#project-brief-project-type")).toHaveValue("Business Cards, Flyers & Signs");
  await expect(layer).toBeHidden();
  expect(await wipeCount(page)).toBe(menuWipes + 1);
  await page.locator(".bar .brand").click();
  await expect(page.locator("#scene-01-title")).toBeFocused();
  await expect(page.locator("#scene-00")).toHaveCount(0);
  await expect(layer).toBeHidden();
  expect(await wipeCount(page)).toBe(menuWipes + 2);
  await page.goBack();
  await expect(page).toHaveURL(/service=print-design$/);
  expect(await wipeCount(page)).toBe(menuWipes + 2);
  await page.goto("/");
  await expect(page.locator("#scene-00")).toBeVisible();
  await expect(layer).toBeHidden();
});

test("portfolio filters and showcase drawers keep their own navigation", async ({ page }) => {
  await page.goto("/portfolio/");
  await observeWipes(page);
  await page.locator(".pf-nav:visible").getByRole("button", { name: /^Flyers/ }).click();
  await expect(page).toHaveURL(/service=flyers/);
  const project = page.locator(".brand-card").first();
  await project.click();
  await expect(page.locator(".brand-viewer")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(project).toBeFocused();
  await expect(page).toHaveURL(/service=flyers/);
  expect(await wipeCount(page)).toBe(0);
});

test("reduced motion and forced colors bypass the wipe", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services/");
  await observeWipes(page);
  await page.locator(".tabs .work-direct").click();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  await page.emulateMedia({ reducedMotion: "no-preference", forcedColors: "active" });
  await page.locator(".bar .brief").click();
  await expect(page).toHaveURL(/\/start-a-project\/$/);
  await expect(page.locator("main h1")).toBeFocused();
  expect(await wipeCount(page)).toBe(0);
});

test("a second click during departure supersedes the first navigation", async ({ page }) => {
  await page.goto("/services/");
  await page.getByRole("button", { name: "Services", exact: true }).press("Enter");
  await expect(page.locator(".panel-reveal")).toHaveAttribute("data-open", "true");
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    document.querySelector<HTMLAnchorElement>(".tabs .work-direct")!.click();
    document.querySelector<HTMLAnchorElement>(".bar .brief")!.click();
  });
  await expect(page).toHaveURL(/\/start-a-project\/$/);
  await expect(page.locator(".wc-ink-wipe")).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/services\/$/);
});

test("a slow destination cannot leave the ink layer covering the screen", async ({ page }) => {
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/services/print-design/**", async route => {
    await waiting;
    await route.continue();
  });
  await page.goto("/services/");
  await observeWipes(page);
  try {
    await page.locator('.wi-service-index a[href="/services/print-design/"]').click();
    await expect(page.locator(".wc-ink-wipe")).toBeVisible();
    await expect(page.locator(".wc-ink-wipe")).toBeHidden();
    await expect(page).toHaveURL(/\/services\/$/);
  } finally {
    release();
  }
  await expect(page).toHaveURL(/\/services\/print-design\/$/);
  await expect(page.locator("main h1")).toBeFocused();
  expect(await wipeCount(page)).toBe(1);
});
