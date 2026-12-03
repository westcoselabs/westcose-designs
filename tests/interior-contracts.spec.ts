import { test, expect } from "@playwright/test";
import {
  interiorPreviewEnabled,
  isIndexableEnvironment,
} from "../lib/interior/release";
import {
  filterProjects,
  isPublishable,
  type Project,
} from "../lib/interior/types";
import { inquiryTypeForService } from "../lib/interior/inquiry";
import {
  PROJECT_TYPE_OPTIONS,
  projectInquirySchema,
} from "../lib/validation/project-inquiry";

const fixture: Project = {
  slug: "review",
  title: "Review",
  client: "Studio",
  kind: "plate",
  summary: "Test project",
  role: "Identity",
  deliverables: ["Mark"],
  status: "Complete",
  services: ["brand-identity"],
  industry: "education",
  surface: "#fff",
  publication: "approved",
  gallery: [],
  hero: {
    src: "/test.webp",
    width: 100,
    height: 100,
    alt: "Test artwork",
    caption: "Test artwork",
    provenance: "Original",
    approval: "approved",
  },
};

test("proof and indexing gates fail closed", () => {
  expect(interiorPreviewEnabled({ NODE_ENV: "production" })).toBe(false);
  expect(
    interiorPreviewEnabled({
      NODE_ENV: "production",
      WESTCOSE_INTERIOR_PREVIEW: "1",
    }),
  ).toBe(false);
  expect(
    interiorPreviewEnabled({
      NODE_ENV: "production",
      WESTCOSE_INTERIOR_PREVIEW: "1",
      WESTCOSE_PREVIEW_USER: "review",
      WESTCOSE_PREVIEW_PASSWORD: "test-only",
    }),
  ).toBe(true);
  expect(isIndexableEnvironment({ NODE_ENV: "production" })).toBe(false);
  expect(
    isIndexableEnvironment({
      NODE_ENV: "production",
      SITE_INDEXABLE: "1",
      VERCEL_ENV: "preview",
    }),
  ).toBe(false);
  expect(
    isIndexableEnvironment({ NODE_ENV: "production", SITE_INDEXABLE: "1" }),
  ).toBe(false);
});
test("asset approval cannot be bypassed by approving a project", () => {
  const project: Project = {
    ...fixture,
    gallery: [{ ...fixture.hero, approval: "review" }],
  };
  expect(isPublishable(project)).toBe(false);
  expect(isPublishable({ ...project, gallery: [] })).toBe(true);
  expect(isPublishable({ ...project, publication: "draft", gallery: [] })).toBe(
    false,
  );
});
test("both filter dimensions apply and unknown values do not broaden results", () => {
  const projects: Project[] = [
    { ...fixture, slug: "school" },
    {
      ...fixture,
      slug: "world",
      services: ["game-artwork"],
      industry: "consumer-lifestyle",
    },
  ];
  expect(
    filterProjects(projects, "brand-identity", "education").map((p) => p.slug),
  ).toEqual(["school"]);
  expect(filterProjects(projects, "game-artwork", "education")).toEqual([]);
  expect(filterProjects(projects, "unknown")).toEqual([]);
});
test("service preselection preserves API compatibility and rejects arbitrary keys", () => {
  expect(inquiryTypeForService("game-artwork")).toBe("Game Artwork & Assets");
  expect(inquiryTypeForService("campaign-design")).toBe("Corporate Collateral");
  expect(inquiryTypeForService("__proto__")).toBeUndefined();
  expect(inquiryTypeForService(["logo-design"])).toBeUndefined();
  for (const projectType of PROJECT_TYPE_OPTIONS)
    expect(
      projectInquirySchema.safeParse({
        submissionId: "f7b01691-e40d-48ab-b520-cf46b2ce7aa7",
        projectType,
        name: "Studio Review",
        email: "review@example.com",
        projectSummary: "A meaningful project brief for schema verification.",
      }).success,
    ).toBe(true);
});
