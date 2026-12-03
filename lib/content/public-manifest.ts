import { visibleContent, type ContentCollection } from "./model";
import { projectUrl, serviceRoutes } from "../interior/routes";
/** Shared public inventory for the later sitemap and capabilities PDF, without preview content. */
export function publicContentManifest(collection: ContentCollection) {
  const { projects, services } = visibleContent(collection, false);
  return [...projects, ...services]
    .filter((doc) => !doc.seo.noIndex)
    .map((doc) => ({
      type: doc.type,
      title: doc.title,
      description: doc.seo.description || doc.summary,
      path:
        doc.type === "project" ? projectUrl(doc.slug) : serviceRoutes[doc.slug],
      updatedAt: doc.updatedAt,
    }));
}
