import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("proofs and brief pass automated WCAG checks", async ({ page }) => {
  for (const route of [
    "/portfolio/",
    "/services/brand-identity/",
    "/portfolio/greenfield/",
    "/portfolio/westcose-world/",
    "/start-a-project/",
  ]) {
    await page.goto(route);
    const result = await new AxeBuilder({ page })
      .include("#main-content")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations, route).toEqual([]);
  }
});

test("case-study return preserves filters and the homepage retains its own navigation", async ({
  page,
}) => {
  await page.goto("/portfolio/?service=game-artwork");
  const card = page.locator(".brand-directory .brand-card").first();
  await card.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await card.click();
  await expect(page).toHaveURL(/\/portfolio\/westcose-world\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/service=game-artwork/);
  await expect(page.locator(".brand-directory .brand-card")).toHaveCount(1);
  await expect
    .poll(async () => Math.abs((await page.evaluate(() => scrollY)) - before))
    .toBeLessThan(50);
  await page
    .getByRole("link", { name: "WestCose Designs, home", exact: true }).first()
    .click();
  await expect(page.locator("main.wc-home-main")).toBeVisible();
  await expect(page.locator(".wc-site-header")).not.toHaveAttribute(
    "data-interior",
    "true",
  );
  await expect(
    page
      .getByRole("navigation", { name: "Primary", exact: true })
      .getByRole("link", { name: "Portfolio", exact: true }),
  ).toHaveAttribute("href", "/portfolio/");
});

test("four proofs render with unique canonicals, no overflow and no indexing", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/portfolio/",
      "/services/brand-identity/",
      "/portfolio/greenfield/",
      "/portfolio/westcose-world/",
    ]) {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        `https://westcosedesigns.com${path}`,
      );
      expect(
        await page.locator("meta[name=robots]").getAttribute("content"),
      ).toContain("noindex");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      expect(errors).toEqual([]);
    }
  }
});
test("portfolio filters, view and history preserve the same collection", async ({
  page,
}) => {
  await page.goto("/portfolio/");
  await expect(page.locator(".brand-card")).toHaveCount(101);
  await page.getByRole("button", {name:/^Brand Identity/}).click();
  await expect(page).toHaveURL(/service=brand-identity/);
  await page.getByLabel("Audience", { exact: true }).selectOption("education");
  await expect(page.locator(".brand-card")).toHaveCount(4);
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.locator('.brand-directory[data-list=true] .brand-card')).toHaveCount(4);
  await page.goto("/portfolio/?service=game-artwork&industry=education");
  await expect(
    page.getByRole("heading", { name: "No matching work." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Clear filters", exact: true }).click();
  await expect(page.locator(".brand-card")).toHaveCount(101);
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "No matching work." }),
  ).toBeVisible();
});
test("inspector loads its large derivative only on use and restores focus", async ({
  page,
}) => {
  const full: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("-full.webp")) full.push(request.url());
  });
  await page.goto("/portfolio/greenfield/");
  expect(full).toEqual([]);
  const trigger = page.locator(".wi-case-opening").getByRole("link", {
    name: /Enlarge: Greenfield Union School District seal in/,
  });
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect.poll(() => full.length).toBe(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(trigger).toBeFocused();
  expect(
    await page.locator("html").getAttribute("data-wc-interaction-scroll-lock"),
  ).toBeNull();
});
test("brand kit chapters support keyboard navigation and adapt to a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services/brand-identity/");
  await expect(page.locator(".wc-identity-service")).toHaveClass(/is-enhanced/);
  const chapters = page.getByRole("navigation", { name: "Kit chapters" });
  await chapters.getByRole("button", { name: "Start" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(chapters.getByRole("button", { name: /Cap/ })).toHaveAttribute("aria-current", "page");
  const crown = page.getByRole("slider", { name: "Crown color" });
  await crown.press("ArrowRight");
  await expect(crown).toHaveAttribute("aria-valuenow", "1.00");
  await chapters.getByRole("button", { name: /Cap/ }).focus();
  await page.keyboard.press("End");
  await expect(chapters.getByRole("button", { name: "Files" })).toHaveAttribute("aria-current", "page");
  await page.setViewportSize({width: 390, height: 844});
  await expect(page.locator(".popbase #pop")).toBeVisible();
  await expect(crown).toBeVisible();
});
test("world downloads neither video nor model before activation and cleans up the viewer", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/proof-motion/"))
      requests.push(request.url());
  });
  await page.goto("/portfolio/westcose-world/");
  await page.locator("#world-credits").scrollIntoViewIfNeeded();
  expect(requests).toEqual([]);
  await page
    .getByRole("button", { name: "Inspect the pier sign in 3D" })
    .click();
  await expect
    .poll(() => requests.some((url) => url.endsWith("pier-sign.glb")))
    .toBe(true);
  await expect(
    page.getByText("Drag to turn, or use the controls below."),
  ).toBeVisible({ timeout: 20000 });
  await page.getByRole("button", { name: "Wireframe", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Wireframe", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Close viewer", exact: true }).click();
  await expect(page.locator(".wi-viewer canvas")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Inspect the pier sign in 3D" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Play the artwork reel" }).click();
  await expect(page.locator(".wi-reel video")).toBeVisible();
  await expect
    .poll(() => requests.some((url) => url.endsWith("world-reel.mp4")))
    .toBe(true);
});
test("Studio Hours keeps the brief across service changes, validation and phone layouts", async ({ page }) => {
  const received: Record<string, string>[] = [];
  await page.route("**/api/contact**", async route => {
    const data = route.request().postDataJSON();
    received.push(data);
    await route.fulfill({ json: { ok: true, submissionId: data.submissionId } });
  });
  await page.goto("/start-a-project/?service=unknown");
  const type = page.getByRole("combobox", { name: "Project type" });
  const summary = page.getByLabel("What are you making?");
  const send = page.getByRole("button", { name: "Send project brief" });
  await expect(page.getByRole("button", { name: "Not sure yet" })).toHaveAttribute("aria-pressed", "true");
  await send.click();
  await expect(summary).toBeFocused();
  await summary.fill("We need artwork for the back of our team shirts.");
  await page.getByRole("button", {name:"Apparel & merch"}).click();
  await page.locator(".sb-extra summary").click();
  await expect(page.locator("#production-hint")).toContainText("garment types");
  await page.getByLabel("Production details").fill("40 navy shirts");
  await page.getByLabel("Your name").fill("Studio Review");
  await page.getByLabel("Email address").fill("review@invalid");
  await send.click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  expect(received).toHaveLength(0);
  await page.setViewportSize({width:390,height:844});
  await expect(type).toHaveValue("Apparel Design");
  await type.selectOption("Illustration");
  await expect(summary).toHaveValue("We need artwork for the back of our team shirts.");
  await page.getByLabel("Email address").fill("review@example.com");
  await send.click();
  await expect(page.getByText("Brief received")).toBeVisible();
  expect(received[0]).toMatchObject({ projectType: "Illustration", production: "40 navy shirts" });
  expect(page.url()).not.toContain("review@example.com");
});

