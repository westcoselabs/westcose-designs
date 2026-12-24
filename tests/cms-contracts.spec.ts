import { test, expect } from "@playwright/test";
import { encodeSignatureHeader } from "@sanity/webhook";
import { createSeedDocuments } from "../lib/content/seed";
import {
  adaptSanityCollection,
  adaptSanityDocument,
} from "../lib/content/sanity-adapter";
import {
  canPublishDocument,
  visibleContent,
  projectCard,
  type ContentProject,
} from "../lib/content/model";
import { publicContentManifest } from "../lib/content/public-manifest";
import {
  createPreviewToken,
  verifyPreviewToken,
} from "../lib/content/preview-token";
import { previewTarget } from "../lib/content/preview-target";
import { verifyWebhook } from "../lib/content/webhook";
import { limitedBody } from "../lib/content/http-body";

const config = { projectId: "testproject", dataset: "editorial" };
const secret = "local-test-secret-that-is-not-a-real-credential";
function projectedDocuments(): Record<string, unknown>[] {
  return createSeedDocuments().map((doc) => ({
    ...doc,
    relatedProjects: ((doc.relatedProjects || []) as { _ref: string }[]).map(
      item => item._ref.replace(/^project-/, ""),
    ),
    services: ((doc.services || []) as { _ref: string }[]).map((item) => ({
      ref: item._ref,
    })),
    sections: ((doc.sections || []) as Record<string, unknown>[]).map(
      (section) => ({
        ...section,
        ...(section._type === "relatedProject"
          ? {
              project: (section.project as { _ref: string })._ref.replace(
                /^project-/,
                "",
              ),
            }
          : {}),
      }),
    ),
  }));
}
function approveImages(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(approveImages);
  if (!value || typeof value !== "object") return value;
  const data = value as Record<string, unknown>;
  if ("width" in data && "src" in data)
    return {
      ...data,
      src: "https://cdn.sanity.io/images/testproject/editorial/abc-100x100.png",
      fullSrc: undefined,
      smallSrc: undefined,
      approval: "approved",
    };
  return Object.fromEntries(
    Object.entries(data).map(([key, item]) => [key, approveImages(item)]),
  );
}

test("draft seed round-trips a feature, visual project and service without uploading assets", () => {
  const seed = createSeedDocuments();
  expect(seed).toHaveLength(18);
  expect(seed.every((doc) => String(doc._id).startsWith("drafts."))).toBe(true);
  expect(JSON.stringify(seed)).not.toMatch(/iCloudDrive|sourceHash|sourcePath/);
  const collection = adaptSanityCollection(projectedDocuments(), config);
  expect(collection.projects).toHaveLength(10);
  expect(collection.services).toHaveLength(1);
  expect(collection.issues).toHaveLength(7); // Incomplete future services are not routes.
  expect(
    collection.projects
      .find((p) => p.slug === "greenfield")
      ?.sections.some((s) => s.type === "gallery"),
  ).toBe(true);
  expect(collection.projects.find((p) => p.slug === "vested")?.kind).toBe(
    "plate",
  );
  expect(collection.services[0].sections.map(s => s.type)).toEqual(
    expect.arrayContaining(["process", "gallery", "relatedProject", "deliverables"]),
  );
  const schools = collection.projects.find(p => p.slug === "greenfield-school-identities")!;
  expect(schools.relatedProjects).toEqual(["greenfield", "mckee-middle-school", "kendrick-elementary"]);
  const family = schools.sections.find(s => s.type === "gallery");
  expect(family?.items.map(i => i.anchor)).toContain("granite-pointe");
  expect(visibleContent(collection, false).projects).toHaveLength(0);
  expect(visibleContent(collection, false).services).toHaveLength(0);
});

test("CMS edits reach the render contract and private notes do not", () => {
  const records = projectedDocuments();
  const raw = records.find(
    (doc) =>
      doc.slug && (doc.slug as { current: string }).current === "greenfield",
  )!;
  const edited = adaptSanityDocument(
    {
      ...raw,
      title: "Edited district title",
      internalNotes: "PRIVATE_REVIEW_MARKER",
      opening: { ...(raw.opening as object), intro: "An edited introduction." },
    },
    config,
  );
  expect(edited.title).toBe("Edited district title");
  expect(edited.opening.intro).toBe("An edited introduction.");
  expect(JSON.stringify(edited)).not.toContain("PRIVATE_REVIEW_MARKER");
  expect(edited.draft).toBe(true);
});

