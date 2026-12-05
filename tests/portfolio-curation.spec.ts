import { test, expect } from "@playwright/test";
import { curateProjects } from "../lib/content/curation";
import { featuredBrands } from "../lib/interior/audiences";
import curation from "../content/portfolio-curation.json";
import original from "../content/editorial-fixtures.json";
import extra from "../content/phase5-projects.json";
import services from "../content/phase5-services.json";
import editorials from "../content/editorial-pages.json";

const projects = [...original.projects, ...extra];
test("client galleries display the selected Hillbilly Flannel and Nutra Zone artwork", async ({ page }) => {
  await page.goto("/portfolio/hillbilly-flannel/");
  const ideas = page.locator("#ideas img");
  await expect(ideas).toHaveCount(6);
  for (const [index, id] of ["01", "02", "03", "04", "05", "06"].entries())
    await expect(ideas.nth(index)).toHaveAttribute("src", new RegExp(`hillbilly-flannel-idea-${id}\\.webp$`));
  await expect(page.locator('#final-artwork img[src*="hat-pattern"]')).toHaveCount(1);
  await expect(page.locator("#final-artwork img")).toHaveCount(4);

  await page.goto("/portfolio/nutra-zone/");
  for (const [chapter, count] of [["final-designs", 15], ["tren-twins", 9], ["death-metal", 3]] as const) {
    await expect(page.locator(`#${chapter} img`)).toHaveCount(count);
  }
});

test("curation honors authorship exclusions, spotlight tiers and iCloud recency", () => {
  const result = curateProjects([
    ...projects,
    ...curation.excluded.map(slug => ({ slug })),
  ]);
  expect(result).toHaveLength(27);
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
  const ordered = curateProjects(projects);
  await expect(page.locator(".brand-directory .brand-card strong")).toHaveText(
    ordered.map((project) => project.title),
  );
  await expect(page.locator(".work-features .brand-card")).toHaveCount(featuredBrands.length);
  await page.getByLabel("Discipline").selectOption("illustration");
  await expect(page.locator(".brand-directory .brand-card strong")).toHaveText(
    ordered.filter(project => project.services.includes("illustration")).map(project => project.title),
  );
  for (const [slug, chapter, count] of [
    ["conspiracy-cards", "logo-concepts", 13],
    ["runnin-rowdy", "headwear", 8],
  ] as const) {
    await page.locator(`.brand-directory [data-brand="${slug}"]`).click();
    const viewer = page.getByRole("dialog");
    await expect(viewer.locator(`#${chapter} img`)).toHaveCount(count, { timeout: 20000 });
    await viewer.getByRole("button", { name: "Close", exact: true }).click();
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
