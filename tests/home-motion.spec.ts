import { expect, test, type Page } from "@playwright/test";

async function home(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-home-opening", "complete", {
    timeout: 15000,
  });
}

async function seek(page: Page, id: string, progress: number, offset = 0) {
  await page.locator("#scene-" + id).evaluate(
    (scene, [p, delta]) => {
      const stage = scene.querySelector<HTMLElement>(".wc-home-scene__stage")!;
      window.scrollTo({
        top:
          scrollY +
          scene.getBoundingClientRect().top +
          (scene.clientHeight - stage.offsetHeight) * p +
          delta,
        behavior: "instant",
      });
    },
    [progress, offset],
  );
}

test("pin boundaries have the same owner in either direction and covered scenes sleep", async ({
  page,
}) => {
  await home(page);
  const root = page.locator("html");
  const hero = page.locator(".wc-molten");
  const field = page.locator(".wc-liquid-backdrop");
  await expect(hero).toHaveAttribute("data-running", "true");
  await expect(field).toHaveAttribute("data-raf-active", "false");
  await seek(page, "01-5", 0.6);
  await expect(hero).toHaveAttribute("data-running", "false");
  await expect(field).toHaveAttribute("data-raf-active", "true");
  for (const dir of [1, -1]) {
    if (dir < 0) await seek(page, "04", 0, 20);
    await seek(page, "03", 1, 160);
    await expect(root).toHaveAttribute("data-home-scene", "scene-03");
    await expect(field).toHaveAttribute("data-raf-active", "false");
    await seek(page, "03", 0, -80);
    await expect(root).toHaveAttribute("data-home-scene", "scene-02");
  }
  await seek(page, "07", 0);
  await expect(page.locator("[data-site-header]")).toHaveAttribute("data-nav-theme", "light");
  await expect(page.locator("[data-daylight-line] > span").first()).toBeInViewport();
  await seek(page, "06", 0.6);
  await expect(page.locator("[data-site-header]")).toHaveAttribute("data-nav-theme", "glass");
  await seek(page, "01", 0);
  await expect(hero).toHaveAttribute("data-running", "true");
});

test("a continuous scroll carries the last print into the studio without a pause", async ({
  page,
}) => {
  await home(page);
  await expect(page.locator("#scene-02")).toHaveAttribute("data-paper-mode", "cinematic");
  const carried = await page.evaluate(async () => {
    const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
    const gallery = document.getElementById("scene-01-5")!;
    const studio = document.getElementById("scene-02")!;
    const from = gallery.getBoundingClientRect().top + scrollY;
    const to = studio.getBoundingClientRect().top + scrollY;
    const start = await frame();
    let t = 0;
    do {
      t = Math.min(1, ((await frame()) - start) / 3400);
      window.scrollTo({ top: from + t * (to - from), behavior: "instant" });
    } while (t < 1);
    const layer = document.querySelector<HTMLElement>(".wc-paper-stage");
    return (
      !!layer &&
      getComputedStyle(layer).visibility === "visible" &&
      !!studio.querySelector('[data-paper-ready="true"]')
    );
  });
  expect(carried).toBe(true);
});

test.describe("phone compositions", () => {
  test.use({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });

  test("phone stages fill the changing viewport and the logo intro links to logo design", async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 775 });
    await home(page);
    await expect(page.locator("#scene-02")).toHaveAttribute("data-paper-mode", "cinematic");
    for (const height of [775, 815, 775]) {
      await page.setViewportSize({ width: 430, height });
      await seek(page, "02", 0.1);
      for (const selector of [".wc-home-scene__stage", ".wc-scene-falling__media"]) {
        await expect.poll(() => page.locator("#scene-02 " + selector).evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return Math.abs(rect.top) < 1 && Math.abs(rect.bottom - innerHeight) < 1;
        })).toBe(true);
      }
    }
    await seek(page, "03", 0);
    const link = page.getByRole("link", { name: "Explore logo design" });
    if ((await page.locator("#hero-services a").first().getAttribute("href"))?.startsWith("/")) {
      await expect(link).toHaveAttribute("href", "/logo-design/");
      await expect(link).toBeInViewport({ ratio: 1 });
      await link.tap({ trial: true });
      await seek(page, "03", 0.18);
      await expect(link).toBeHidden();
    } else {
      await expect(link).toHaveCount(0);
    }
  });

  test("phone deck, six identity boards and landscape rotation", async ({ page }) => {
    await home(page);
    const hero = page.locator(".wc-molten");
    const canvas = hero.locator("canvas");
    await expect(hero).toHaveAttribute("data-molten", "ready");
    await expect
      .poll(() => canvas.evaluate((c) => (c as HTMLCanvasElement).width))
      .toBeGreaterThanOrEqual(320);
    await hero.getByRole("button", { name: "Show Illustration" }).tap();
    const cards = hero.locator(".card");
    await expect(cards.nth(1)).toHaveClass(/open/);
    await cards.nth(1).focus();
    await page.keyboard.press("ArrowRight");
    await expect(cards.nth(2)).toBeFocused();
    await expect(cards.nth(2)).toHaveClass(/open/);
    const beats = ["mark", "typography", "color", "architecture", "application", "complete-system"];
    for (const [i, beat] of beats.entries()) {
      await seek(page, "03", 0.1 + 0.14 * i);
      await expect(page.locator(".wc-brand-development-motion")).toHaveAttribute(
        "data-brand-development-beat",
        beat,
      );
    }
    await seek(page, "01", 0);
    await page.setViewportSize({ width: 568, height: 320 });
    await expect
      .poll(() =>
        cards.evaluateAll((links) =>
          links.every((a) => {
            const rect = a.getBoundingClientRect();
            const title = a.querySelector("strong")!;
            return (
              rect.left >= 0 &&
              rect.right <= innerWidth &&
              rect.bottom <= innerHeight &&
              title.scrollWidth <= title.clientWidth
            );
          }),
        ),
      )
      .toBe(true);
    await expect(page.locator(".wc-coastal-hero__cta")).toBeInViewport({ ratio: 1 });
  });

  for (const mode of ["reduced motion", "no WebGL"]) {
    test(mode + " leaves a readable hero and reachable service links", async ({ page }) => {
      if (mode === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
      else
        await page.addInitScript(() => {
          const getContext = HTMLCanvasElement.prototype.getContext;
          Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
            value: function (type: string, ...args: unknown[]) {
              return type.includes("webgl")
                ? null
                : Reflect.apply(getContext, this, [type, ...args]);
            },
          });
        });
      await home(page);
      await expect(page.locator(".wc-molten")).not.toHaveAttribute("data-molten", "ready");
      await expect(page.locator("#scene-02")).toHaveAttribute("data-paper-mode", "static");
      const cards = page.locator("#hero-services a");
      await expect(cards).toHaveCount(4);
      const routes = [
        "/services/brand-identity/",
        "/illustration-design/",
        "/services/apparel-merchandise/",
        "/website-design/",
      ];
      const fallback = ["#scene-03", "#scene-01-5", "#scene-04", "#scene-05"];
      const hrefs = await cards.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
      expect(hrefs).toEqual(hrefs[0]?.startsWith("#") ? fallback : routes);
      for (const link of await cards.all()) await expect(link).toBeInViewport({ ratio: 1 });

      const destination = hrefs[0]?.startsWith("#") ? "#shop" : "#scene-07-title";
      await page.goto("/" + destination);
      await expect(page.locator("#scene-06")).toHaveAttribute("data-orbit-flow", "true");
      await expect(page.locator(destination)).toBeInViewport({ ratio: 1 });
    });
  }
});
