import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import original from "../content/editorial-fixtures.json";
import extraProjects from "../content/phase5-projects.json";
import extraServices from "../content/phase5-services.json";
import editorialData from "../content/editorial-pages.json";
import pdfManifest from "../content/capabilities-pdf-manifest.json";
import {
  projectSchema,
  serviceSchema,
  canPublishDocument,
} from "../lib/content/model";
import { editorialSchema, editorialPath } from "../lib/content/editorial-model";
import { serviceRoutes, projectUrl } from "../lib/interior/routes";
const projects = [...original.projects, ...extraProjects].map((item) =>
  projectSchema.parse(item),
);
const services = [...original.services, ...extraServices].map((item) =>
  serviceSchema.parse(item),
);
const editorials = editorialData.map((item) => editorialSchema.parse(item));
const routes = [
  "/portfolio/",
  "/services/",
  "/industries/",
  "/insights/",
  "/capabilities/",
  "/start-a-project/",
  ...projects.map((item) => projectUrl(item.slug)),
  ...services.map((item) => serviceRoutes[item.slug]),
  ...editorials.map(editorialPath),
];

test("expanded content has complete relationships and cannot publish unresolved provenance", () => {
  expect(projects).toHaveLength(27);
  expect(projects.filter((item) => item.kind === "feature")).toHaveLength(7);
  expect(projects.some((item) => item.slug === "garces-high-school")).toBe(
    false,
  );
  expect(services).toHaveLength(8);
  expect(editorials.filter((item) => item.type === "industry")).toHaveLength(3);
  expect(editorials.filter((item) => item.type === "article")).toHaveLength(4);
  expect(new Set(routes).size).toBe(routes.length);
  const projectSlugs = new Set(projects.map((item) => item.slug));
  const serviceSlugs = new Set(services.map((item) => item.slug));
  for (const doc of [...projects, ...services, ...editorials]) {
    expect(canPublishDocument(doc)).toBe(false);
    for (const section of doc.sections)
      if (section.type === "relatedProject")
        expect(projectSlugs.has(section.project), section.project).toBe(true);
    if ("relatedProjects" in doc)
      for (const slug of doc.relatedProjects)
        expect(projectSlugs.has(slug), slug).toBe(true);
    if ("relatedServices" in doc)
      for (const slug of doc.relatedServices)
        expect(serviceSlugs.has(slug), slug).toBe(true);
  }
  for (const doc of editorials.filter((item) => item.type === "industry"))
    expect(doc.relatedProjects.length).toBeGreaterThanOrEqual(
      doc.proofProjectMinimum,
    );
  expect(
    canPublishDocument({
      publication: "approved",
      draft: false,
      hero: {
        src: "/approved.webp",
        approval: "approved",
        provenance: "Unverified",
      },
    }),
  ).toBe(false);
});

test("all review routes resolve with canonical metadata and no broken internal destinations", async ({
  request,
}) => {
  test.setTimeout(180000);
  const destinations = new Set<string>();
  for (let i = 0; i < routes.length; i += 4)
    await Promise.all(
      routes.slice(i, i + 4).map(async (path) => {
        const response = await request.get(path, { maxRedirects: 0 });
        expect(response.status(), path).toBe(200);
        const html = await response.text();
        expect(html, path).toContain(
          `rel="canonical" href="https://westcosedesigns.com${path}"`,
        );
        expect(html, path).toMatch(/name="robots" content="[^"]*noindex/);
        expect(html, path).not.toMatch(
          /iCloudDrive|sourceHash|C:\\\\Users|DESIGNS_ARCHIVE/,
        );
        for (const match of html.matchAll(/href="(\/[^"\\]*)"/g)) {
          const href = match[1].replaceAll("&amp;", "&");
          if (
            href.startsWith("/_next/") ||
            href.startsWith("/api/") ||
            href.startsWith("/experience/") ||
            href.startsWith("/#")
          )
            continue;
          const url = new URL(href, "https://westcosedesigns.com");
          if (url.pathname !== "/" && !url.pathname.includes("."))
            expect(url.pathname.endsWith("/"), href).toBe(true);
          destinations.add(url.pathname);
        }
      }),
    );
  for (const path of destinations)
    expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(
      200,
    );
  expect((await request.get("/industries/not-a-sector/")).status()).toBe(404);
  expect((await request.get("/insights/not-an-article/")).status()).toBe(404);
  expect((await request.get("/portfolio/garces-high-school/")).status()).toBe(
    404,
  );
});

test("new compositions stay readable on desktop and phone and pass automated main-content accessibility checks", async ({
  page,
}) => {
  test.setTimeout(180000);
  const samples = [
    "/portfolio/kern-energy/",
    "/portfolio/lafferty-daniels/",
    "/portfolio/conspiracy-cards/",
    "/portfolio/west-coast-construction/",
    "/services/game-artwork/",
    "/services/packaging-labels/",
    "/industries/education/",
    "/insights/building-a-school-identity-family/",
    "/studio/",
    "/process/",
    "/contact-us/",
    "/capabilities/",
  ];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of samples) {
      await page.goto(route);
      await expect(page.locator("main h1")).toHaveCount(1);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        route,
      ).toBe(true);
      const result = await new AxeBuilder({ page })
        .include("#main-content")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(result.violations, `${width} ${route}`).toEqual([]);
    }
  }
});

test("capabilities download is a real private PDF and matches the current source revision", async ({
  request,
}) => {
  for (const [file, hash] of Object.entries(pdfManifest.sourceHashes))
    expect(
      crypto
        .createHash("sha256")
        .update(await fs.readFile(file))
        .digest("hex"),
      `${file}: regenerate the capabilities PDF`,
    ).toBe(hash);
  const response = await request.get("/api/capabilities/");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/pdf");
  expect(response.headers()["cache-control"]).toContain("private");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  const pdf = await response.body();
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  expect(crypto.createHash("sha256").update(pdf).digest("hex")).toBe(
    pdfManifest.sha256,
  );
});
