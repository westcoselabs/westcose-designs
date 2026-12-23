import "server-only";
import { cache } from "react";
import { createClient } from "@sanity/client";
import { draftMode } from "next/headers";
import { unstable_cache } from "next/cache";
import { fixtureContent } from "./fixtures";
import { previewGalleryProjects } from "./portfolio";
import { adaptSanityCollection } from "./sanity-adapter";
import { visibleContent } from "./model";
import { contentQuery, CONTENT_TAG } from "./queries";
import { interiorPreviewEnabled } from "../interior/release";
import { validPreviewSession } from "./preview-session";

export function sanityConfiguration() {
  const projectId = process.env.SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET;
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!projectId || !dataset || !token)
    throw new Error(
      "Sanity requires project ID, dataset and a server-only read token. See docs/14-westcose-designs-cms.md.",
    );
  return { projectId, dataset, token };
}
export async function fetchSanityContent(preview: boolean) {
  const config = sanityConfiguration();
  const client = createClient({
    ...config,
    apiVersion: "2026-11-01",
    useCdn: false,
    perspective: preview ? "drafts" : "published",
  });
  const records = await client.fetch<unknown[]>(
    contentQuery,
    {},
    { cache: "no-store" },
  );
  return adaptSanityCollection(records, config);
}
const publishedSanityContent = unstable_cache(
  () => fetchSanityContent(false),
  ["westcose-published-content-v1"],
  { revalidate: 300, tags: [CONTENT_TAG] },
);

export const contentIsPreview = cache(async () => {
  if (!interiorPreviewEnabled()) return false;
  if (
    ["local", "fixtures"].includes(
      process.env.WESTCOSE_CONTENT_SOURCE || "local",
    )
  )
    return true;
  return (await draftMode()).isEnabled && (await validPreviewSession());
});

/** No fallback to fixtures after a CMS failure; a broken connection must be visible. */
export const getContent = cache(async () => {
  const preview = await contentIsPreview();
  const source = process.env.WESTCOSE_CONTENT_SOURCE || "local";
  if (["local", "fixtures"].includes(source)) {
    const content = visibleContent(fixtureContent(), preview);
    if (preview) content.projects = previewGalleryProjects(content.projects);
    return content;
  }
  if (source !== "sanity") throw new Error("Unknown WESTCOSE_CONTENT_SOURCE");
  return visibleContent(
    preview ? await fetchSanityContent(true) : await publishedSanityContent(),
    preview,
  );
});
export async function getContentProject(slug: string) {
  return (await getContent()).projects.find((project) => project.slug === slug);
}
export async function getContentService(slug: string) {
  return (await getContent()).services.find((service) => service.slug === slug);
}
export async function getPublicContent() {
  const source = process.env.WESTCOSE_CONTENT_SOURCE || "local";
  if (["local", "fixtures"].includes(source))
    return visibleContent(fixtureContent(), false);
  if (source !== "sanity") throw new Error("Unknown WESTCOSE_CONTENT_SOURCE");
  return visibleContent(await publishedSanityContent(), false);
}
