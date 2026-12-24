import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("desktop menu links to Portfolio and keeps service descriptions in the dropdown", async ({ page }) => {
  await page.goto("/portfolio/");
  await expect(page.locator(".wi-directory")).toHaveCount(0);
  const menu = page.locator(".wc-glass-menu");
  await expect(menu.getByRole("link", { name: "Portfolio", exact: true })).toHaveAttribute("href", "/portfolio/");
  await menu.getByRole("button", { name: "Services", exact: true }).hover();
  await expect(menu.locator(".panel .item")).toHaveCount(8);
  await expect(menu.locator(".panel .group")).toHaveCount(3);
  await expect(menu.locator(".panel .item small").first()).toBeVisible();
  await expect(menu.getByRole("link", { name: "All services" })).toHaveAttribute("href", "/services/");
  const result = await new AxeBuilder({ page }).include(".wc-glass-menu").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations).toEqual([]);
});

test("closing the dropdown keeps its glass surface at its rendered size", async ({ page }) => {
  await page.goto("/studio/");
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
  await page.locator(".brand-card").last().scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await page.getByRole("button", { name: "Studio", exact: true }).click();
  await page.locator(".panel").getByRole("link", { name: /About Brandon/ }).click();
  await expect(page).toHaveURL(/\/studio\/$/);
  await expect(page.locator(".wc-glass-menu .panel-reveal")).toHaveAttribute("data-open", "false");
  await expect(page.locator("main h1")).toBeFocused();
  await page.getByRole("button", { name: "Studio", exact: true }).press("Enter");
  await page.locator(".panel").getByRole("link", { name: /About Brandon/ }).click();
  await expect(page.locator(".wc-glass-menu .panel-reveal")).toHaveAttribute("data-open", "false");
  expect(await page.locator("html").getAttribute("data-wc-interaction-scroll-lock")).toBeNull();
  await page.goBack();
  await expect(page).toHaveURL(/service=game-artwork/);
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(50);
});

test("phone menu keeps Portfolio in the hamburger and resets the compact accordion on every open", async ({ page }) => {
  await page.goto("/services/");
  const header = page.locator("[data-site-header]");
  const toggle = header.locator(".sheet-toggle");
  const menu = header.getByRole("navigation", { name: "Mobile navigation" });
  const services = menu.getByRole("button", { name: "Services", exact: true });
  const studio = menu.getByRole("button", { name: "Studio", exact: true });
  for (const [width, height] of [[390,844], [320,568], [375,667], [430,932], [768,1024], [1080,800]]) {
    await page.setViewportSize({ width, height });
    await expect(header.getByRole("link", { name: /^(Work|Portfolio)$/ })).toHaveCount(0);
    const project = header.getByRole("link", { name: "Start a Project" });
    await expect(project).toBeInViewport({ ratio: 1 });
    await expect(project.locator(".arrow")).toBeHidden();
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await toggle.click();
    await expect(menu).toBeVisible();
    await expect(toggle).toHaveAccessibleName("Close menu");
    await expect(header.getByRole("link", { name: "Portfolio", exact: true })).toHaveCount(1);
    const first = menu.locator("a,button").first();
    await expect(first).toHaveAccessibleName("Portfolio");
    await expect(first.locator("svg")).toHaveCount(0);
    await expect(first).toHaveAttribute("href", "/portfolio/");
    await expect(first).toBeInViewport({ ratio: 1 });
    await expect(services).toHaveAttribute("aria-expanded", "true");
    await expect(studio).toHaveAttribute("aria-expanded", "false");
    await expect(menu.locator("small,h2,.tile")).toHaveCount(0);
    await expect(menu.getByRole("link")).toHaveText([
      "Portfolio", "Logo Design", "Brand Identity", "Illustration", "Web Design",
      "Game Artwork", "Apparel & Merch", "Packaging & Labels", "Print Design", "All services",
    ]);
    if (height >= 800) expect(await menu.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
    if (width === 390) {
      const result = await new AxeBuilder({ page }).include(".wc-glass-menu").analyze();
      expect(result.violations).toEqual([]);
    }
    await studio.click();
    await expect(services).toHaveAttribute("aria-expanded", "false");
    await expect(studio).toHaveAttribute("aria-expanded", "true");
    await expect(menu.getByRole("link", { name: "Contact" })).toBeVisible();
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await expect(page.locator("html")).toHaveAttribute("data-wc-interaction-scroll-lock", "");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(page.locator("html")).not.toHaveAttribute("data-wc-interaction-scroll-lock");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  await toggle.press("Enter");
  await page.keyboard.press("Tab");
  await expect(menu.locator(".sheet-work")).toBeFocused();
  await page.mouse.click(5, 410);
  await expect(menu).toBeHidden();
  await toggle.click();
  await page.setViewportSize({ width: 1081, height: 800 });
  await expect(toggle).toBeHidden();
  await expect(page.locator("html")).not.toHaveAttribute("data-wc-interaction-scroll-lock");
});
test("active groups cover flat services and Studio pages and the header follows each surface", async ({ page }) => {
  for (const [route, group] of [["/logo-design/", "Services"], ["/website-design/", "Services"], ["/studio/", "Studio"], ["/capabilities/", "Studio"], ["/insights/", "Studio"]]) {
    await page.goto(route);
    await expect(page.getByRole("button", { name: group, exact: true })).toHaveAttribute("aria-current", "location");
    await page.keyboard.press("Escape");
  }
  for (const [route, theme] of [
    ["/services/game-artwork/", "dark"],
    ["/portfolio/kern-energy/", "light"],
    ["/capabilities/", "light"],
  ]) {
    await page.goto(route);
    await expect(page.locator("[data-site-header]")).toHaveAttribute("data-nav-theme", theme);
  }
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

test("service artwork responds to keyboard focus and moves inline on phones", async ({ page }) => {
  await page.goto("/services/");
  const group = page.locator(".wi-service-index__group").first();
  await group.getByRole("link", { name: "Logo Design", exact: true }).focus();
  await expect(group.locator("figcaption")).toHaveText("Logo Design");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(group.locator(".wi-service-index__preview")).toBeHidden();
  await expect(group.locator(".wi-service-index__inline").first()).toBeVisible();
});

test("Studio and Capabilities have distinct links on desktop and phone without Process", async ({ page, request }) => {
  expect((await request.get("/process/", { maxRedirects: 0 })).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/process/");
  for (const [width, path] of [[1440, "/studio/"], [390, "/capabilities/"]] as const) {
    await page.setViewportSize({ width, height: 844 });
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://westcosedesigns.com" + path);
    const header = page.locator("[data-site-header]");
    if (width < 600) await header.getByRole("button", { name: "Menu", exact: true }).click();
    await header.getByRole("button", { name: "Studio", exact: true }).press("Enter");
    const menu = header.locator(width < 600 ? ".sheet" : ".panel");
    await expect(menu.getByRole("link", { name: /About Brandon/ })).toHaveAttribute("href", "/studio/");
    await expect(menu.getByRole("link", { name: /Capabilities/ })).toHaveAttribute("href", "/capabilities/");
    await expect(page.locator('a[href="/process/"], a[href="/studio/#capabilities"]')).toHaveCount(0);
  }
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
