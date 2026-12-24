import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";

// The menu is drawn with WebGL. Ask for the real GPU, so these check what a phone shows.
test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  launchOptions: {
    args: process.platform === "win32" ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : [],
  },
});

const screen = (page: Page) => page.locator(".wc-phone-menu");
const nav = (page: Page) => page.getByRole("navigation", { name: "Mobile navigation" });
const toggle = (page: Page) => page.locator(".sheet-toggle");

async function visit(page: Page, path: string, drawn = true) {
  await page.goto(path);
  if (drawn) await page.waitForSelector(".wc-phone-menu > canvas", { state: "attached", timeout: 20000 });
  else await expect(toggle(page)).toBeVisible();
}
async function open(page: Page, settled = true) {
  await toggle(page).tap();
  await expect(toggle(page)).toHaveAccessibleName("Close menu");
  await expect(nav(page)).toBeVisible();
  // The tabs along the bottom are the last to rise.
  if (settled) await expect(nav(page).locator(".tabs")).toHaveCSS("opacity", "1");
}
/** The menu has let go of the page: nothing covers it, and it scrolls and takes focus again. */
async function expectClosed(page: Page) {
  await expect(toggle(page)).toHaveAccessibleName("Menu");
  await expect(screen(page)).toBeHidden();
  expect(await page.evaluate(() => ({
    overflow: document.body.style.overflow,
    locked: document.documentElement.hasAttribute("data-wc-phone-menu"),
    covered: document.documentElement.hasAttribute("data-wc-page-covered"),
    inert: document.querySelectorAll("body > main[inert], body > footer[inert]").length,
  }))).toEqual({ overflow: "", locked: false, covered: false, inert: 0 });
}
const middle = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
/** Press the first place, slide to the second and let go, as a thumb would. */
async function slide(page: Page, from: { x: number; y: number }, to: () => Promise<{ x: number; y: number }>, before = 0) {
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: { x: number; y: number }) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [at] : [] });
  await touch("touchStart", from);
  await page.waitForTimeout(320);
  if (before) await page.waitForTimeout(before);
  const end = await to();
  for (let step = 1; step <= 8; step++) {
    await touch("touchMove", { x: from.x + ((end.x - from.x) * step) / 8, y: from.y + ((end.y - from.y) * step) / 8 });
    await page.waitForTimeout(24);
  }
  await touch("touchEnd");
}

test("the mobile header stays gold before opening, while open and after closing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await visit(page, "/");
  const project = page.locator(".wc-glass-menu .brief");
  const expectGold = async () => {
    await expect(toggle(page)).toHaveCSS("color", "rgb(255, 223, 145)");
    await expect(project).toHaveCSS("color", "rgb(28, 18, 3)");
    // Check the pixels too. The animated canvas can cover a correct CSS fallback.
    const rgb = await sharp(await project.screenshot()).removeAlpha().raw().toBuffer();
    let gold = 0;
    for (let i = 0; i < rgb.length; i += 3) {
      if (rgb[i] > 160 && rgb[i + 1] > 100 && rgb[i] > rgb[i + 2] + 45) gold++;
    }
    expect(gold).toBeGreaterThan((rgb.length / 3) * 0.35);
  };
  await expectGold();
  await open(page);
  await expectGold();
  await toggle(page).tap();
  await expectClosed(page);
  await expectGold();
});

test("every choice is a real, clearly named link", async ({ page }) => {
  await visit(page, "/contact-us/");
  await open(page);
  const links = await nav(page).getByRole("link").evaluateAll((all) =>
    all.map((a) => [a.getAttribute("aria-label") ?? (a.querySelector("b, .word") ?? a).textContent, a.getAttribute("href")]));
  expect(links).toEqual([
    ["Portfolio", "/portfolio/"],
    ["See all services", "/services/"],
    ["Logo Design", "/logo-design/"],
    ["Brand Identity", "/services/brand-identity/"],
    ["Web Design", "/website-design/"],
    ["Illustration", "/illustration-design/"],
    ["Apparel & Merch", "/services/apparel-merchandise/"],
    ["Print Design", "/services/print-design/"],
    ["Packaging & Labels", "/services/packaging-labels/"],
    ["Game Art", "/services/game-artwork/"],
    ["About Brandon", "/studio/"],
    ["Contact", "/contact-us/"],
    ["Call", "tel:+16127417277"],
    ["Text", "sms:+16127417277"],
    ["Email", "mailto:westcose.co@gmail.com"],
    ["Capabilities", "/capabilities/"],
    ["Shop", "/shop/"],
    ["Websites", "https://westcoselabs.com"],
    ["Play the game", "https://world.westcose.com"],
  ]);
  await expect(nav(page).locator("[aria-current]")).toHaveCount(1);
  await expect(nav(page).getByRole("link", { name: "Contact" })).toHaveAttribute("aria-current", "page");
});

