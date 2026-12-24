import { expect, test } from "@playwright/test";

test("the seven material controls work, and the same canvas renders the visitor's name", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/capabilities/");
  const programs = page.getByRole("navigation", { name: "Choose a program" });
  const stage = page.locator("[data-host=logo] canvas.up");
  await expect(stage).toBeVisible({ timeout: 25000 });
  await expect(programs.getByRole("link")).toHaveCount(7);
  await programs.getByRole("link", { name: "Illustrator" }).click();
  const tail = page.getByRole("slider", { name: "Stretch the tail" });
  await tail.focus();
  await tail.press("End");
  await expect(
    page.getByText("Your change carries into every program after this."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Put it back" }).click();
  await expect(tail).toHaveValue("0");
  await programs.getByRole("link", { name: "Photoshop" }).click();
  const glow = page.getByRole("button", { name: "Glow" });
  await glow.click();
  await expect(glow).toHaveAttribute("aria-pressed", "false");
  await programs.getByRole("link", { name: "Print setup" }).click();
  await page.getByRole("button", { name: "Yellow", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Yellow", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await programs.getByRole("link", { name: "Embroidery" }).click();
  await page.getByRole("slider", { name: "Stitches" }).press("Home");
  await expect(page.locator("#count")).toHaveText(/^0 of /);
  await programs.getByRole("link", { name: "Three.js" }).click();
  await page.getByRole("button", { name: "Wireframe" }).click();
  await expect(page.getByRole("button", { name: "Wireframe" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await programs.getByRole("link", { name: "HTML & CSS" }).click();
  await page.getByRole("button", { name: "Teal", exact: true }).click();
  await expect(page.locator(".wc-capabilities")).toHaveCSS(
    "--wc-signal",
    "#35b5ac",
  );
  const name = page.getByLabel("Type your name or your company’s");
  await name.fill("North Shore");
  await page.locator("[data-host=name]").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-host=name] canvas.up")).toBeVisible();
  await expect(page.locator(".yours a").first()).toHaveAttribute(
    "href",
    "/start-a-project/",
  );
});

test("phone tabs navigate the pinned stage and expose the service illustrations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/capabilities/");
  await expect(page.locator(".make.flow .band canvas.up")).toBeVisible({
    timeout: 25000,
  });
  const tab = page
    .getByRole("navigation", { name: "Choose a program" })
    .getByRole("link", { name: "Print setup" });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-current", "true", { timeout: 12000 });
  await expect(
    page.getByRole("slider", { name: "Line up the plates" }),
  ).toBeInViewport();
  await expect(page.locator(".job figure:visible")).toHaveCount(8);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("the illustrated guide and service links remain usable without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 780 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/capabilities/");
    await expect(page.locator("main h1")).toHaveText("I can make that.");
    await expect(page.locator(".tool > img:visible")).toHaveCount(7);
    await expect(page.locator(".job a")).toHaveCount(8);
    await page
      .getByRole("link", { name: "Logo design", exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/logo-design\/$/);
  } finally {
    await context.close();
  }
});
