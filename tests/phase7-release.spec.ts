import { test, expect } from "@playwright/test";
import { releaseApproved } from "../lib/release/approval";
import { interiorPublicEnabled } from "../lib/interior/release";
import approval from "../content/release-approval.json";
import migration from "../seo/migration-map.json";
import { migrationProblems, releaseProblems } from "../lib/release/readiness";
import { analyticsEvent, measuredPath } from "../lib/analytics/events";
import { canPublishDocument } from "../lib/content/publication";
import { publicRoutes } from "../lib/content/public-routes";
import { projectSchema, serviceSchema } from "../lib/content/model";
import original from "../content/editorial-fixtures.json";
import extraProjects from "../content/phase5-projects.json";
import extraServices from "../content/phase5-services.json";
import capabilities from "../content/capabilities.json";
import launchScope from "../content/launch-scope.json";
import legacyMedia from "../seo/legacy-media-manifest.json";
import { createHash } from "node:crypto";
import {
  contentStructuredData,
  serializeStructuredData,
} from "../lib/seo/structured-data";

test("release switches cannot substitute for approvals or missing evidence", () => {
  const review = structuredClone(approval);
  review.status = "pending";
  expect(releaseApproved(review)).toBe(false);
  expect(
    interiorPublicEnabled({
      NODE_ENV: "production",
      WESTCOSE_INTERIOR_PUBLIC: "1",
      SITE_INDEXABLE: "1",
      VERCEL_ENV: "preview",
    }),
  ).toBe(false);
  review.checks.inboxDelivery.status = "pending";
  review.status = "approved";
  review.approvedBy = "test reviewer";
  review.approvedAt = "2026-11-13";
  expect(releaseApproved(review)).toBe(false);
  for (const check of Object.values(review.checks)) {
    check.status = "passed";
    check.evidence = "Synthetic test evidence";
  }
  expect(releaseApproved(review)).toBe(true);
  review.checks.inboxDelivery.evidence = "";
  expect(releaseApproved(review)).toBe(false);
});
test("migration validation rejects pending decisions, loops, chains and unverified targets", () => {
  const entry = {
    old_url: "/old/",
    decision: "redirect",
    status: 301,
    destination: "/new/",
    evidence: "test",
    verified_at: "2026-11-13",
  };
  expect(migrationProblems([entry], new Set(["/new/"]))).toEqual([]);
  expect(
    migrationProblems(
      [{ ...entry, destination: "/old/" }],
      new Set(["/old/"]),
    ).join(),
  ).toContain("Self redirect");
  expect(
    migrationProblems(
      [entry, { ...entry, old_url: "/new/", destination: "/final/" }],
      new Set(["/new/", "/final/"]),
    ).join(),
  ).toContain("Redirect chain");
  expect(
    migrationProblems(
      [{ ...entry, decision: "pending", status: null }],
      new Set(),
    ).join(),
  ).toContain("Unresolved migration");
  expect(migrationProblems([entry], new Set()).join()).toContain(
    "Unverified redirect destination",
  );
  expect(new Set(migration.entries.map((row) => row.old_url)).size).toBe(
    migration.entries.length,
  );
});
test("the approved 27-project scope keeps deferred and excluded work outside the release", () => {
  const collection = {
    projects: [...original.projects, ...extraProjects].map((value) =>
      projectSchema.parse(value),
    ),
    services: [...original.services, ...extraServices].map((value) =>
      serviceSchema.parse(value),
    ),
  };
  expect(launchScope.projects).toEqual({ features: 7, plates: 20 });
  const problems = () =>
    releaseProblems(collection, [], capabilities, approval, migration.entries);
  expect(
    problems().filter((problem) =>
      /Launch scope|Deferred project/.test(problem),
    ),
  ).toEqual([]);
  // Keeping the same count must not silently substitute the held school project.
  const plate = collection.projects.find(
    (project) => project.kind === "plate",
  )!;
  plate.slug = "garces-high-school";
  expect(problems()).toContain(
    "Deferred project must remain outside this launch: garces-high-school",
  );
  for (const slug of launchScope.excludedProjects) {
    plate.slug = slug;
    expect(problems()).toContain(
      "Excluded project must not be attributed to WestCose: " + slug,
    );
  }
  expect(releaseApproved(approval)).toBe(true);
});
test("owner retirement resolves commerce while the original image URLs remain preserved", () => {
  const retired = migration.entries.filter((entry) =>
    entry.evidence.includes("commerce-retirement-2026-11-13.md"),
  );
  expect(retired).toHaveLength(87);
  expect(
    retired.every(
      (entry) =>
        entry.decision === "gone" &&
        entry.status === 410 &&
        entry.destination === null,
    ),
  ).toBe(true);
  const pending = migration.entries.filter(
    (entry) => entry.decision === "pending",
  );
  expect(pending).toHaveLength(0);
  for (const media of legacyMedia) {
    expect(
      migration.entries.find((entry) => entry.old_url === media.url)?.decision,
    ).toBe("preserve");
  }
});
test("public routes omit review content and nested private derivatives cannot publish", () => {
  const collection = {
    projects: original.projects.map((value) => projectSchema.parse(value)),
    services: original.services.map((value) => serviceSchema.parse(value)),
  };
  expect(publicRoutes(collection, [], false)).toEqual([
    "/",
    "/start-a-project/",
  ]);
  const document = {
    publication: "approved",
    draft: false,
    hero: {
      approval: "approved",
      src: "/public.webp",
      fullSrc: "/api/proof-media/private.webp",
      provenance: "Original",
    },
  };
  expect(canPublishDocument(document)).toBe(false);
  document.hero.fullSrc = "javascript:alert(1)";
  expect(canPublishDocument(document)).toBe(false);
  document.hero.fullSrc = "/large.webp";
  expect(canPublishDocument(document)).toBe(true);
});
test("measurement accepts only fixed events and service slugs", () => {
  expect(analyticsEvent("brief_start", "brand-identity")).toEqual({
    name: "brief_start",
    params: { service: "brand-identity" },
  });
  expect(analyticsEvent("inquiry_accepted", "someone@example.com")).toEqual({
    name: "inquiry_accepted",
    params: {},
  });
  expect(analyticsEvent("arbitrary-private-value" as never)).toBeNull();
  expect(
    measuredPath("/start-a-project/?email=private@example.com"),
  ).toBeNull();
});

