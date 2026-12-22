import curation from "../../content/portfolio-curation.json";

export function isPortfolioSpotlight(slug: string) {
  return curation.spotlight.includes(slug);
}
export function isExcludedProject(slug: string) {
  const excluded: readonly string[] = curation.excluded;
  return excluded.includes(slug);
}
export function curateProjects<T extends { slug: string }>(
  projects: readonly T[],
): T[] {
  const dates = curation.modifiedAt as Record<string, string | null>;
  const tier = (slug: string) =>
    isPortfolioSpotlight(slug) ? 0 : curation.secondary.includes(slug) ? 2 : 1;
  return projects
    .filter((project) => !isExcludedProject(project.slug))
    .slice()
    .sort(
      (a, b) =>
        tier(a.slug) - tier(b.slug) ||
        (Date.parse(dates[b.slug] || "") || 0) -
          (Date.parse(dates[a.slug] || "") || 0) ||
        a.slug.localeCompare(b.slug),
    );
}
