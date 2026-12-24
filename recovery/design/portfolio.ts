import "server-only";
import type { ContentProject } from "./model";
import type { PortfolioData } from "@/lib/interior/portfolio-types";
import data from "@/content/approved-directory.json";

export const hasPublishedViewerArtwork = true;

// The staged build and public build use the same reviewed directory.
export function previewProjects(projects: ContentProject[]) {
  return projects;
}
export function portfolioData(projects: ContentProject[], _preview: boolean) {
  // Keep the selector signature used by the application. This snapshot has no drafts.
  void _preview;
  const visible = new Set(projects.map((project) => project.slug));
  const directory = data as PortfolioData;
  return {
    reviewHref: directory.reviewHref,
    cards: directory.cards.filter((card) => visible.has(card.targetSlug ?? card.slug)),
    spotlights: directory.spotlights.filter((spot) => visible.has(spot.slug)),
  };
}

export { previewProjects as previewGalleryProjects, portfolioData as galleryData };
