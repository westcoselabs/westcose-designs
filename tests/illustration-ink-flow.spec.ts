import { expect, test } from "@playwright/test";

test.describe("phone glass overlay", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test("the ink lens drifts, follows a finger and rests with reduced motion", async ({
    page,
  }) => {
    await page.goto("/illustration-design/");
    const overlay = page.getByRole("group", { name: "Glass overlay" });
    const canvas = page.locator(".if-lens-image canvas");
    const position = () =>
      canvas.evaluate((el: HTMLCanvasElement) => {
        const gl = el.getContext("webgl")!;
        const program = gl.getParameter(gl.CURRENT_PROGRAM);
        const lens = gl.getUniformLocation(program, "u_lens");
        if (!lens) throw new Error("The hero lens shader is unavailable");
        return Array.from(gl.getUniform(program, lens) as Float32Array);
      });
    await expect(
      overlay.getByRole("button", { name: "Ink only" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(canvas).toBeVisible();
    const start = await position();
    await expect
      .poll(async () => Math.abs((await position())[0] - start[0]))
      .toBeGreaterThan(3);

    const frame = page.locator(".if-lens-image");
    const bounds = (await frame.boundingBox())!;
    await frame.dispatchEvent("pointerdown", {
      clientX: bounds.x + 60,
      clientY: bounds.y + 70,
      pointerType: "touch",
      buttons: 1,
    });
    const finger = [expect.closeTo(60, 0), expect.closeTo(70, 0)];
    await expect.poll(position).toEqual(finger);
    await frame.dispatchEvent("pointerup", { pointerType: "touch" });
    await expect.poll(async () => (await position())[0]).toBeGreaterThan(65);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(position).toEqual(finger);
    const resting = await position();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    expect(await position()).toEqual(resting);
    await overlay.getByRole("button", { name: "Artwork" }).tap();
    await expect(canvas).toBeHidden();
  });
});

test("the commission ticket prints as it enters view and locates each requested element", async ({
  page,
}) => {
  await page.goto("/illustration-design/");
  const ticket = page.locator(".if-ticket");
  const printer = page.locator(".if-ticket-printer");
  const paperOffset = () =>
    ticket.evaluate(
      (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42,
    );
  await printer.evaluate((el) =>
    scrollBy({
      top: el.getBoundingClientRect().top - innerHeight * 0.66,
      behavior: "instant",
    }),
  );
  await expect.poll(paperOffset).toBeLessThan(-30);
  await printer.evaluate((el) =>
    scrollBy({
      top: el.getBoundingClientRect().top - innerHeight * 0.19,
      behavior: "instant",
    }),
  );
  await expect.poll(paperOffset).toBeCloseTo(0, 0);
  const sun = ticket.getByRole("button", { name: "Setting sun" });
  await sun.hover();
  await expect(sun).toHaveAttribute("data-highlighted", "true");
  await expect(ticket.locator("ellipse")).toHaveAttribute("cx", "443");
  await ticket.getByRole("heading").hover();
  await expect(ticket.locator("ellipse")).toHaveCount(0);
  await sun.focus();
  await sun.press("Tab");
  const pines = ticket.getByRole("button", { name: "Pine trees" });
  await expect(pines).toBeFocused();
  await expect(pines).toHaveAttribute("data-highlighted", "true");
  await expect(ticket.locator("ellipse")).toHaveAttribute("cx", "1012");
  await page.getByRole("link", { name: "See how it was built" }).click();
  await expect(page).toHaveURL(/#drawn$/);
});

test.describe("touch commission ticket", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 320, height: 720 },
    reducedMotion: "reduce",
  });
  test("the full receipt fits and tapping an element toggles its spotlight", async ({
    page,
  }) => {
    await page.goto("/illustration-design/#commission");
    const ticket = page.locator(".if-ticket");
    await expect(ticket).toHaveCSS("transform", "none");
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    const drips = ticket.getByRole("button", { name: "Paint drips" });
    await drips.tap();
    await expect(drips).toHaveAttribute("aria-pressed", "true");
    await expect(ticket.locator("ellipse")).toHaveAttribute("cy", "1440");
    await drips.tap();
    await expect(drips).toHaveAttribute("aria-pressed", "false");
    await expect(ticket.locator("ellipse")).toHaveCount(0);
  });
});

test("the phone drawing controls preserve the reading position and open an illustration brief", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/illustration-design/");
  await page.getByRole("link", { name: "Watch one get drawn" }).click();
  const group = page.getByRole("group", { name: "Drawing stage", exact: true });
  const drawing = page.getByRole("group", { name: "Drawing preview" });
  await group.getByRole("button", { name: "Ink", exact: true }).click();
  await expect(page.locator(".if-hud")).toHaveText("2 / 5 · Ink");
  const before = await page.evaluate(() => scrollY);
  const swipe = (endX: number, endY: number) =>
    drawing.evaluate(
      (target, [x, y]) => {
        const touch = (clientX: number, clientY: number) =>
          new Touch({ identifier: 0, target, clientX, clientY });
        target.dispatchEvent(
          new TouchEvent("touchstart", {
            bubbles: true,
            touches: [touch(290, 350)],
          }),
        );
        target.dispatchEvent(
          new TouchEvent("touchend", {
            bubbles: true,
            changedTouches: [touch(x, y)],
          }),
        );
      },
      [endX, endY],
    );
  await swipe(130, 352);
  await expect(group.getByRole("button", { name: "Shapes" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await swipe(280, 220);
  await expect(group.getByRole("button", { name: "Shapes" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(
    3,
  );
  await group.getByRole("button", { name: "Proof" }).click();
  await expect(page.locator(".if-shirt")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Gloves & grip" }).click();
  await expect(
    page.getByRole("img", { name: "Gloves & grip enlarged" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("link", { name: "Commission an illustration" })
    .last()
    .click();
  await expect(page).toHaveURL(/\/start-a-project\/\?service=illustration/);
  await expect(page.locator("main select").first()).toHaveValue(
    /illustration/i,
  );
});

test("reduced-motion visitors can inspect the original layers without WebGL", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      return type.includes("webgl")
        ? null
        : Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/illustration-design/");
  await page.getByRole("button", { name: "Ink", exact: true }).click();
  await expect(
    page.getByRole("img", {
      name: "Linework stage of the Golfing Bear illustration",
    }),
  ).toBeVisible();
  const frame = page.getByRole("button", {
    name: "Move detail frame with the arrow keys",
  });
  await frame.focus();
  await frame.press("ArrowRight");
  await expect(
    page.getByRole("img", { name: "Selected detail enlarged" }),
  ).toBeVisible();
});
