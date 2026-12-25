import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("game artwork combines a shirt and board and supports keyboard browsing", async ({ page }) => {
  await page.goto("/services/game-artwork/");
  await expect(page.locator(".wc-game-service")).toHaveClass(/is-enhanced/);
  await expect(page.locator("#lo [data-wc-control]")).toHaveCount(0);
  await expect(page.locator("#lo .lo-equip strong")).toHaveCSS("text-transform", "uppercase");
  await page.locator('label:has([value="perks-kick-push"])').click();
  await page.locator('button[data-side="front"]').click();
  await expect(page.locator("[data-skater]")).toHaveAttribute("src", /kick-push-front\.webp$/);
  await page.locator('button[data-dept="boards"]').click();
  await page.locator('label:has([value="dead-coast-keep-out"])').click();
  await page.getByRole("button", { name: "Equip preview" }).click();
  await expect(page.locator("#lo [data-status]")).toContainText("Setup equipped");
  await expect(page.locator("#toast")).toContainText("Kick Push + Keep Out");

  const decks = page.locator("#track .dk");
  await expect(decks).toHaveCount(12);
  await decks.first().click();
  const viewer = page.getByRole("dialog", { name: "Artwork viewer" });
  await expect(viewer).toBeVisible();
  const first = await viewer.locator("img").getAttribute("src");
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("img")).not.toHaveAttribute("src", first!);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(decks.first()).toBeFocused();
  await expect(page.locator("html")).not.toHaveAttribute("data-wc-interaction-scroll-lock");
});

test("game artwork connects each perk machine to its effect, HUD icon and optional shirt", async ({ page }) => {
  await page.goto("/services/game-artwork/");
  await expect(page.locator(".wc-game-service")).toHaveClass(/is-enhanced/);
  const perks = page.locator("#perks");
  const machines = perks.getByRole("group", { name: "Perk machines" });
  const shot = perks.locator(".perk-shot");
  const shirts = perks.locator(".perk-tee");
  const designs = perks.locator("#seven button");
  await expect(machines.getByRole("button")).toHaveCount(7);
  await expect(designs).toHaveCount(7);
  for (const [name, effect] of [
    ["Lifeline", "Self-revive in 10s"], ["Quick Rack", "Half the reload time"],
    ["Kick Push", "+7% movement speed"], ["Deadeye Drip", "Headshot aim assist"],
    ["Trigger Happy", "+33% fire rate"], ["Thick Skull", "250 max health"],
    ["Pelican Pouch", "Third weapon slot"],
  ]) {
    const button = machines.getByRole("button", { name });
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(perks.locator("#perkDetail h3")).toHaveText(name);
    await expect(designs.filter({ hasText: name })).toContainText(effect);
    const key = name.toLowerCase().replace(" ", "-");
    const src = `/api/proof-media/service-game-machine-${key}.webp`;
    await expect(shot.locator("img")).toHaveAttribute("src", src);
    await expect.poll(() => shot.locator("img").evaluate((img: HTMLImageElement) =>
      img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(shirts.locator("img").last()).toHaveAttribute("src", `/api/proof-media/service-game-lo-perks-${key}-back.webp`);
  }
  await expect(perks.locator("#perkDetail")).toContainText("4,000 pts");
  await shot.click();
  const viewer = page.getByRole("dialog", { name: "Artwork viewer" });
  await expect(viewer.locator("img")).toHaveAttribute("src", /machine-pelican-pouch/);
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("img")).toHaveAttribute("src", /perk-art-pelican-pouch/);
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("img")).toHaveAttribute("src", /perk-icons-pelican-pouch/);
  await page.keyboard.press("Escape");
  await expect(shot).toBeFocused();
  const icon = designs.first().locator(".pk-icon img");
  await expect(icon).toHaveCSS("width", "44px");
  await perks.getByRole("button", { name: /Touch 24/ }).click();
  await expect(icon).toHaveCSS("width", "24px");
  await expect(icon).toHaveCSS("height", "30px");
  await shirts.getByRole("button", { name: "Next perk shirt" }).click();
  await expect(shirts).toContainText("Lifeline");
  await expect(perks.locator("#perkDetail h3")).toHaveText("Pelican Pouch");
});

test("packaging supports layer changes and checking the label trim", async ({ page }) => {
  await page.goto("/services/packaging-labels/");
  await expect(page.locator(".wc-packaging-service")).toHaveClass(/is-enhanced/);
  await page.locator('#views [data-v="1"]').click();
  const fold = page.locator('#tools [data-ly="fold"]');
  await fold.click();
  await expect(fold).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#openPin svg.no-fold")).toHaveCount(1);
  await page.locator("#off").press("End");
  await expect(page.locator("#offV")).toContainText("0.0500");
  await page.getByRole("button", { name: "Stops at the trim" }).click();
  await expect(page.locator("#rowB")).toHaveClass(/bad/);
});

