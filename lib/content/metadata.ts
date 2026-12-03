import type { Metadata } from "next";
import type { ContentDocument } from "./model";
import { projectUrl, serviceRoutes } from "../interior/routes";
export function contentMetadata(doc: ContentDocument): Metadata {
  const path =
    doc.type === "project" ? projectUrl(doc.slug) : serviceRoutes[doc.slug];
  const title = doc.seo.title || doc.title;
  const description = doc.seo.description || doc.summary;
  const image = doc.seo.image || doc.hero;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(doc.seo.noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title,
      description,
      url: path,
      ...(image.approval === "approved" && !image.src.startsWith("/api/")
        ? { images: [{ url: image.src, alt: image.alt }] }
        : {}),
    },
  };
}
