import type { ServiceSlug } from "./routes";
import { canPublishDocument } from "../content/publication";

export type Publication = "draft" | "review" | "approved";
export type Artwork = {
  src: string;
  fullSrc?: string;
  smallSrc?: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  inspectDetail?: boolean;
  fit?: "contain" | "cover";
  provenance: "Original" | "Generated" | "Adapted" | "Sourced" | "Unverified";
  approval: Publication;
};
export type Project = {
  slug: string;
  title: string;
  client: string;
  kind: "feature" | "plate";
  summary: string;
  role: string;
  deliverables: readonly string[];
  status: string;
  services: readonly ServiceSlug[];
  industry: string;
  audiences?: readonly string[];
  hero: Artwork;
  gallery: readonly Artwork[];
  publication: Publication;
  surface: string;
};

export function isPublishable(project: Project) {
  return canPublishDocument(project);
}

export function filterProjects(
  projects: readonly Project[],
  service = "",
  industry = "",
) {
  return projects.filter(
    (project) =>
      (!service || project.services.some((value) => value === service)) &&
      (!industry || project.industry === industry),
  );
}
