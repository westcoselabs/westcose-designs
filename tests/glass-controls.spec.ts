import { expect, test } from "@playwright/test";

test("the portfolio keeps one lens while the selected view follows history", async ({ page }) => {
  await page.goto("/portfolio/");
  const views = page.locator(".pf-views");
  const grid = views.getByRole("button", { name: "Grid view" });
  const list = views.getByRole("button", { name: "List view" });
  await expect(views.locator("wc-menu-lens")).toHaveCount(1);
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  const selected = await grid.evaluate(el => getComputedStyle(el).backgroundImage);
  await expect(list).not.toHaveCSS("background-image", selected);
  await list.click();
  await expect(list).toHaveCSS("background-image", selected);
  await expect(grid).toHaveAttribute("aria-pressed", "false");
  await expect(page).toHaveURL(/view=list/);
  await page.goBack();
  await expect(grid).toHaveAttribute("aria-pressed", "true");
});

test("primary glass uses the live filter and retains a readable fallback", async ({ page, browserName }) => {
  await page.goto("/services/packaging-labels/");
  const action = page.locator(".hero [data-wc-control=primary]").first();
  await expect(action).toBeVisible();
  await expect(action).toHaveAttribute("href", /service=packaging-labels/);
  if (browserName === "chromium") {
    await expect(action).toHaveCSS("backdrop-filter", /url\(.*wc-menu-optics/);
    await expect(action.locator("feDisplacementMap")).toHaveCount(1);
  }
  await page.emulateMedia({ contrast: "more" });
  await expect(action).toHaveCSS("backdrop-filter", "none");
  await expect(action).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator("#tools [aria-pressed=true]")).toHaveCount(5);
  await page.locator("#tools [data-ly=cut]").click();
  await expect(page.locator("#tools [data-ly=cut]")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#tools [aria-pressed=true]")).toHaveCount(4);
});
