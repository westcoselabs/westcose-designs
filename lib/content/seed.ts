import { createHash } from "node:crypto";
import fixtures from "../../content/editorial-fixtures.json";
import { projectSchema, serviceSchema } from "./model";
import { reviewIdForSource } from "./media-registry";
import { serviceRoutes } from "../interior/routes";

type RecordValue = Record<string, unknown>;
const keyFor = (path: string) =>
  createHash("sha256").update(path).digest("hex").slice(0, 12);
const reference = (type: string, slug: string) => ({
  _type: "reference",
  _ref: `${type}-${slug}`,
  _weak: true,
});
function convert(value: unknown, path: string, arrayType?: string): unknown {
  if (Array.isArray(value))
    return value.map((item, index) => {
      const converted = convert(item, `${path}.${index}`);
      return converted && typeof converted === "object"
        ? {
            _type: arrayType || "object",
            ...(converted as RecordValue),
            _key: keyFor(`${path}.${index}`),
          }
        : converted;
    });
  if (!value || typeof value !== "object") return value;
  const item = value as RecordValue;
  if (typeof item.src === "string") {
    if ("width" in item) {
      const reviewId = reviewIdForSource(item.src);
      if (!reviewId) throw new Error("Seed contains an unregistered image");
      return {
        _type: "artwork",
        source: "review",
        reviewId,
        approval: "review",
        provenance: item.provenance,
        alt: item.alt,
        caption: item.caption,
        ...(item.fit ? { fit: item.fit } : {}),
      };
    }
    const reviewId =
      item.src === "/api/proof-motion/pier-sign.glb"
        ? "pier-sign"
        : item.src === "/api/proof-motion/world-reel.mp4"
          ? "world-reel"
          : undefined;
    if (!reviewId)
      throw new Error("Seed contains an unregistered motion asset");
    return { _type: "reviewMotion", reviewId, credit: item.credit };
  }
  const output: RecordValue = {};
  for (const [key, val] of Object.entries(item)) {
    if (key === "draft" || key === "updatedAt") continue;
    if (key === "type") {
      output._type = val;
      continue;
    }
    if (key === "services" || key === "relatedServices") {
      output[key] = (val as string[]).map((slug, index) => ({
        ...reference("service", slug),
        _key: keyFor(`${path}.${key}.${index}`),
      }));
      continue;
    }
    if (key === "relatedProjects") {
      output[key] = (val as string[]).map((slug, index) => ({
        ...reference("project", slug),
        _key: keyFor(`${path}.${key}.${index}`),
      }));
      continue;
    }
    if (item.type === "relatedProject" && key === "project") {
      output.project = reference("project", String(val));
      continue;
    }
    const type =
      key === "steps"
        ? "artworkStep"
        : key === "notes"
          ? "annotation"
          : key === "chapters"
            ? "reelChapter"
            : key === "links"
              ? "editorialLink"
              : key === "items"
                ? {
                    gallery: "galleryItem",
                    faq: "questionAnswer",
                    credits: "credit",
                  }[String(item.type)] || "editorialPair"
                : undefined;
    output[key] = convert(val, `${path}.${key}`, type);
  }
  return output;
}
export function createSeedDocuments() {
  const documents: RecordValue[] = [
    ...fixtures.projects.map((p) => projectSchema.parse(p)),
    ...fixtures.services.map((s) => serviceSchema.parse(s)),
  ].map((doc, index) => ({
    ...(convert(doc, doc.id) as RecordValue),
    _id: `drafts.${doc.id}`,
    _type: doc.type,
    slug: { _type: "slug", current: doc.slug },
    publication: "review",
    orderRank: index,
  }));
  for (const slug of Object.keys(serviceRoutes)) {
    if (documents.some((doc) => doc._id === `drafts.service-${slug}`)) continue;
    documents.push({
      _id: `drafts.service-${slug}`,
      _type: "service",
      title: slug.replaceAll("-", " "),
      slug: { _type: "slug", current: slug },
      publication: "draft",
      orderRank: 100,
      seo: { noIndex: false },
    });
  }
  // Source paths, tokens and any original client files are deliberately absent.
  return documents.map((doc) =>
    Object.fromEntries(Object.entries(doc).filter(([key]) => key !== "id")),
  );
}
