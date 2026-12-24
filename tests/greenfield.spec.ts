import { expect, test } from "@playwright/test";
import { projects } from "../content/editorial-fixtures.json";
import release from "../recovery/gallery-release.json";
import { formerSchools, greenfieldStudies, schoolCollection } from "../lib/content/greenfield";

const path = (slug: string) => "/portfolio/" + slug + "/";
const studies = greenfieldStudies.map(slug => projects.find(p => p.slug === slug)!);

test("Greenfield replaces only the six school cards and keeps existing bookmarks", async ({page, request}) => {
  await page.goto("/portfolio/");
  const cards = page.locator(".brand-card");
  await expect(cards).toHaveCount(101);
  const slugs = await cards.evaluateAll(nodes => nodes.map(n => n.dataset.brand!));
  expect(slugs.filter(s => !greenfieldStudies.includes(s))).toEqual(
    release.projects.filter(s => !formerSchools.has(s) && s !== "greenfield"),
  );
  const positions = greenfieldStudies.map(s => slugs.indexOf(s));
  expect(positions[0]).toBe(4);
  for (const [index, position] of positions.slice(1).entries()) {
    expect(Math.abs(position - slugs.length * (index + 1) / 4)).toBeLessThan(4);
  }
  expect(formerSchools.size).toBe(6);
  await page.evaluate(() => localStorage.setItem("westcose.savedProjects",
    JSON.stringify(["greenfield-granite", "greenfield-crescent", "mnt"])));
  await page.goto("/portfolio/?collection=saved");
  await expect(cards).toHaveCount(2);
  const schoolCard = page.locator('[data-brand="' + schoolCollection + '"]');
  await expect(schoolCard).toBeVisible();
  const save = page.locator(".pf-project").filter({has:schoolCard}).locator(".pf-save");
  await save.click();
  await expect(cards).toHaveCount(1);
  await expect(page.locator('[data-brand="mnt"]')).toBeVisible();
  await page.goto("/portfolio/?brand=greenfield-crescent");
  await expect(cards).toHaveCount(1);
  await expect(save).toHaveAttribute("aria-pressed","false");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed","true");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("westcose.savedProjects")!)))
    .toEqual(["mnt", schoolCollection]);
  await page.goto(path("greenfield") + "#identity-family");
  await expect(page.locator("#identity-family a").first()).toHaveAttribute("href", path(schoolCollection));
  await expect(page.locator("#district-signature")).toHaveCount(1);
  await page.goto(path(schoolCollection));
  await expect(page.locator("#identity-family .gf-art")).toHaveCount(11);
  for (const [slug, anchor] of formerSchools) {
    const response = await request.get(path(slug) + "?via=old", {maxRedirects:0});
    expect(response.status()).toBe(301);
    const location = new URL(response.headers().location, page.url());
    expect(location.pathname + location.search + location.hash).toBe(path(schoolCollection) + "?via=old#" + anchor);
    await expect(page.locator("#" + anchor + " .gf-art")).toHaveCount(1);
  }
  await page.goto("/start-a-project/?project=greenfield-crescent");
  await expect(page.locator(".sb-composer")).toContainText("Crescent");
});

for (const viewport of [{width:1360,height:850}, {width:390,height:844}]) {
  test("Greenfield pages and viewer share the complete artwork at " + viewport.width, async ({page}) => {
    test.setTimeout(120000);
    await page.setViewportSize(viewport);
    await page.emulateMedia({reducedMotion:"reduce"});
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    for (const study of studies) {
      await page.goto(path(study.slug));
      await expect(page.locator(".gf-study h1")).toHaveText(study.title);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(path(study.slug) + "$"));
      await expect(page.locator(".gf-related a")).toHaveCount(3);
      for (const slug of greenfieldStudies.filter(s => s !== study.slug))
        await expect(page.locator('.gf-related a[href="' + path(slug) + '"]')).toHaveCount(1);
      await page.locator(".gf-art img").evaluateAll(nodes => Promise.all(nodes.map(node => {
        const img = node as HTMLImageElement;
        img.loading = "eager";
        return img.decode();
      })));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      const titles = await page.locator(".gf-section h2").allTextContents();
      const files = await page.locator(".gf-section img").evaluateAll(nodes => nodes.map(n => n.getAttribute("src")));
      await page.goto("/portfolio/?brand=greenfield");
      await expect(page.locator(".brand-card")).toHaveCount(4);
      await page.locator('[data-brand="' + study.slug + '"]').click();
      const viewer = page.locator(".brand-viewer[open]");
      await expect(viewer.locator(".wc-chapter h3")).toHaveText(titles);
      await expect(viewer.locator(".wc-siblings a")).toHaveCount(3);
      for (const slug of greenfieldStudies.filter(s => s !== study.slug))
        await expect(viewer.locator('.wc-siblings a[href="' + path(slug) + '"]')).toHaveCount(1);
      const images = viewer.locator(".wc-chapter img");
      await expect(images).toHaveCount(files.length);
      // The viewer can replace a loaded thumbnail with its sharp version at any time.
      await expect.poll(() => images.evaluateAll(nodes => nodes.map(node => {
        const img = node as HTMLImageElement;
        return img.complete && img.naturalWidth > 0
          ? new URL(img.currentSrc).pathname.replace(/-small\.webp$/, ".webp") : null;
      })), {timeout:15000}).toEqual(files);
      if (viewport.width < 860) await page.keyboard.press("ArrowDown");
      await viewer.locator(".scroller").evaluate(el => el.scrollTo({top:el.clientHeight,behavior:"instant"}));
      const first = viewer.locator(".wc-chapter-grid button").first();
      await expect(first).toBeInViewport();
      await first.focus();
      await page.keyboard.press("Enter");
      await expect(viewer.locator(".zoom")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(viewer.locator(".zoom")).toBeHidden();
      await expect(first).toBeFocused();
      await viewer.locator(".bar .close").click();
      await expect(viewer).toHaveCount(0);
      await expect(page).toHaveURL(/portfolio\/\?brand=greenfield$/);
    }
    expect(errors).toEqual([]);
  });
}

test("Related work can leave a one-result search and return to it", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/portfolio/?q=McKee");
  await expect(page.locator(".brand-card")).toHaveCount(1);
  await page.locator('[data-brand="mckee-middle-school"]').click();
  const viewer = page.locator(".brand-viewer[open]");
  await viewer.locator(".scroller").evaluate(el => el.scrollTo({top:el.scrollHeight,behavior:"instant"}));
  await viewer.locator('.wc-siblings a[href="/portfolio/kendrick-elementary/"]').click();
  await expect(page).toHaveURL(/portfolio\/kendrick-elementary\/$/);
  await expect(viewer.locator('[data-chapter="finalists"]')).toHaveCount(1);
  await viewer.locator(".bar .close").click();
  await expect(page).toHaveURL(/portfolio\/\?q=McKee$/);
  await expect(page.locator(".brand-card")).toHaveCount(1);
});