test("structured data excludes review work and safely serializes script-like copy", () => {
  expect(
    contentStructuredData(projectSchema.parse(original.projects[0])),
  ).toBeUndefined();
  expect(
    serializeStructuredData({ name: "</script><script>alert(1)</script>" }),
  ).not.toContain("<");
});
test("private preview never loads analytics, exposes honest choices and keeps metadata", async ({
  page,
}) => {
  const vendors: string[] = [];
  page.on("request", (request) => {
    if (/google-analytics|googletagmanager|speed-insights/.test(request.url()))
      vendors.push(request.url());
  });
  await page.goto("/privacy-policy/");
  await expect(
    page.getByRole("button", { name: "Allow optional analytics" }),
  ).toBeDisabled();
  await expect(
    page.getByText("Optional analytics are currently off."),
  ).toBeVisible();
  expect(vendors).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/portfolio/westcose-world/");
  const image = page.getByRole("img", {
    name: /promotional artwork of the spherical WestCose World coast/,
  });
  await expect
    .poll(() => image.evaluate((node) => (node as HTMLImageElement).currentSrc))
    .toMatch(/\/coast-key-art-v3-small(?:-[a-f0-9]{16})?\.webp$/);
  await expect.poll(() =>
    image.evaluate((node) => (node as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
  await page.goto("/");
  await expect(page).toHaveTitle(
    "Graphic Design & Branding in Bakersfield, CA | WestCose Designs",
  );
  await expect(page.locator(".wc-site-footer__tagline").first()).toContainText(
    "Online graphic design studio serving Bakersfield, California",
  );
  await expect(
    page.locator('#scene-06 a[href="/shop/"]').first(),
  ).toHaveAttribute("href", "/shop/");
  expect(vendors).toEqual([]);
});
test("confirmed migration preserves queries and avoids slash redirect chains", async ({
  request,
}) => {
  for (const route of [
    "/work",
    "/work/",
    "/graphic-design-articles",
    "/product/website-design",
  ]) {
    const response = await request.get(`${route}?utm_source=release-check`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(301);
    expect(
      new URL(response.headers().location, "http://127.0.0.1:3011").search,
    ).toBe("?utm_source=release-check");
    expect(
      (
        await request.get(response.headers().location, { maxRedirects: 0 })
      ).status(),
    ).toBe(200);
  }
  for (const route of [
    "/cart",
    "/cart/",
    "/product/marlboro/",
    "/product/surf-n-turf?attribute_size=XXL",
    "/product/surf-n-turf/",
    "/product-category/t-shirts/2026-summer/",
    "/product-tag/pure-evil/",
    "/tees",
    "/hats/",
    "/product-category/in-stock/",
  ])
    expect((await request.get(route, { maxRedirects: 0 })).status()).toBe(410);
  expect((await request.get("/product/unknown-do-not-invent/")).status()).toBe(
    404,
  );
  expect((await request.get("/return-policy/")).status()).toBe(200);
  for (const media of legacyMedia) {
    const response = await request.get(media.url, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/webp");
    expect(
      createHash("sha256")
        .update(await response.body())
        .digest("hex"),
    ).toBe(media.sha256);
  }
});
