import { expect, test, type Page } from "@playwright/test";

const projects = ["hillbilly-flannel", "proformance", "full-cycle-glass", "vested", "eightysixd", "nineteenth-hole"];

async function checkProject(page: Page, index: number) {
  const link = page.locator("#scene-03").getByRole("link", { name: /^View Project/ });
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", `/portfolio/${projects[index]}/`);
  await expect(link).toBeInViewport({ ratio: 1 });
  await expect.poll(() => link.evaluate(a => {
    const r = a.getBoundingClientRect();
    const rail = document.querySelector(".wc-brand-development__rail")!;
    return r.height >= 44 && r.bottom < rail.getBoundingClientRect().top &&
      document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("a") === a;
  })).toBe(true);
}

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

test("identity links follow the active caption on tablet, desktop and short landscape", async ({ page }) => {
  await home(page);
  test.skip((await page.locator("#hero-services a").first().getAttribute("href"))?.startsWith("#") === true);
  for (const [width, height] of [[1440, 900], [820, 820], [568, 320], [667, 375]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.locator(".wc-brand-development-motion").evaluate(el => el.clientHeight)).toBe(height);
    for (const [progress, index] of [[0, 0], [0.38, 2], [0.97, 5], [0.24, 1]]) {
      await seek(page, "03", progress);
      await checkProject(page, index);
    }
  }
});