test("nested artwork, SEO imagery and private media cannot bypass publication approval", () => {
  const { projects } = adaptSanityCollection(projectedDocuments(), config);
  const greenfield = projects[0];
  const approved = {
    ...(approveImages(greenfield) as ContentProject),
    publication: "approved" as const,
    draft: false,
  };
  expect(canPublishDocument(approved)).toBe(true);
  expect(canPublishDocument({ ...approved, draft: true })).toBe(false);
  expect(
    canPublishDocument({
      ...approved,
      seo: { noIndex: false, image: greenfield.hero },
    }),
  ).toBe(false);
  expect(
    canPublishDocument({ ...approved, sections: greenfield.sections }),
  ).toBe(false);
  const world = projects.find((p) => p.slug === "westcose-world")!;
  expect(
    canPublishDocument({
      ...(approveImages(world) as ContentProject),
      publication: "approved",
      draft: false,
    }),
  ).toBe(false);
  expect(
    publicContentManifest({
      projects: [greenfield, approved],
      services: [],
    }).map((item) => item.path),
  ).toEqual(["/portfolio/greenfield/"]);
  expect(projectCard(approved)).not.toHaveProperty("sections");
});

test("malformed media and incomplete documents cannot broaden public content", () => {
  const raw = projectedDocuments()[0];
  const invalid = {
    ...raw,
    hero: { _type: "artwork", source: "review", reviewId: "../../secret" },
  };
  const result = adaptSanityCollection([invalid], config);
  expect(result.projects).toEqual([]);
  expect(result.issues).toHaveLength(1);
  expect(visibleContent(result, false)).not.toHaveProperty("issues");
  expect(() => adaptSanityCollection([raw, raw], config)).toThrow(
    "Duplicate canonical",
  );
});

test("preview sessions expire, reject tampering and only target known route families", () => {
  const now = Date.now();
  const token = createPreviewToken(secret, now);
  expect(verifyPreviewToken(token, secret, now)).toBe(true);
  expect(verifyPreviewToken(`${token}x`, secret, now)).toBe(false);
  expect(verifyPreviewToken(token, secret, now + 3600000)).toBe(false);
  expect(verifyPreviewToken(token, "", now)).toBe(false);
  expect(previewTarget("project", "greenfield")).toBe("/portfolio/greenfield/");
  expect(previewTarget("service", "logo-design")).toBe("/logo-design/");
  expect(previewTarget("project", "//evil.example")).toBeNull();
  expect(previewTarget("service", "__proto__")).toBeNull();
});

test("signed webhooks validate freshness and dataset and invalidate old and new slugs", async () => {
  const now = Date.now();
  const payload = {
    ...config,
    id: "project-greenfield",
    type: "project",
    beforeSlug: "old-name",
    afterSlug: "greenfield",
  };
  const body = JSON.stringify(payload);
  const signature = await encodeSignatureHeader(body, now, secret);
  const result = await verifyWebhook(
    body,
    signature,
    { ...config, secret },
    now,
  );
  expect(result?.paths).toEqual(
    expect.arrayContaining([
      "/portfolio/old-name/",
      "/portfolio/greenfield/",
      "/sitemap.xml",
    ]),
  );
  expect(
    await verifyWebhook(body + " ", signature, { ...config, secret }, now),
  ).toBeNull();
  expect(
    await verifyWebhook(
      body,
      signature,
      { ...config, dataset: "other", secret },
      now,
    ),
  ).toBeNull();
  expect(
    await verifyWebhook(body, signature, { ...config, secret }, now + 360000),
  ).toBeNull();
  const draft = JSON.stringify({ ...payload, id: "drafts.project-greenfield" });
  expect(
    (
      await verifyWebhook(
        draft,
        await encodeSignatureHeader(draft, now, secret),
        { ...config, secret },
        now,
      )
    )?.ignored,
  ).toBe(true);
});

test("streamed webhook bodies are bounded without relying on content-length", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    body: "x".repeat(65),
  });
  expect(await limitedBody(request, 64)).toBeNull();
  expect(
    await limitedBody(
      new Request("https://example.test", { method: "POST", body: "ok" }),
      64,
    ),
  ).toBe("ok");
});
