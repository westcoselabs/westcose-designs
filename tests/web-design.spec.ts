import { expect, test } from "@playwright/test";

test("the glass browser follows site links and supports keyboard resizing", async ({ page }) => {
  await page.goto("/website-design/");
  const show = page.locator("#sites");
  await expect(show).toHaveClass(/ready/, { timeout: 20000 });
  await show.getByRole("link", { name: "See five sites" }).click();
  const width = show.getByRole("slider", { name: "Screen width" });
  await expect(show.locator(".grip")).toHaveClass(/on/);
  await width.press("Home");
  await expect(width).toHaveAttribute("aria-valuetext", "390 pixels wide");
  await expect(show.locator("#riley [data-at=phone]")).toHaveClass(/on/);
  await width.press("End");
  await expect(width).toHaveAttribute("aria-valuetext", "1440 pixels wide");
  const handle = (await show.locator(".grip").boundingBox())!;
  const edge = handle.x + handle.width / 2;
  const middle = handle.y + handle.height / 2;
  await page.mouse.move(edge, middle);
  await page.mouse.down();
  await page.mouse.move(edge - 80, middle, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => Number(await width.inputValue())).toBeLessThan(1400);
  await show.getByRole("link", { name: "Barber Refinery", exact: true }).click();
  await expect(show.locator("#barber")).toHaveClass(/on/);
  await expect(show.locator("#barber .go")).toHaveAttribute("href", "https://westcoselabs.com/projects/barber-refinery");

  // A lost context must restore every card, including the ones marked inert
  // while the animated browser was showing another project.
  await show.locator("canvas").evaluate((canvas: HTMLCanvasElement) =>
    canvas.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(show).not.toHaveClass(/live/);
  await expect(show.locator(".site[inert]")).toHaveCount(0);
  await expect(show.locator(".go:visible")).toHaveCount(5);
});

test("the phone showcase opens a site from its URL and can be browsed by touch", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await page.goto("/website-design/#trends");
    const show = page.locator("#sites");
    await expect(show).toHaveClass(/ready/, { timeout: 20000 });
    await expect(show.locator("#trends")).toHaveClass(/on/);
    await show.getByRole("link", { name: "Strands Co.", exact: true }).tap();
    await expect(show.locator("#strands")).toHaveClass(/on/);
    await expect(show.getByRole("slider")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await page.close();
  }
});

test("a phone can read the five comparisons, project index and FAQs with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/website-design/#trends");
  await expect(page.locator("#sites canvas")).toBeHidden();
  await expect(page.locator("#trends .pair img")).toHaveCount(2);
  await expect(page.locator("#trends")).toBeInViewport();
  await expect(page.locator("#projects li a")).toHaveCount(14);
  await expect(page.locator("#how ol li")).toHaveCount(4);
  const question = page.getByText("Can you fix the site I already have?", { exact: true });
  await question.click();
  await expect(page.getByText("Yes. Send me the link", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
