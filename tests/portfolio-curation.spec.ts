import { test, expect } from "@playwright/test";
import { curateProjects } from "../lib/content/curation";
import preview from "../content/portfolio-preview.json";
import curation from "../content/portfolio-curation.json";
import original from "../content/editorial-fixtures.json";
import extra from "../content/phase5-projects.json";
import { flyerCollectionSlug } from "../lib/content/flyer-collections";
import services from "../content/phase5-services.json";
import editorials from "../content/editorial-pages.json";

const projects = [...original.projects, ...extra];
test("only visible stories can add a removable reference to the existing brief", async ({ page }) => {
  const attempts: { projectSummary: string; submissionId: string }[] = [];
  await page.route("**/api/contact**", route => {
    const payload = route.request().postDataJSON();
    attempts.push(payload);
    return route.fulfill({ json: attempts.length === 1
      ? { ok: false, message: "Try again." }
      : { ok: true, submissionId: payload.submissionId } });
  });
  await page.goto("/portfolio/?brand=mnt");
  await expect(page.locator(".brand-card")).toHaveCount(6);
  await page.locator('[data-brand="mnt"]').click();
  const viewer = page.getByRole("dialog", { name: "Golfing Bear showcase" });
  await viewer.getByRole("link", { name: "Start an illustration project" }).click();
  await expect(page).toHaveURL(/service=illustration&project=mnt/);
  await expect(page.locator("#project-brief-project-type")).toHaveValue("Illustration");
  await expect(page.locator(".wc-project-brief__reference")).toContainText("Golfing Bear");
  const description = "A new illustrated landscape for a golf shirt.";
  await page.locator("#project-brief-summary").fill(description);
  await page.locator("#project-brief-name").fill("Studio Review");
  await page.locator("#project-brief-email").fill("review@example.com");
  const send = page.getByRole("button", { name: "Send project brief" });
  await send.click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Try again.");
  expect(attempts[0].projectSummary).toContain("/portfolio/mnt/");
  await page.getByRole("button", {name:"Remove reference"}).click();
  await expect(page.locator("#project-brief-summary")).toHaveValue(description);
  await send.click();
  await expect(page.getByText("Brief received")).toBeVisible();
  expect(attempts[1].projectSummary).toBe(description);
  expect(attempts[1].submissionId).not.toBe(attempts[0].submissionId);
  await page.goto("/start-a-project/?project=nonexistent");
  await expect(page.locator(".wc-project-brief__reference")).toHaveCount(0);
  await page.goto("/portfolio/lafferty-daniels/");
  await expect(page.getByRole("link", { name: "Start an apparel project" })).toHaveAttribute(
    "href", "/start-a-project/?service=apparel-merchandise&project=lafferty-daniels",
  );
});

test("desktop library fits every filter without an inner scrollbar", async ({ page }) => {
  await page.goto("/portfolio/");
  const sidebar = page.locator("aside.pf-nav");
  await expect(sidebar.getByRole("button", { name: /Game Artwork/ })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[1440, 900], [1366, 768], [1280, 720], [1024, 620], [1280, 581]]) {
    await page.setViewportSize({ width, height });
    const fits = await sidebar.evaluate(el => {
      const bounds = el.getBoundingClientRect();
      return bounds.bottom <= innerHeight && el.scrollHeight <= el.clientHeight &&
        Array.from(el.querySelectorAll("button")).every(button =>
          button.getBoundingClientRect().bottom <= bounds.bottom &&
          button.scrollWidth <= button.clientWidth + 1);
    });
    expect(fits, `All filters fit at ${width} x ${height}`).toBe(true);
  }
  await page.setViewportSize({ width: 1280, height: 540 });
  await page.locator(".pf-open").click();
  await expect(page.locator("#pf-menu")).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator("#pf-menu")).toBeHidden();
  await expect(sidebar).toBeVisible();
});

