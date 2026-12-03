import type { Metadata } from "next";
import { type EditorialDocument, editorialPath } from "./editorial-model";
import {
  interiorPublicEnabled,
  isIndexableEnvironment,
} from "../interior/release";
export function editorialMetadata(doc: EditorialDocument): Metadata {
  const title = doc.seo.title || doc.title,
    description = doc.seo.description || doc.summary,
    path = editorialPath(doc);
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: {
      index:
        !doc.seo.noIndex && interiorPublicEnabled() && isIndexableEnvironment(),
      follow: interiorPublicEnabled() && isIndexableEnvironment(),
    },
    openGraph: { title, description, url: path },
  };
}