for (const [width, height] of [[390, 844], [390, 664], [320, 553], [430, 932], [768, 1024], [750, 342], [844, 390], [1024, 768]]) {
  test(`everything fits and can be tapped at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await visit(page, "/contact-us/");
    await open(page);
    await page.waitForTimeout(1500);
    const { scrolls, ...wrong } = await page.evaluate(() => {
      const root = document.querySelector(".wc-phone-menu")!, small = [], outside = [], covered = [], cramped = [];
      for (const a of root.querySelectorAll("a")) {
        const b = a.getBoundingClientRect(), name = a.textContent;
        if (b.width < 40 || b.height < 40) small.push(`${name} ${b.width}x${b.height}`);
        if (b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight) outside.push(name);
        const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        if (!a.contains(hit)) covered.push(name);
        if ([...a.querySelectorAll("*")].some((part) => part.getBoundingClientRect().right > b.right + 1)) cramped.push(name);
      }
      const pane = root.querySelector(".pane")!;
      return { small, outside, covered, cramped, scrolls: pane.scrollHeight - pane.clientHeight };
    });
    expect(wrong).toEqual({ small: [], outside: [], covered: [], cramped: [] });
    expect(scrolls).toBeLessThanOrEqual(1);
  });
}

test("a choice goes through the glass to its page, without the ink wipe", async ({ page }) => {
  await visit(page, "/contact-us/");
  await page.evaluate(() => {
    const wipe = document.querySelector<HTMLElement>(".wc-ink-wipe")!, seen = window as unknown as { wipes: number };
    seen.wipes = 0;
    new MutationObserver(() => { if (!wipe.hidden) seen.wipes++; }).observe(wipe, { attributes: true });
  });
  await open(page);
  await expect(screen(page)).toHaveClass(/drawn/);
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await nav(page).getByRole("link", { name: "Capabilities" }).tap();
  await expect(page).toHaveURL(/\/capabilities\/$/);
  await expectClosed(page);
  await expect(page.locator("h1")).toBeFocused();
  expect(await page.evaluate(() => (window as unknown as { wipes: number }).wipes)).toBe(0);
  // The button is a new one on the new page, and works.
  await open(page);
  await expect(nav(page).getByRole("link", { name: "Capabilities" })).toHaveAttribute("aria-current", "page");
  await toggle(page).tap();
  await expectClosed(page);
});

test("press the button, slide to a choice and let go", async ({ page }) => {
  await visit(page, "/contact-us/");
  const about = nav(page).getByRole("link", { name: "About Brandon" });
  await slide(page, await middle(toggle(page)), () => middle(about), 500);
  await expect(page).toHaveURL(/\/studio\/$/);
  await expectClosed(page);
});

test("sliding between choices lights each one, and letting go off them chooses nothing", async ({ page }) => {
  await visit(page, "/contact-us/");
  await open(page);
  await page.waitForTimeout(1500);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: { x: number; y: number }) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [at] : [] });
  const hot = nav(page).locator(".hot");
  await touch("touchStart", await middle(nav(page).getByRole("link", { name: "Logo Design" })));
  await expect(hot).toHaveAttribute("href", "/logo-design/");
  await touch("touchMove", await middle(nav(page).getByRole("link", { name: "Packaging" })));
  await expect(hot).toHaveAttribute("href", "/services/packaging-labels/");
  await touch("touchMove", { x: 195, y: 40 });
  await expect(hot).toHaveCount(0);
  await touch("touchEnd");
  await page.waitForTimeout(400);
  await expect(page).toHaveURL(/\/contact-us\/$/);
  await expect(toggle(page)).toHaveAccessibleName("Close menu");
});

test("a tap while the menu is still rising goes to what was under the finger", async ({ page }) => {
  await visit(page, "/contact-us/");
  await page.waitForTimeout(500);
  for (const shown of [0.4, 0.7, 0.95]) {
    await open(page, false);
    const seen = await page.evaluate(async (shown) => {
      const about = document.querySelector<HTMLElement>(".wc-phone-menu .about")!, card = about.parentElement!;
      while (Number(getComputedStyle(card).opacity) < shown) await new Promise(requestAnimationFrame);
      const box = about.getBoundingClientRect();
      const at = { clientX: box.x + 60, clientY: box.bottom - 6, pointerId: 7, pointerType: "touch", bubbles: true, isPrimary: true };
      about.dispatchEvent(new PointerEvent("pointerdown", at));
      return document.querySelector(".wc-phone-menu .hot")?.getAttribute("href");
    }, shown);
    expect(seen).toBe("/studio/");
    await page.keyboard.press("Escape");
    await expectClosed(page);
  }
});

test("Call and the outside sites open once, by a tap or a slide", async ({ page }) => {
  await page.route("https://world.westcose.com/**", (route) => route.fulfill({ contentType: "text/html", body: "<h1>The game</h1>" }));
  await visit(page, "/contact-us/");
  await open(page);
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const calls: string[] = ((window as unknown as { calls: string[] }).calls = []);
    // After every handler: a call goes through only if nothing prevented it. Then stop it here.
    addEventListener("click", (e) => {
      const link = (e.target as Element).closest("a");
      if (link?.protocol !== "tel:") return;
      if (!e.defaultPrevented) calls.push(link.href);
      e.preventDefault();
    });
  });
  const call = nav(page).getByRole("link", { name: "Call" }), calls = () => page.evaluate(() => (window as unknown as { calls: string[] }).calls);
  await call.tap();
  await page.waitForTimeout(500);
  expect(await calls()).toEqual(["tel:+16127417277"]);
  await expect(toggle(page)).toHaveAccessibleName("Close menu");
  await slide(page, await middle(nav(page).getByRole("link", { name: "Logo Design" })), () => middle(call));
  await page.waitForTimeout(500);
  expect(await calls()).toEqual(["tel:+16127417277", "tel:+16127417277"]);
  await nav(page).getByRole("link", { name: "Play the game" }).tap();
  await expect(page).toHaveURL("https://world.westcose.com/");
});

test("the page you are on, the bar's links, Escape and Back all close it", async ({ page }) => {
  await visit(page, "/studio/");
  await open(page);
  await nav(page).getByRole("link", { name: "About Brandon" }).tap();
  await expectClosed(page);
  await expect(page).toHaveURL(/\/studio\/$/);

  await open(page);
  await page.keyboard.press("Escape");
  await expectClosed(page);
  await expect(toggle(page)).toBeFocused();

  await open(page);
  await page.waitForTimeout(1500);
  await page.locator(".wc-site-header .brief").tap();
  await expect(page).toHaveURL(/\/start-a-project\/$/);
  await expectClosed(page);

  await open(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/studio\/$/);
  await expectClosed(page);
});

test("a keyboard walks from the button into the menu and follows a link", async ({ page }) => {
  await visit(page, "/contact-us/");
  await toggle(page).focus();
  await page.keyboard.press("Enter");
  await expect(toggle(page)).toHaveAccessibleName("Close menu");
  await page.keyboard.press("Tab");
  await expect(nav(page).getByRole("link", { name: "Portfolio" })).toBeFocused();
  await page.keyboard.press("Tab");
  const all = nav(page).getByRole("link", { name: "See all services" });
  await expect(all).toBeFocused();
  await expect(all).toHaveClass(/hot/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/services\/$/);
  await expectClosed(page);
  await expect(page.locator("h1").first()).toBeFocused();
});

for (const still of ["without WebGL", "with reduced motion"]) {
  test(`${still} it is the same menu, and goes to the same places`, async ({ page }) => {
    const webgl = still !== "without WebGL";
    if (webgl) await page.emulateMedia({ reducedMotion: "reduce" });
    else
      await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
          return /webgl/.test(type) ? null : (get as (...all: unknown[]) => unknown).call(this, type, ...rest);
        } as typeof get;
      });
    await visit(page, "/contact-us/", webgl);
    await open(page);
    await expect(screen(page)).toHaveClass(webgl ? /drawn/ : /plain/);
    await expect(nav(page).getByRole("link")).toHaveCount(19);
    await nav(page).getByRole("link", { name: "Print Design" }).tap();
    await expect(page).toHaveURL(/\/services\/print-design\/$/);
    await expectClosed(page);
  });
}

test("a phone too slow to draw it gets the still version instead of slow motion", async ({ page }) => {
  await page.addInitScript(() => {
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...all) {
      if ((this.canvas as HTMLCanvasElement).parentElement?.matches(".wc-phone-menu.open"))
        for (const until = performance.now() + 110; performance.now() < until; );
      return draw.apply(this, all);
    };
  });
  await visit(page, "/contact-us/");
  await page.waitForTimeout(500);
  await open(page, false);
  await expect(screen(page)).toHaveClass(/plain/, { timeout: 8000 });
  await expect(toggle(page)).toHaveAccessibleName("Close menu");
  await nav(page).getByRole("link", { name: "About Brandon" }).tap();
  await expect(page).toHaveURL(/\/studio\/$/);
  await expectClosed(page);
});

test("a tap before anything has loaded still opens it", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((done) => { release = done; });
  await page.route("**/experience/menu/map.png", async (route) => {
    await held;
    await route.continue();
  });
  await visit(page, "/contact-us/", false);
  await open(page, false);
  await expect(screen(page)).toHaveClass(/plain/);
  // The drawing takes over while the menu is open, without closing it.
  release();
  await expect(screen(page)).toHaveClass(/drawn/, { timeout: 15000 });
  await expect(toggle(page)).toHaveAccessibleName("Close menu");
  await toggle(page).tap();
  await expectClosed(page);
});