test("mobile library searches new artwork and remembers bookmarks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/portfolio/");
  const open = page.locator(".pf-top").getByRole("button", { name: "Menu", exact: true });
  const menu = page.getByRole("dialog", { name: "Browse projects" });
  const search = page.getByRole("searchbox", { name: "Search projects" });
  const toolbarButton = await open.boundingBox();
  const searchField = await search.boundingBox();
  expect(toolbarButton!.x + toolbarButton!.width).toBeLessThan(searchField!.x);
  expect(Math.abs(toolbarButton!.y + toolbarButton!.height / 2 - searchField!.y - searchField!.height / 2)).toBeLessThan(2);
  await open.click();
  await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await page.getByRole("button", { name: /^New work/ }).click();
  await expect(page.locator(".brand-card")).toHaveCount(preview.imports.length);
  await expect(menu).toBeHidden();
  await search.fill("Burgersfield");
  await expect(page.locator(".brand-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Save Burgersfield" }).click();
  await page.goto("/portfolio/?collection=saved");
  await expect(page.locator(".brand-card strong")).toHaveText(["Burgersfield"]);
  await page.locator(".brand-card").click();
  const viewer = page.getByRole("dialog", { name: "Burgersfield showcase" });
  await expect(viewer.locator(".k-duo .pc img")).toHaveCount(2);
  await expect(viewer.getByRole("button", {name:"Next project",includeHidden:true}).first()).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/collection=saved/);
  await page.getByRole("button", { name: "Save Burgersfield" }).click();
  await expect(page.getByText("No saved projects yet.")).toBeVisible();
});

test("named projects open with the chosen marks and keep client engagements separate", async ({ page }) => {
  await page.goto("/portfolio/");
  const cards = page.locator(".brand-card");
  for (const [slug, id] of [["finish-fx", "finish-fx-snake-spray-gun"], ["hillbilly-flannel", "hillbilly-flannel-idea-04"]]) {
    const card = page.locator('[data-brand="' + slug + '"]');
    await expect(card.locator("img")).toHaveAttribute("src", "/api/proof-media/" + id + "-small.webp");
    await card.click();
    const viewer = page.locator(".brand-viewer");
    await expect(viewer.locator(".hero .art")).toHaveAttribute("data-artwork", "/api/proof-media/" + id + ".webp");
    await expect(viewer.locator(".hero canvas").first()).toBeVisible();
    await expect(viewer.locator('img[src*="last-night"]')).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(card).toBeFocused();
  }
  await page.getByLabel("Search projects").fill("NutraZone");
  await expect(cards).toHaveCount(3);
  for (const [slug, id, count] of [
    ["nutra-zone", "nutra-zone-blue-gray-square", 15],
    ["nutra-zone-tren-twins", "nutra-zone-tren-twins-poster", 9],
    ["nutra-zone-death-metal", "nutra-zone-death-metal-wordmark", 3],
  ] as const) {
    await page.locator('[data-brand="' + slug + '"]').click();
    const story = page.locator(".brand-viewer .story");
    await expect(story.locator(".sec")).toHaveCount(count);
    await expect(story.locator(".hero .art")).toHaveAttribute("data-artwork", "/api/proof-media/" + id + ".webp");
    await page.keyboard.press("Escape");
    await expect(page.locator(".brand-viewer")).toHaveCount(0);
    await expect(page.getByLabel("Search projects")).toHaveValue("NutraZone");
  }
});

test("Flyers groups twenty designs by company and preserves individual brief links", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/portfolio/");
  await page.locator(".pf-open").click();
  await page.getByRole("button", {name:/^Flyers/}).click();
  await expect(page).toHaveURL(/service=flyers/);
  await expect(page.locator(".pf-spot")).toHaveCount(0);
  await expect(page.locator(".brand-card")).toHaveCount(14);
  const targets = await page.locator(".brand-card").evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
  expect(new Set(targets).size).toBe(14);
  await page.locator('[data-brand="flyers-simply-decorated-by-riley"]').click();
  const viewer = page.locator(".brand-viewer");
  await expect(viewer.locator(".sec")).toHaveCount(3);
  await expect(viewer.locator(".hero .art")).toHaveAccessibleName("Tehachapi Estate Sale");
  await expect(viewer.locator(".k-print img")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await page.goto("/portfolio/?service=print-design");
  const print = await page.locator(".brand-card").evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
  expect(print).toEqual(expect.arrayContaining(targets));
  await page.goto("/portfolio/london-photo-flyer/");
  await expect(page.locator(".brand-story__hero img")).toHaveCSS("object-fit","contain");
  await expect(page.getByRole("link",{ name:"Start a print project" })).toHaveAttribute("href",
    "/start-a-project/?service=print-design&project=london-photo-flyer");
});

