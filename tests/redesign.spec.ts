import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("curated desktop menu exposes the collection and every service without a directory", async ({ page }) => {
  await page.goto("/portfolio/");
  await expect(page.locator(".wi-directory")).toHaveCount(0);
  const menu = page.locator(".wc-glass-menu");
  await menu.getByRole("button", { name: "Work", exact: true }).hover();
  await expect(menu.getByRole("link", { name: "All work" })).toHaveAttribute("href", "/portfolio/");
  await menu.getByRole("button", { name: "Services", exact: true }).hover();
  await expect(menu.locator(".panel .item")).toHaveCount(10);
  await expect(menu.locator(".panel .group")).toHaveCount(3);
  await expect(menu.locator(".panel .feature")).toHaveAttribute("href", "/portfolio/kern-energy/");
  const result = await new AxeBuilder({ page }).include(".wc-glass-menu").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations).toEqual([]);
});

test("closing the dropdown keeps its glass surface at its rendered size", async ({ page }) => {
  await page.goto("/process/");
  const header = page.locator(".wc-glass-menu");
  const services = header.getByRole("button", { name: "Services", exact: true });
  await services.press("Enter");
  const surface = header.locator(".panel");
  const height = await surface.evaluate(el => (el as HTMLElement).offsetHeight);
  expect(height).toBeGreaterThan(100);
  await services.press("Escape");
  await expect(header.locator(".panel-reveal")).toHaveCSS("height", "0px");
  expect(await surface.evaluate(el => (el as HTMLElement).offsetHeight)).toBe(height);
  await services.press("Enter");
  await expect(header.locator(".panel-reveal")).toHaveCSS("height", height + "px");
});

test("desktop disclosure supports keyboard entry, Escape and repeated opening", async ({ page }) => {
  await page.goto("/portfolio/");
  const trigger = page.getByRole("button", { name: "Services", exact: true });
  await trigger.focus();
  for (let repeat = 0; repeat < 3; repeat++) {
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(page.locator(".panel .item").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }
});

test("same-route selection closes immediately and navigating through the menu preserves history", async ({ page }) => {
  await page.goto("/portfolio/?service=game-artwork");
  await page.locator(".wi-project__link").first().scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await page.getByRole("button", { name: "Studio", exact: true }).click();
  await page.locator(".panel").getByRole("link", { name: /About WestCose/ }).click();
  await expect(page).toHaveURL(/\/studio\/$/);
  await expect(page.locator(".wc-glass-menu .panel")).not.toBeVisible();
  await expect(page.locator("main h1")).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/service=game-artwork/);
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(50);
  await page.goto("/portfolio/");
  await page.getByRole("button", { name: "Work", exact: true }).click();
  await page.locator(".panel").getByRole("link", { name: "All work", exact: true }).click();
  await expect(page.locator(".wc-glass-menu .panel")).not.toBeVisible();
  expect(await page.locator("html").getAttribute("data-wc-interaction-scroll-lock")).toBeNull();
});