test("brief preselection and failed delivery retain the entered answers", async ({
  page,
}) => {
  await page.route("**/api/contact**", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        ok: false,
        message: "Delivery unavailable for this test.",
      }),
    }),
  );
  await page.goto("/start-a-project/?service=game-artwork");
  await expect(page.locator("#project-brief-project-type")).toHaveValue(
    "Game Artwork",
  );
  await page.locator("#project-brief-name").fill("Studio Review");
  await page.locator("#project-brief-email").fill("review@example.com");
  await page
    .locator("#project-brief-summary")
    .fill("Custom artwork for a game environment with original signs.");
  await page.locator("form.wc-project-brief button[type=submit]").click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    "Delivery unavailable for this test.",
  );
  await expect(page.getByRole("button", { name: "Open email draft" })).toBeVisible();
  await expect(page.locator("#project-brief-name")).toHaveValue(
    "Studio Review",
  );
});
test("readable without JavaScript and with reduced motion", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/services/brand-identity/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "The logo family." }),
  ).toBeVisible();
  await expect(page.locator("#family img").first()).toHaveAttribute(
    "src",
    /\/api\/proof-media\/service-identity-script\.svg$/,
  );
  await page.goto("/start-a-project/");
  await expect(
    page.getByRole("button", { name: "Send project brief" }),
  ).toBeDisabled();
  await expect(page.locator("form")).toHaveAttribute("method", "post");
  await expect(
    page.getByText("The brief needs JavaScript to send."),
  ).toBeVisible();
  await page.goto("/portfolio/");
  await page.getByLabel("Audience", { exact: true }).selectOption("education");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/audience=education/);
  await expect(page.locator(".brand-card")).toHaveCount(7);
  await expect(page.locator(".brand-card strong").first()).toHaveText("Greenfield");
  await context.close();
});
test("private media allowlist and contact POST slash normalization", async ({
  request,
}) => {
  expect(
    (await request.get("/api/proof-media/not-an-approved-asset.webp")).status(),
  ).toBe(404);
  const range = await request.get("/api/proof-motion/world-reel.mp4", {
    headers: { Range: "bytes=0-31" },
  });
  expect(range.status()).toBe(206);
  expect((await range.body()).length).toBe(32);
  expect(
    (
      await request.get("/api/proof-motion/world-reel.mp4", {
        headers: { Range: "bytes=999999999-" },
      })
    ).status(),
  ).toBe(416);
  const invalid = await request.post("/api/contact", { data: {} });
  expect(invalid.status()).toBe(422);
});
