import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("forward links focus the new title; history, hash and modified links keep native behavior", async ({
  page,
  context,
}) => {
  await page.goto("/services/");
  await page
    .locator(".wi-service-index")
    .getByRole("link", { name: "Game Artwork & Assets", exact: true })
    .click();
  await expect(page).toHaveURL(/\/services\/game-artwork\/$/);
  await expect(page.locator("main h1")).toBeFocused();
  await expect(
    page
      .getByRole("navigation", { name: "Primary", exact: true })
      .getByRole("link", { name: "Services", exact: true }),
  ).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect(page).toHaveURL(/\/services\/$/);
  await page.goto("/portfolio/westcose-world/#world-sign");
  await expect(page.locator("main h1")).not.toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await page.goto("/services/");
  const popupPromise = context.waitForEvent("page");
  await page
    .locator(".wi-service-index")
    .getByRole("link", { name: "Logo Design", exact: true })
    .click({ modifiers: ["Control"] });
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await expect(page).toHaveURL(/\/services\/$/);
  await expect(popup).toHaveURL(/\/logo-design\/$/);
  await popup.close();
});

test("the moving indicator follows keyboard selection and comparison views remain explicit", async ({
  page,
}) => {
  await page.goto("/portfolio/westcose-world/");
  const stage = page.locator("#world-sign");
  await stage.getByRole("tab", { name: "Artwork", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(
    stage.getByRole("tab", { name: "Compare", exact: true }),
  ).toBeFocused();
  await expect(
    stage.locator(".wi-comparison__plates > div:visible"),
  ).toHaveCount(2);
  await expect
    .poll(async () => {
      const tab = await stage
        .getByRole("tab", { name: "Compare", exact: true })
        .boundingBox();
      const line = await stage.locator(".wi-steps__indicator").boundingBox();
      return Math.abs(tab!.x - line!.x) + Math.abs(tab!.width - line!.width);
    })
    .toBeLessThan(2);
  await stage
    .getByRole("group", { name: "Comparison view" })
    .getByRole("button", { name: "In the world", exact: true })
    .click();
  await expect(
    stage.locator(".wi-comparison__plates > div:visible"),
  ).toHaveCount(1);
  await expect(
    stage.locator(".wi-comparison__plates > div:visible h3"),
  ).toHaveText("In the world");
  await stage.getByRole("button", { name: "Both views", exact: true }).click();
  const results = await new AxeBuilder({ page })
    .include("#world-sign")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("the screen study is requested, labeled, reversible and instant with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio/westcose-illustration/");
  const study = page.locator("#screen-study");
  await expect(study.locator("canvas")).toHaveCount(0);
  await study
    .getByRole("button", { name: "Halftone study", exact: true })
    .click();
  await expect(study.locator("canvas")).toBeVisible();
  await expect(
    study.getByText(
      "Simulated screen treatment of the studio artwork. This is not a verified press separation.",
    ),
  ).toBeVisible();
  expect(
    await study
      .locator("canvas")
      .evaluate((node) => (node as HTMLCanvasElement).width),
  ).toBeGreaterThan(500);
  expect(
    await study
      .locator("figure:visible")
      .evaluate((node) => getComputedStyle(node).animationName),
  ).toBe("none");
  await study
    .getByRole("button", { name: "Original artwork", exact: true })
    .click();
  await expect(study.locator("canvas")).toHaveCount(0);
  await expect(study.locator(".wi-artwork img")).toBeVisible();
});

test("share feedback follows clipboard success and exposes the exact chapter URL on failure", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          (window as unknown as { copied: string }).copied = value;
        },
      },
    }),
  );
  await page.goto("/portfolio/westcose-world/");
  const share = page.locator("#world-sign .wi-share");
  await share.getByRole("link", { name: "Copy section link" }).click();
  await expect(share.getByRole("status")).toHaveText("Link copied");
  expect(
    await page.evaluate(() => (window as unknown as { copied: string }).copied),
  ).toBe("https://westcosedesigns.com/portfolio/westcose-world/#world-sign");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw Error("Clipboard unavailable");
        },
      },
    }),
  );
  await share.getByRole("link", { name: "Copy section link" }).click();
  await expect(
    share.getByRole("textbox", { name: "Project link" }),
  ).toHaveValue(
    "https://westcosedesigns.com/portfolio/westcose-world/#world-sign",
  );
  await expect(share.getByRole("status")).not.toHaveText("Link copied");
});