test("phone menu starts collapsed, keeps the action before artwork and Close available while scrolling", async ({ page }) => {
  await page.goto("/services/");
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    const menu = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(menu.locator("button[aria-expanded=true]")).toHaveCount(0);
    const action = await page.locator(".bar").getByRole("link", { name: "Start a Project", exact: true }).boundingBox();
    await menu.getByRole("button", { name: "Services", exact: true }).click();
    const artwork = await menu.locator(".feature").boundingBox();
    expect(action!.y + action!.height).toBeLessThan(artwork!.y);
    await expect(menu.locator(".sheet-body:not([hidden]) .item")).toHaveCount(10);
    await menu.getByRole("link", { name: "Studio capabilities", exact: true }).scrollIntoViewIfNeeded();
    const close = page.getByRole("button", { name: "Close menu", exact: true });
    expect((await close.boundingBox())!.y).toBeGreaterThanOrEqual(0);
    await close.click();
    await expect(menu).not.toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test("active groups cover flat services and Studio supporting pages; ink covers and the footer keep contrast", async ({ page }) => {
  for (const [route, group] of [["/logo-design/", "Services"], ["/website-design/", "Services"], ["/process/", "Studio"], ["/insights/", "Studio"]]) {
    await page.goto(route);
    await expect(page.getByRole("button", { name: group, exact: true })).toHaveAttribute("aria-current", "location");
    await page.keyboard.press("Escape");
  }
  for (const route of ["/services/game-artwork/", "/portfolio/kern-energy/"]) {
    await page.goto(route);
    await expect(page.locator("[data-site-header]")).toHaveAttribute("data-nav-theme", "dark");
  }
  await page.goto("/process/");
  await expect(page.locator("[data-site-header]")).toHaveAttribute("data-nav-theme", "light");
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.locator("footer").evaluate(node => scrollTo(0, node.getBoundingClientRect().top + scrollY - 30));
  await expect(page.locator("[data-site-header]")).toHaveAttribute("data-nav-theme", "dark");
  await expect(page.locator("footer").getByRole("link", { name: "Privacy", exact: true })).toBeVisible();
});

test("inspector works during arrival, after settling, and after a failed image is retried", async ({ page }) => {
  await page.goto("/portfolio/greenfield/");
  const trigger = page.locator(".wi-case-opening .wi-enlarge");
  const first = await trigger.boundingBox();
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Artwork inspector" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
  const settled = await trigger.boundingBox();
  expect(Math.abs(first!.x - settled!.x) + Math.abs(first!.y - settled!.y)).toBeLessThan(2);
  await page.route("**/greenfield-seal-full.webp", route => route.fulfill({ status: 404, body: "missing" }));
  // A new document also clears Firefox's decoded in-memory image cache.
  await page.reload({ waitUntil: "networkidle" });
  await trigger.click();
  await expect(page.getByRole("dialog").getByRole("status")).toContainText("couldn’t load");
  await page.keyboard.press("Escape");
  await page.unroute("**/greenfield-seal-full.webp");
  await trigger.click();
  await expect(page.getByRole("dialog").locator("img")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("status")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("service artwork responds to keyboard focus and Process remains an unpinned sequence", async ({ page }) => {
  await page.goto("/services/");
  const group = page.locator(".wi-service-index__group").first();
  await group.getByRole("link", { name: "Logo Design", exact: true }).focus();
  await expect(group.locator("figcaption")).toHaveText("Logo Design");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(group.locator(".wi-service-index__preview")).toBeHidden();
  await expect(group.locator(".wi-service-index__inline").first()).toBeVisible();
  await page.goto("/process/");
  await expect(page.locator(".wi-process-sequence__steps li")).toHaveCount(6);
  await expect(page.locator(".wi-process-sequence__rail")).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 1000 });
  expect(await page.locator(".wi-process-sequence__rail").evaluate(node => getComputedStyle(node).position)).toBe("sticky");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});

test("preference changes settle atmosphere and glass without taking away navigation", async ({ page }) => {
  await page.goto("/services/game-artwork/");
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await expect(page.locator(".wi-atmosphere canvas")).toBeHidden();
  await expect(page.locator(".wi-atmosphere")).toHaveAttribute("data-renderer", "fallback");
  await expect(page.locator(".wc-glass-lens svg")).toHaveCount(0);
  await page.getByRole("button", { name: "Services", exact: true }).click();
  await expect(page.locator(".wc-glass-menu .panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "no-preference", forcedColors: "none" });
  await expect(page.locator("main h1")).toBeVisible();
});

test("the 404 has one main landmark and useful available destinations", async ({ page }) => {
  const response = await page.goto("/redesign-misprint/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("This sheet");
  await expect(page.getByRole("navigation", { name: "Where next" }).getByRole("link", { name: "Return home" })).toHaveAttribute("href", "/");
  const results = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test("200 percent reflow keeps keyboard navigation and the brief usable", async ({ browser }) => {
  // 1440x1000 physical pixels at 200% browser zoom is a 720x500 CSS viewport.
  const context = await browser.newContext({ viewport: { width: 720, height: 500 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto((test.info().project.use.baseURL || "http://127.0.0.1:3011") + "/start-a-project/");
  await page.getByRole("button", { name: "Menu", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Close menu", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await page.getByLabel("Name", { exact: false }).first().focus();
  await expect(page.locator("#project-brief-name")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await context.close();
});
