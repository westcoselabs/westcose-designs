import { canPublishDocument } from "./publication";
import { publicContentManifest } from "./public-manifest";
import type { ContentCollection } from "./model";
import { editorialPath, type EditorialDocument } from "./editorial-model";

export function publicRoutes(
  collection: ContentCollection,
  editorials: EditorialDocument[],
  capabilitiesApproved: boolean,
) {
  const documents = publicContentManifest(collection);
  const projects = collection.projects.filter(canPublishDocument);
  const services = collection.services.filter(canPublishDocument);
  const publishedEditorials = editorials.filter(
    (doc) =>
      canPublishDocument(doc) &&
      !doc.seo.noIndex &&
      (!doc.heroProject ||
        projects.some((project) => project.slug === doc.heroProject)) &&
      (doc.type !== "industry" ||
        doc.relatedProjects.filter((slug) =>
          projects.some((project) => project.slug === slug),
        ).length >= doc.proofProjectMinimum),
  );
  const indexes = ["/", "/start-a-project/"];
  if (projects.length) indexes.push("/portfolio/");
  if (services.length) indexes.push("/services/");
  if (publishedEditorials.some((doc) => doc.type === "industry"))
    indexes.push("/industries/");
  if (publishedEditorials.some((doc) => doc.type === "article"))
    indexes.push("/insights/");
  if (capabilitiesApproved) indexes.push("/capabilities/");
  return [
    ...new Set([
      ...indexes,
      ...documents.map((doc) => doc.path),
      ...publishedEditorials.map(editorialPath),
    ]),
  ];
}