test("a failed large image preserves the original and the inspector releases focus and scroll", async ({
  page,
}) => {
  await page.route("**/greenfield-seal-full.webp", (route) =>
    route.fulfill({ status: 404, body: "missing" }),
  );
  await page.goto("/portfolio/greenfield/");
  const trigger = page.locator(".wi-case-opening .wi-enlarge");
  await trigger.click();
  await expect(page.getByRole("dialog").getByRole("status")).toContainText(
    "larger image couldn’t load",
  );
  await expect(page.locator(".wi-case-opening img")).toBeVisible();
  await expect(page.locator(".wi-case-opening .wi-media-error")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
});

test("reel errors can retry by chapter and reduced motion removes the film accent", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/world-reel.mp4", (route) =>
    route.fulfill({ status: 404, body: "missing" }),
  );
  await page.goto("/portfolio/westcose-world/");
  await page.getByRole("button", { name: "Play the artwork reel" }).click();
  await expect(
    page.getByRole("button", { name: "Retry the reel" }),
  ).toBeVisible();
  await page.unroute("**/world-reel.mp4");
  await page.getByRole("button", { name: /Pier landmark/ }).click();
  await expect(page.locator(".wi-reel video")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".wi-reel video")
        .evaluate((node) => (node as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThanOrEqual(3.4);
  expect(
    await page
      .locator(".wi-reel__film")
      .evaluate((node) => getComputedStyle(node).display),
  ).toBe("none");
  await page.getByRole("button", { name: "Close reel" }).click();
  await expect(page.locator(".wi-reel video")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Play the artwork reel" }),
  ).toBeFocused();
});

test("the requested viewer draws actual topology, becomes idle and recovers from a failed request", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as unknown as { viewerDraws: number }).viewerDraws = 0;
    for (const prototype of [
      WebGLRenderingContext.prototype,
      WebGL2RenderingContext.prototype,
    ]) {
      const draw = prototype.drawElements;
      prototype.drawElements = function (...args: Parameters<typeof draw>) {
        if (
          this.canvas instanceof HTMLCanvasElement &&
          this.canvas.closest(".wi-viewer")
        )
          (window as unknown as { viewerDraws: number }).viewerDraws++;
        return draw.apply(this, args);
      };
      const arrays = prototype.drawArrays;
      prototype.drawArrays = function (...args: Parameters<typeof arrays>) {
        if (
          this.canvas instanceof HTMLCanvasElement &&
          this.canvas.closest(".wi-viewer")
        )
          (window as unknown as { viewerDraws: number }).viewerDraws++;
        return arrays.apply(this, args);
      };
    }
  });
  await page.route("**/pier-sign.glb", (route) =>
    route.fulfill({ status: 404, body: "missing" }),
  );
  await page.goto("/portfolio/westcose-world/");
  await page
    .getByRole("button", { name: "Inspect the pier sign in 3D" })
    .click();
  await expect(
    page.getByRole("button", { name: "Retry viewer" }),
  ).toBeVisible();
  await expect(page.locator(".wi-viewer .wi-artwork img")).toBeVisible();
  await page.unroute("**/pier-sign.glb");
  await page.getByRole("button", { name: "Retry viewer" }).click();
  const wireframe = page.getByRole("button", {
    name: "Wireframe",
    exact: true,
  });
  await expect(wireframe).toBeEnabled();
  await wireframe.click();
  await expect(page.locator(".wi-viewer [role=status]")).toHaveText(
    "Actual triangle edges from the loaded pier sign asset.",
  );
  await page.waitForTimeout(1100);
  const draws = await page.evaluate(
    () => (window as unknown as { viewerDraws: number }).viewerDraws,
  );
  expect(draws).toBeGreaterThan(0);
  await page.waitForTimeout(350);
  expect(
    await page.evaluate(
      () => (window as unknown as { viewerDraws: number }).viewerDraws,
    ),
  ).toBe(draws);
  await page.getByRole("button", { name: "Close viewer", exact: true }).click();
  await expect(page.locator(".wi-viewer canvas")).toHaveCount(0);
});

test("phone, narrow reflow and no-script views keep the artwork available", async ({
  page,
  browser,
}) => {
  for (const width of [320, 720]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/portfolio/westcose-world/",
      "/portfolio/westcose-illustration/",
      "/services/game-artwork/",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${width} ${route}`,
      ).toBe(true);
      await expect(page.locator(".wi-pointer-label")).toBeHidden();
    }
  }
  const context = await browser.newContext({ javaScriptEnabled: false });
  const plain = await context.newPage();
  await plain.goto("http://127.0.0.1:3011/portfolio/westcose-world/");
  await expect(
    plain.locator("#world-sign .wi-comparison__plates > div:visible"),
  ).toHaveCount(2);
  await expect(
    plain.getByRole("button", { name: "Play the artwork reel" }),
  ).toBeHidden();
  await plain.goto("http://127.0.0.1:3011/portfolio/westcose-illustration/");
  await expect(plain.locator("#screen-study .wi-artwork img")).toBeVisible();
  await expect(
    plain.getByRole("button", { name: "Halftone study" }),
  ).toBeHidden();
  await context.close();
});