test("curation honors authorship exclusions, spotlight tiers and iCloud recency", () => {
  const result = curateProjects([
    ...projects,
    ...curation.excluded.map(slug => ({ slug })),
  ]);
  expect(result).toHaveLength(30);
  expect(new Set(result.slice(0, 9).map((p) => p.slug))).toEqual(
    new Set(curation.spotlight),
  );
  expect(new Set(result.slice(-3).map((p) => p.slug))).toEqual(
    new Set(curation.secondary),
  );
  for (const group of [
    result.slice(0, 9),
    result.slice(9, -3),
    result.slice(-3),
  ]) {
    const dates = curation.modifiedAt as Record<string, string>;
    for (let i = 1; i < group.length; i++)
      expect(Date.parse(dates[group[i - 1].slug])).toBeGreaterThanOrEqual(
        Date.parse(dates[group[i].slug]),
      );
  }
  expect(
    JSON.stringify([projects, original.services, services, editorials]),
  ).not.toMatch(
    /med-ed-angels|kw-investigations|meded-|kw-mark|Med-Ed Angels|KW Investigations|fur[ -]?fresh|hydrex|iron[ -]?squad|off[ -]?label/i,
  );
});

test("portfolio shows the curated collection and removed pages/media cannot be reached", async ({
  page,
  request,
}) => {
  await page.goto("/portfolio/");
  const slugs = await page.locator(".brand-card").evaluateAll(nodes => nodes.map(node => node.dataset.brand));
  expect(new Set(slugs).size).toBe(101);
  expect(slugs).toHaveLength(101);
  expect(slugs).not.toContain("westcose-illustration");
  const featured = [...new Set(preview.featured.map(slug => {
    const flyer = preview.flyers.find(entry => entry.slug === slug);
    return flyer ? flyerCollectionSlug(flyer.client) : slug;
  }))];
  expect(slugs.slice(0,featured.length)).toEqual(featured);
  expect(slugs.slice(-3)).toEqual(curation.secondary);
  await expect(page.locator(".pf-original img")).toHaveAttribute("src", /westcose-art-low-tide-high-risk\.webp/);
  await expect(page.locator(".pf-application img")).toHaveAttribute("src", /low-tide-high-risk-motel\.webp/);
  for (const slide of preview.spotlights) {
    await expect(page.locator(".pf-spot a")).toHaveAttribute("href", "/portfolio/" + slide.slug + "/");
    if (slide.slug === "finish-fx") await expect(page.locator(".pf-original img")).toHaveAttribute("src", /snake-spray-gun\.webp/);
    await page.getByRole("button", {name:"Next spotlight"}).click();
  }
  await page.getByRole("button", {name:/^Illustration/}).click();
  const illustrations = await page.locator(".brand-card").evaluateAll(nodes => nodes.map(node => node.dataset.brand));
  expect(illustrations).toEqual(expect.arrayContaining(preview.illustrations.map(project => project.slug)));
  expect(illustrations).toContain("mnt-headless-horseman");
  expect(illustrations).toContain("runnin-rowdy-dust-club");
  for (const [slug, count] of [
    ["conspiracy-cards", 15],
    ["runnin-rowdy", 9],
  ] as const) {
    await page.locator(`.brand-directory [data-brand="${slug}"]`).click();
    const viewer = page.getByRole("dialog");
    await expect(viewer.locator(".sec")).toHaveCount(count, { timeout: 20000 });
    await viewer.getByRole("button", { name: "Close project", exact: true }).click();
    await expect(page).toHaveURL(/\/portfolio\/\?service=illustration$/);
  }
  for (const file of ["conspiracy-cards-idea-13.webp", "runnin-rowdy-script-small.webp", "runnin-rowdy-dust-club-full.webp"]) {
    const response = await request.get("/api/proof-media/" + file);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/webp");
  }
  for (const slug of curation.excluded)
    expect((await request.get(`/portfolio/${slug}/`)).status()).toBe(404);
  for (const file of ["meded-mark.webp", "meded-angel.webp", "kw-mark.webp", "furfresh-mark.webp", "hydrex-co-selected-1.webp", "iron-mark.webp", "offlabel-hero.webp"])
    expect((await request.get("/api/proof-media/" + file)).status()).toBe(404);
  for (const slug of [
    "hog",
    "lobos",
    "purple-riot",
    "yorba",
    "runnin-rowdy",
    "conspiracy-cards",
    "lamberts-mobile-mechanic",
    "grape",
    "boss-plumbing",
  ])
    expect((await request.get(`/portfolio/${slug}/`)).status()).toBe(200);
  expect((await request.get("/industries/education/")).status()).toBe(200);
});
