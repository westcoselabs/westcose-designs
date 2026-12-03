import { test, expect } from "@playwright/test";
import { curateProjects } from "../lib/content/curation";
import curation from "../content/portfolio-curation.json";
import original from "../content/editorial-fixtures.json";
import extra from "../content/phase5-projects.json";
import services from "../content/phase5-services.json";
import editorials from "../content/editorial-pages.json";

const projects = [...original.projects, ...extra];
test("curation honors authorship exclusions, spotlight tiers and iCloud recency", () => {
  const result = curateProjects([
    ...projects,
    { slug: "kw-investigations" },
    { slug: "med-ed-angels" },
  ]);
  expect(result).toHaveLength(31);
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
    /med-ed-angels|kw-investigations|meded-|kw-mark|Med-Ed Angels|KW Investigations/,
  );
});

test("portfolio shows the curated collection and removed pages/media cannot be reached", async ({
  page,
  request,
}) => {
  await page.goto("/portfolio/");
  const ordered = curateProjects(projects);
  await expect(page.locator(".wi-project h2")).toHaveText(
    ordered.map((project) => project.title),
  );
  await expect(page.locator(".wi-project--feature")).toHaveCount(9);
  await page.getByRole("link", { name: "Index", exact: true }).click();
  await expect(page.locator(".wi-project h2")).toHaveText(
    ordered.map((project) => project.title),
  );
  for (const slug of curation.excluded)
    expect((await request.get(`/portfolio/${slug}/`)).status()).toBe(404);
  for (const file of ["meded-mark.webp", "meded-angel.webp", "kw-mark.webp"])
    expect((await request.get("/api/proof-media/" + file)).status()).toBe(404);
  for (const slug of [
    "hog",
    "lobos",
    "purple-riot",
    "hydrex-co",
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
