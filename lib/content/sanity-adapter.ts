import {
  contentDocumentSchema,
  type ContentCollection,
  type ContentDocument,
} from "./model";
import { reviewMedia } from "./media-registry";
import { serviceRoutes } from "../interior/routes";

type SanityConfig = { projectId: string; dataset: string };
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Expected a content object");
  return value as Record<string, unknown>;
}
function assetReference(image: unknown) {
  const asset = object(object(image).asset);
  return typeof asset._ref === "string" ? asset._ref : asset._id;
}
export function adaptArtwork(value: unknown, config: SanityConfig) {
  const data = object(value);
  let media;
  if (data.source === "review" && typeof data.reviewId === "string") {
    media = reviewMedia(data.reviewId);
    if (!media) throw new Error("Unknown review artwork");
  } else if (data.source === "sanity") {
    const reference = assetReference(data.image);
    const match =
      typeof reference === "string" &&
      /^image-([a-f0-9]+)-(\d+)x(\d+)-(jpg|jpeg|png|webp|avif)$/.exec(
        reference,
      );
    if (!match) throw new Error("Unsupported image asset");
    const [, hash, width, height, format] = match;
    const url = `https://cdn.sanity.io/images/${config.projectId}/${config.dataset}/${hash}-${width}x${height}.${format}`;
    media = {
      src: `${url}?w=1600&fit=max&auto=format`,
      fullSrc: `${url}?w=2400&fit=max&auto=format`,
      smallSrc: `${url}?w=800&fit=max&auto=format`,
      width: Number(width),
      height: Number(height),
    };
  } else throw new Error("Artwork has no supported source");
  return {
    ...media,
    alt: data.alt,
    caption: data.caption,
    provenance: data.provenance,
    approval: data.source === "review" ? "review" : data.approval,
    fit: data.fit,
    inspectDetail: data.inspectDetail,
  };
}
function normalize(value: unknown, config: SanityConfig): unknown {
  if (Array.isArray(value)) return value.map((item) => normalize(item, config));
  if (!value || typeof value !== "object") return value;
  const data = object(value);
  if (data._type === "artwork") return adaptArtwork(data, config);
  if (data._type === "reviewMotion") {
    const src =
      data.reviewId === "pier-sign"
        ? "/api/proof-motion/pier-sign.glb"
        : data.reviewId === "world-reel"
          ? "/api/proof-motion/world-reel.mp4"
          : undefined;
    if (!src) throw new Error("Unknown review motion asset");
    return { src, approval: "review", credit: data.credit };
  }
  return Object.fromEntries(
    Object.entries(data).map(([key, item]) => [key, normalize(item, config)]),
  );
}
function serviceSlug(value: unknown) {
  const entry = object(value);
  const slug =
    typeof entry.slug === "string"
      ? entry.slug
      : typeof entry.ref === "string"
        ? entry.ref.replace(/^service-/, "")
        : undefined;
  return slug && Object.hasOwn(serviceRoutes, slug) ? slug : undefined;
}
export function adaptSanityDocument(
  input: unknown,
  config: SanityConfig,
): ContentDocument {
  if (
    !/^[a-z0-9]+$/.test(config.projectId) ||
    !/^[a-z0-9_-]+$/.test(config.dataset)
  )
    throw new Error("Invalid Sanity configuration");
  const raw = object(input);
  const data = object(normalize(raw, config));
  const id = String(raw._originalId || raw._id || "");
  return contentDocumentSchema.parse({
    ...data,
    type: raw._type,
    id,
    draft: id.startsWith("drafts.") || id.startsWith("versions."),
    slug: object(raw.slug).current,
    updatedAt: raw._updatedAt,
    services: Array.isArray(raw.services) ? raw.services.map(serviceSlug).filter(Boolean) : [],
    relatedServices: Array.isArray(raw.relatedServices)
      ? raw.relatedServices.map(serviceSlug).filter(Boolean)
      : [],
    relatedProjects: Array.isArray(raw.relatedProjects)
      ? raw.relatedProjects.filter((item) => typeof item === "string")
      : [],
    sections: Array.isArray(data.sections)
      ? data.sections
          .filter((item) => {
            const section = object(item);
            return (
              section._type !== "relatedProject" ||
              typeof section.project === "string"
            );
          })
          .map((item) => {
            const section = object(item);
            return {
              ...section,
              type: section._type,
              project:
                typeof section.project === "string"
                  ? section.project
                  : undefined,
            };
          })
      : [],
  });
}

export function adaptSanityCollection(
  records: unknown[],
  config: SanityConfig,
): ContentCollection {
  const collection: ContentCollection = { projects: [], services: [] };
  const seen = new Set<string>();
  for (const record of records) {
    let doc: ContentDocument;
    try {
      doc = adaptSanityDocument(record, config);
    } catch {
      const id =
        record && typeof record === "object" && "_id" in record
          ? String(record._id)
          : "unknown";
      (collection.issues ||= []).push({
        id,
        message:
          "Incomplete or invalid content. Complete required fields and resolve media in Studio.",
      });
      continue;
    }
    const key = `${doc.type}:${doc.slug}`;
    if (seen.has(key))
      throw new Error(`Duplicate canonical content route: ${key}`);
    seen.add(key);
    if (doc.type === "project") collection.projects.push(doc);
    else collection.services.push(doc);
  }
  return collection;
}