test("game artwork lets visitors try on a sticker and switch poster sets with reduced motion", async ({ page }) => {
  await page.goto("/services/game-artwork/");
  const stickers = page.locator("#pile button");
  await expect(stickers).toHaveCount(16);
  await stickers.first().press("Enter");
  const viewer = page.getByRole("dialog", { name: "Artwork viewer" });
  await viewer.getByRole("button", { name: "Try on the shirt" }).click();
  await expect(viewer).toBeHidden();
  await expect(page.locator("[data-skater]")).toHaveAttribute("src", /gullty-as-charged-back\.webp$/);
  await expect(page.locator(".lo-h1")).toBeFocused();

  const posters = page.getByRole("group", { name: "Show the posters" });
  await posters.getByRole("button", { name: "Outbreak" }).click();
  await expect(page.locator(".sr-c2")).toHaveAttribute("aria-hidden", "false");
  await expect(page.locator(".sr-c2")).toHaveCSS("clip-path", "none");
  await posters.getByRole("button", { name: "Public service" }).click();
  await expect(page.locator(".sr-c1")).toHaveAttribute("aria-hidden", "false");
  await expect(page.locator(".sr-c2")).toHaveCSS("clip-path", /^inset/);
  await expect(page.locator(".deck-cut")).toBeHidden();
});

test.describe("mobile game artwork", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "no-preference" });

  test("fallen stickers keep their angle when others land on the pile", async ({ page }) => {
    await page.goto("/services/game-artwork/");
    const pile = page.locator("#pile");
    await expect(page.locator(".wc-game-service")).toHaveClass(/is-enhanced/);
    await pile.scrollIntoViewIfNeeded();
    const stickers = pile.getByRole("button");
    await expect(stickers).toHaveCount(10);
    const expectLanded = () => expect.poll(async () => {
      await pile.scrollIntoViewIfNeeded();
      return pile.evaluate(el => {
        const bounds = el.getBoundingClientRect();
        return [...el.children].every(child => child.getBoundingClientRect().top > bounds.top + bounds.height / 2);
      });
    }, { timeout: 10000 }).toBe(true);
    await expectLanded();
    const angles = () => stickers.evaluateAll(items => items.map(el =>
      (el as HTMLElement).style.transform.split("rotate(")[1]));
    const expectSettledAngles = () => expect.poll(async () => {
      const initial = await angles();
      await page.waitForTimeout(400);
      return (await angles()).every((angle, i) => angle === initial[i]);
    }, { timeout: 8000 }).toBe(true);
    await expectSettledAngles();
    const before = await angles();
    await pile.tap({ position: { x: 90, y: 75 } });
    await expect(stickers).toHaveCount(11);
    await expectLanded();
    await expectSettledAngles();
    expect((await angles()).slice(0, before.length)).toEqual(before);

    await stickers.last().hover();
    await page.mouse.down();
    await expect(pile.locator(".drag")).toHaveCount(1);
    const bounds = (await pile.boundingBox())!;
    await page.mouse.move(bounds.x + bounds.width * 0.7, bounds.y + bounds.height * 0.3, { steps: 6 });
    await page.mouse.up();
    await expectLanded();
    await expectSettledAngles();
  });

  test("scrolls from the loadout into the capture and back without the sections sliding over each other", async ({ page }) => {
    await page.goto("/services/game-artwork/");
    await expect(page.locator(".wc-game-service")).toHaveClass(/is-enhanced/);
    const section = page.locator("#real");
    const top = await section.evaluate(el => el.getBoundingClientRect().top + scrollY);
    for (const offset of [-420, -160, 20, -160, -420]) {
      await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), top + offset);
      await expect.poll(() => page.locator(".wc-game-service #top").evaluate(el =>
        Math.round(el.getBoundingClientRect().bottom))).toBeCloseTo(-offset, 0);
      await expect.poll(() => section.locator(".real-console").evaluate(el =>
        Math.round(el.getBoundingClientRect().top))).toBeCloseTo(Math.max(0, -offset), 0);
    }
    await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), top + 1);
    await expect(page.locator("#realM")).toContainText("Step 01");
    const end = await section.evaluate(el => el.getBoundingClientRect().bottom + scrollY - innerHeight);
    await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), end - 1);
    await expect(page.locator("#realM")).toContainText("Step 08");
  });
});

test("game artwork reveals the outbreak posters on scroll and rewinds to public service", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/services/game-artwork/");
  const section = page.locator("#outbreak");
  const pin = section.locator("#srPin");
  await expect(page.locator(".wc-game-service")).toHaveClass(/is-enhanced/);
  const scrollToProgress = (progress: number) => section.evaluate((el, progress) => {
    const height = el.querySelector("#srPin")!.clientHeight;
    const distance = (el.clientHeight - height) * progress;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + distance, behavior: "instant" });
  }, progress);

  await scrollToProgress(0.4);
  // Across a single row, the drip cutouts expose both real poster panels.
  await expect.poll(() => pin.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const visible = new Set<Element>();
    for (let x = rect.left; x < rect.right; x += 8) {
      const panel = document.elementFromPoint(x, rect.top + rect.height * 0.58)?.closest(".sr-c");
      if (panel) visible.add(panel);
    }
    return visible.size;
  })).toBe(2);
  await scrollToProgress(0.98);
  await expect(pin.getByRole("button", { name: "Outbreak" })).toHaveAttribute("aria-pressed", "true");
  await expect(pin.locator(".sr-c2")).toHaveCSS("clip-path", "none");
  await scrollToProgress(0);
  await expect(pin.getByRole("button", { name: "Public service" })).toHaveAttribute("aria-pressed", "true");
  await expect(pin.locator(".sr-c2")).toHaveCSS("clip-path", /^inset/);
});

