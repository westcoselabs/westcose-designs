import { expect, test, type Page } from "@playwright/test";
import { emailHref, introCallHref, startProjectHref, studioContact } from "../lib/contact";

async function openHome(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute(
    "data-home-opening",
    "complete",
    { timeout: 20000 },
  );
  return (
    await page.locator("#hero-services a").first().getAttribute("href")
  )?.startsWith("/");
}

test("Start a Project keeps its mobile finish across the header breakpoint", async ({ page }) => {
  await openHome(page);
  const button = page.locator("[data-site-header]").getByRole("link", { name: "Start a Project" });
  const finish = async () => {
    await expect(button.locator("canvas.metal")).toBeVisible();
    await expect(button.locator("svg")).toHaveCount(0);
    return button.evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.width, style.height, style.padding, style.font, style.color, style.background, style.boxShadow];
    });
  };
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await finish();
  for (const width of [1080, 1081, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await finish()).toEqual(mobile);
  }
});

test("home, footer and both menus use reachable destinations", async ({
  page,
  request,
}) => {
  test.setTimeout(120000);
  const interiors = await openHome(page);
  const work = interiors ? "/portfolio/" : "#scene-01-5";
  const shop = interiors ? "/shop/" : "#shop";
  await expect(page.locator(".wc-coastal-hero__cta")).toHaveAttribute(
    "href",
    work,
  );
  await expect(page.locator("#scene-04 a").first()).toHaveAttribute(
    "href",
    interiors ? "/start-a-project/?service=apparel-merchandise" : "#scene-07",
  );
  await expect(page.locator(".wc-daylight__way[data-primary]")).toHaveAttribute(
    "href",
    interiors ? "/start-a-project/" : startProjectHref,
  );
  const ways = page.getByRole("list", { name: "Ways to start" });
  await expect(ways.getByRole("link", { name: /Book an intro call/ })).toHaveAttribute("href", introCallHref);
  await expect(ways.getByRole("link", { name: /Email the studio/ })).toHaveAttribute("href", emailHref);
  expect(
    await page
      .locator(".wc-destination-card a")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href"))),
  ).toEqual([work, "https://westcoselabs.com", shop]);

  const urls = new Set<string>();
  const collect = async () => {
    const anchors = await page
      .locator("a[href]")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")!));
    for (const href of anchors) urls.add(href);
  };
  await collect();
  for (const button of await page
    .locator("[data-site-header] .tabs button")
    .all()) {
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await collect();
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const header = page.locator("[data-site-header]");
  await expect(header.getByRole("link", { name: /^(Work|Portfolio)$/ })).toHaveCount(0);
  await expect(header.getByRole("link", { name: "Start a Project" })).toHaveAttribute(
    "href",
    interiors ? "/start-a-project/" : startProjectHref,
  );
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const sheet = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("link", { name: "Portfolio" })).toHaveAttribute("href", work);
  if (interiors) {
    await expect(sheet.locator('a[href="/shop/"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="/shop/"]')).toHaveCount(1);
  }
  await collect();
  for (const href of urls) {
    expect(href).not.toMatch(/^#?$/);
    const url = new URL(href, page.url());
    if (url.protocol === "mailto:") {
      expect(url.pathname).toBe(studioContact.email);
    } else if (url.protocol === "tel:" || url.protocol === "sms:") {
      expect(url.pathname).toBe(studioContact.dial);
    } else if (url.origin !== new URL(page.url()).origin) {
      expect([
        "https://westcoselabs.com/",
        "https://world.westcose.com/",
      ]).toContain(url.href);
    } else if (url.hash) {
      expect(url.pathname).toBe("/");
      await expect(page.locator(url.hash)).toHaveCount(1);
    } else {
      const result = await request.get(href, { maxRedirects: 0 });
      expect(result.status(), href).toBe(200);
      await result.dispose();
    }
  }
  for (const route of ["/work", "/work/", "/shop", "/shop/"]) {
    const response = await request.get(route + "?ref=home");
    expect(response.status(), route).toBe(200);
    const url = new URL(response.url());
    expect(url.searchParams.get("ref")).toBe("home");
    expect(url.pathname).toBe(
      interiors ? (route.startsWith("/work") ? work : shop) : "/",
    );
    if (!interiors) {
      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute("data-home-opening", "complete");
      if (route.startsWith("/work")) {
        await expect(page.locator(work)).toBeInViewport();
      } else {
        await expect(page.locator(shop)).toBeInViewport({ ratio: 1 });
        const header = await page.locator("[data-site-header]").boundingBox();
        const info = await page.locator(shop).boundingBox();
        expect(info!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
      }
    }
  }
  if (interiors) {
    await page.goto("/start-a-project/?service=apparel-merchandise");
    await expect(page.locator("#project-brief-project-type")).toHaveValue(
      "Apparel Design",
    );
  }
});

test.describe("Orbit on a touch screen", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  test("the planets scroll past together and each preview stays in the viewport", async ({ page }) => {
    test.setTimeout(120000);
    await openHome(page);
    await expect(page.locator("#scene-01-5-title")).toHaveText("Welcome to WestCose");
    const scene = page.locator("#scene-06");
    const system = scene.locator("[data-orbit-renderer]");
    await expect(scene).toHaveAttribute("data-orbit-flow", "true");
    await expect(scene.locator(".wc-home-scene__stage")).toHaveCSS("position", "relative");
    await scene.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    await expect(system).toHaveAttribute("data-orbit-renderer", "webgl", { timeout: 25000 });
    const canvas = scene.locator(".wc-scene-orbit__canvas-layer");
    await expect(canvas).toBeInViewport({ ratio: 0.99 });
    await expect(scene.locator(".wc-destination-card__action")).toHaveText([
      "Portfolio", "Visit Labs", "Shop info",
    ]);

    // Tap the visible models, including one after scrolling partway down.
    // Also exercise the alternate trigger used for keyboard navigation.
    for (const [id, x, y] of [
      ["designs", .71, .25],
      ["labs", .25, .5],
      ["shop", .71, .75],
      ["labs", 0, 0],
    ] as const) {
      if (id === "shop") {
        const top = (await canvas.boundingBox())!.y;
        await page.evaluate(() => scrollBy({ top: 150, behavior: "instant" }));
        await expect.poll(async () => (await canvas.boundingBox())!.y).toBeCloseTo(top - 150, 0);
      }
      const preview = scene.locator(`.wc-destination-card__preview[data-orbit-world="${id}"]`);
      const action = scene.locator(`.wc-destination-card[data-world="${id}"] a`);
      const scrollTop = await page.evaluate(() => scrollY);
      if (x) {
        const box = (await canvas.boundingBox())!;
        await page.touchscreen.tap(box.x + box.width * x, box.y + box.height * y);
      } else {
        await preview.tap();
      }
      await expect(system).toHaveAttribute("data-orbit-active", id);
      const dialog = scene.getByRole("dialog");
      const close = dialog.getByRole("button", { name: /Close WestCose/ });
      const link = dialog.getByRole("link");
      await expect(close).toBeInViewport({ ratio: 1 });
      await expect(canvas).toBeInViewport({ ratio: 0.99 });
      await expect(link).toBeInViewport({ ratio: 1 });
      await expect(link).toHaveAttribute("href", (await action.getAttribute("href"))!);
      await expect(link).not.toHaveText(/[→↗]/);
      if (x) await close.tap();
      else await page.keyboard.press("Escape");
      await expect(system).toHaveAttribute("data-orbit-inspecting", "false");
      await expect(preview).toBeFocused();
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(scrollTop);
    }
  });
});