test("the static identity story has one direct link per caption", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  test.skip((await page.locator("#hero-services a").first().getAttribute("href"))?.startsWith("#") === true);
  await expect(page.locator("#scene-03 .wc-brand-development__intro a")).toBeHidden();
  const links = page.locator("#scene-03 figcaption a");
  await expect(links).toHaveCount(projects.length);
  for (const [index, slug] of projects.entries()) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute("href", `/portfolio/${slug}/`);
    await expect(link).toHaveAccessibleName(/^View Project .+\w/);
    await link.click({ trial: true });
  }
});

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

  test("the studio planet lands in the moving page without a second copy or a scroll stop", async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 812 });
    await home(page);
    const orbit = page.locator("#scene-06");
    await expect(orbit).toHaveAttribute("data-orbit-flow", "true");
    await expect(orbit.locator(".wc-home-scene__stage")).toHaveCSS("position", "relative");
    const art = orbit.locator("[data-orbit-bridge-art]");
    const studio = page.locator("#scene-05 .wc-studio__art");
    const move = async (offset: number) => {
      await orbit.evaluate((el, y) => {
        scrollTo({ top: scrollY + el.getBoundingClientRect().top - y, behavior: "instant" });
      }, offset);
    };
    await move(330);
    await expect(studio).toBeInViewport();
    await expect(orbit.locator(".wc-scene-orbit__system")).toBeHidden();
    const source = (await studio.boundingBox())!;
    await move(322);
    await expect(art).toBeVisible();
    await expect.poll(async () => {
      const box = (await art.boundingBox())!;
      return Math.max(Math.abs(box.y - source.y), Math.abs(box.x - source.x), Math.abs(box.width - source.width));
    }).toBeLessThan(4);
    for (const offset of [160, 0, -150, 160]) {
      await move(offset);
      if (offset > 0) {
        await expect(art).toBeVisible();
        await expect.poll(async () => (await art.boundingBox())!.width).toBeLessThan(source.width * .85);
        await expect.poll(async () => {
          const box = (await art.boundingBox())!;
          return box.x + box.width / 2;
        }).toBeGreaterThan(260);
      } else {
        await expect(art).toBeHidden();
        await expect.poll(async () => (await orbit.locator(".wc-home-scene__stage").boundingBox())!.y).toBeCloseTo(offset, 0);
      }
    }
  });

  test("a retracting phone toolbar does not reset scroll on every resize", async ({ page }) => {
    await home(page);
    await seek(page, "05", .45);
    await page.waitForTimeout(500);
    const resets = await page.evaluate(async () => {
      const stage = document.querySelector<HTMLElement>("#scene-05 .wc-home-scene__stage")!;
      const height = stage.clientHeight;
      const original = window.scrollTo;
      let count = 0;
      window.scrollTo = (...args: [number, number] | [ScrollToOptions?]) => {
        if (args[1] === 0) count++;
        Reflect.apply(original, window, args);
      };
      try {
        for (let i = 1; i <= 10; ++i) {
          stage.style.minHeight = height + i * 4 + "px";
          await new Promise(requestAnimationFrame);
        }
        return count;
      } finally {
        stage.style.removeProperty("min-height");
        window.scrollTo = original;
      }
    });
    expect(resets).toBeLessThanOrEqual(2);
  });

  test("toolbar motion preserves the pinned artwork and downstream section positions", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 795 });
    await home(page);
    await expect(page.locator("#scene-02")).toHaveAttribute("data-paper-mode", "cinematic");
    await page.evaluate(() => document.fonts.ready);
    await seek(page, "03", .173);
    const brand = page.locator(".wc-brand-development-motion");
    await expect(brand).toHaveAttribute("data-brand-development-beat", "mark");
    // Only dvh changes on toolbar collapse. Resizing the entire test viewport
    // would also change svh and model a different screen instead.
    const measure = (extra: number) => page.evaluate((px) => {
      document.documentElement.style.setProperty("--wc-home-stage-height", `calc(100svh + ${px}px)`);
      return ["01-5", "02", "03", "04", "05", "06", "07"].map(id => {
        const scene = document.getElementById("scene-" + id)!;
        const stage = scene.querySelector<HTMLElement>(".wc-home-scene__stage")!;
        return {
          id,
          top: Math.round(scene.getBoundingClientRect().top + scrollY),
          travel: scene.offsetHeight - stage.offsetHeight,
        };
      });
    }, extra);
    const baseline = await measure(0);
    for (const change of [36, 72, 0]) {
      expect(await measure(change)).toEqual(baseline);
      await expect(brand).toHaveCSS("height", `${795 + change}px`);
      await expect(brand).toHaveAttribute("data-brand-development-beat", "mark");
    }
  });

  test("phone stages fill the changing viewport and the intro opens Hillbilly Flannel", async ({ page }) => {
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
    const link = page.getByRole("link", { name: /View Project.*Hillbilly Flannel/ });
    if ((await page.locator("#hero-services a").first().getAttribute("href"))?.startsWith("/")) {
      await expect(link).toHaveAttribute("href", "/portfolio/hillbilly-flannel/");
      await expect(link).toBeInViewport({ ratio: 1 });
      await link.tap({ trial: true });
      await seek(page, "03", 0.1);
      await checkProject(page, 0);
    } else {
      await expect(link).toHaveCount(0);
    }
  });

  test("portrait film follows the swipe in both directions without loading a second movie", async ({ page }) => {
    await home(page);
    const film = page.locator("#scene-02 canvas.wc-scene-falling__video");
    // Read the actual source cell, independent of GPU colour rounding and the
    // fractional blend into the following frame.
    await film.evaluate((canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d", { alpha: false })!;
      ctx.drawImage = new Proxy(ctx.drawImage, {
        apply(draw, receiver, args) {
          const [image, x, y] = args;
          if (ctx.globalAlpha === 1) {
            const sheet = Number(image.src.match(/portrait-(\d+)\.webp$/)?.[1]);
            canvas.dataset.frame = String(sheet * 16 + y / canvas.height * 4 + x / canvas.width);
          }
          return Reflect.apply(draw, receiver, args);
        },
      });
    });
    await seek(page, "02", .1);
    await expect(film).toBeVisible();
    // The film runs from one screen before the pin through its 160svh travel
    // and another screen of exit. Check both ends of a long swipe.
    const expected = (p: number) => String(Math.floor((1 + 1.6 * p) / 3.6 * 159));
    await expect(film).toHaveAttribute("data-frame", expected(.1));
    await seek(page, "02", .8);
    await expect(film).toHaveAttribute("data-frame", expected(.8));
    await seek(page, "02", .1);
    await expect(film).toHaveAttribute("data-frame", expected(.1));
    await expect(page.locator("#scene-02 video")).not.toHaveAttribute("src", /.+/);
  });

  test("a missing mobile film sheet falls back to the portrait MP4", async ({ page }) => {
    await page.route("**/falling-studio/portrait-*.webp", route => route.abort());
    await home(page);
    await seek(page, "02", .25);
    const film = page.locator('#scene-02 [data-video-state="ready"]');
    await expect(film.locator("video")).toHaveAttribute("src", /falling-scrub-portrait\.mp4$/);
    await expect(film.locator("canvas.wc-scene-falling__video")).toBeHidden();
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
    const hasProjects = (await page.locator("#hero-services a").first().getAttribute("href"))?.startsWith("/");
    for (const [i, beat] of beats.entries()) {
      await seek(page, "03", 0.1 + 0.14 * i);
      await expect(page.locator(".wc-brand-development-motion")).toHaveAttribute(
        "data-brand-development-beat",
        beat,
      );
      if (hasProjects) await checkProject(page, i);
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