test("print design drops distinct artwork and keeps the WestCose patch as the replay control", async ({ page }) => {
  await page.goto("/services/print-design/");
  const print = page.locator(".wc-print-service");
  const replay = print.getByRole("button", { name: "Drop again" });
  await expect(replay.locator("img")).toHaveAttribute("src", /service-identity-patch\.svg$/);
  const stickers = print.locator(".decal img");
  const sources = () => stickers.evaluateAll(images => images.map(image => image.getAttribute("src")));
  for (const [width, height, count] of [[1440, 900, 20], [768, 1024, 14], [390, 844, 9]]) {
    await page.setViewportSize({ width, height });
    await expect(stickers).toHaveCount(count);
    const before = await sources();
    expect(new Set(before).size).toBe(count);
    expect(before.some(src => src?.includes("dead-coast-stickers-"))).toBe(true);
    await print.locator(".wall").click({ position: { x: 40, y: 135 } });
    await expect(stickers).toHaveCount(count + 1);
    expect(new Set(await sources()).size).toBe(count + 1);
    await replay.click();
    expect(await sources()).not.toEqual(before);
    await expect(stickers).toHaveCount(count);
    await expect.poll(() => stickers.evaluateAll(images =>
      images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  }
});

test("print stickers stop moving after a drop and a throw", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/services/print-design/");
  const decals = page.locator(".wc-print-service .decal");
  await expect(decals).toHaveCount(20);
  const expectRest = async () => {
    await expect.poll(() => decals.evaluateAll(async items => {
      const band = document.querySelector(".fall-zone .landing")!.getBoundingClientRect();
      const landed = items.every(item => {
        const rect = item.getBoundingClientRect();
        return rect.top + rect.height / 2 >= band.top;
      });
      if (!landed) return false;
      const positions = items.map(item => (item as HTMLElement).style.transform);
      await new Promise(resolve => setTimeout(resolve, 500));
      return items.every((item, i) => (item as HTMLElement).style.transform === positions[i]);
    }), { timeout: 10000 }).toBe(true);
  };
  await expectRest();
  await decals.last().hover();
  await page.mouse.down();
  await expect(page.locator(".decal[data-held]")).toHaveCount(1);
  await page.mouse.move(720, 200, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator(".decal[data-held]")).toHaveCount(0);
  await expectRest();
});

test("print study, proof guides and sticker cut paths work on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/services/print-design/");
  const print = page.locator(".wc-print-service.is-enhanced");
  for (const format of ["sign", "duplex", "sticker", "flyer"]) {
    await print.locator(`[data-format="${format}"]`).click();
    await expect(print.locator(`.artboard [data-piece="${format}"]`)).toBeVisible();
    await expect(print.locator(`[data-info="${format}"]`)).toBeVisible();
  }
  await print.getByRole("button", { name: "Flip card" }).click();
  await expect(print.locator(".side")).toHaveText("Back");
  await print.getByRole("button", { name: "Show guides" }).click();
  await expect(print.locator("#setup")).toBeVisible();
  await print.getByRole("button", { name: "Stickers", exact: true }).click();
  await expect(print.locator("#rack figure:not([hidden])")).toHaveCount(16);
  const pier = print.locator('[data-sticker="pier-pressure"]');
  await pier.click();
  const viewer = print.getByRole("dialog");
  await viewer.getByRole("button", { name: "Show cut path" }).click();
  await expect(viewer.locator(".trace svg")).toBeVisible();
  await expect(viewer.locator(".trace path").first()).toHaveAttribute("d", /^M/);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(pier).toBeFocused();
});

for (const [slug, name] of [
  ["game-artwork", "Game Artwork"],
  ["packaging-labels", "Packaging & Labels"],
  ["brand-identity", "Brand Identity"],
  ["print-design", "Business Cards, Flyers & Signs"],
]) {
  test(`${name} loads on mobile and starts the matching project brief`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.url().includes("/api/proof-media/") && !response.ok()) errors.push(response.url());
    });
    await page.goto(`/services/${slug}/`);
    await expect(page.locator("main > .is-enhanced")).toBeVisible();
    await expect(page.locator("main h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator(`main a[href="/start-a-project/?service=${slug}"]`).last().click();
    await expect(page.locator("#project-brief-project-type")).toHaveValue(name);
    expect(errors).toEqual([]);
  });
}
