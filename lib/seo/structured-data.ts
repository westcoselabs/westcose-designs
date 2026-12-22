import type { ContentDocument } from "../content/model";
import type { EditorialDocument } from "../content/editorial-model";
import { editorialPath } from "../content/editorial-model";
import { canPublishDocument } from "../content/publication";
import { projectUrl, serviceRoutes } from "../interior/routes";
import { absoluteUrl, siteConfig } from "./site";
import { studioContact } from "../contact";
export const organizationData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": absoluteUrl("/#studio"),
  name: siteConfig.name,
  url: siteConfig.url,
  email: studioContact.email,
  telephone: studioContact.dial,
  description:
    "Independent online graphic design studio serving Bakersfield, California and clients across the United States.",
  areaServed: { "@type": "Country", name: "United States" },
};
export function contentStructuredData(doc: ContentDocument) {
  if (!canPublishDocument(doc) || doc.seo.noIndex) return undefined;
  const url = absoluteUrl(
    doc.type === "project" ? projectUrl(doc.slug) : serviceRoutes[doc.slug],
  );
  const image = doc.seo.image || doc.hero;
  return {
    "@context": "https://schema.org",
    "@type": doc.type === "project" ? "CreativeWork" : "Service",
    "@id": `${url}#work`,
    url,
    name: doc.title,
    description: doc.seo.description || doc.summary,
    image: absoluteUrl(image.src),
    ...(doc.type === "project"
      ? { creator: { "@id": organizationData["@id"] } }
      : {
          provider: { "@id": organizationData["@id"] },
          serviceType: doc.title,
        }),
  };
}
export function articleStructuredData(doc: EditorialDocument) {
  if (doc.type !== "article" || !canPublishDocument(doc) || doc.seo.noIndex)
    return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: doc.title,
    description: doc.seo.description || doc.summary,
    url: absoluteUrl(editorialPath(doc)),
    dateModified: doc.revision,
    author: { "@id": organizationData["@id"] },
    publisher: { "@id": organizationData["@id"] },
  };
}
export function serializeStructuredData(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
