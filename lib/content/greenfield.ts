import type { ContentProject } from "./model";
import migration from "@/seo/migration-map.json";

export const schoolCollection = "greenfield-school-identities";
export const greenfieldStudies = ["greenfield", schoolCollection, "mckee-middle-school", "kendrick-elementary"];
export const isGreenfieldStudy = (slug: string) => greenfieldStudies.includes(slug);

const destination = "/portfolio/" + schoolCollection + "/#";
export const formerSchools = new Map(migration.entries.flatMap(({old_url, destination: path}) =>
  path?.startsWith(destination) ? [[old_url.split("/")[2], path.slice(destination.length)] as const] : []
));

export function schoolArtwork(project: ContentProject) {
  const section = project.sections.find(s => s.id === "identity-family");
  return section?.type === "gallery" ? section.items : [];
}

export function studyCard(project: ContentProject) {
  if (project.slug === schoolCollection) return {
    memberSlugs: Array.from(formerSchools.keys()),
    keywords: schoolArtwork(project).map(s => s.title).join(" "),
  };
  return { keywords: "Greenfield Union School District" };
}

// Distribute the three new studies without changing the order of other cards.
export function spaceStudies<T extends {slug: string}>(items: T[]) {
  const additions = greenfieldStudies.slice(1);
  const others = items.filter(p => !additions.includes(p.slug));
  const insertions = additions.flatMap(slug => items.filter(p => p.slug === slug));
  insertions.forEach((p, index) => {
    others.splice(Math.round((index + 1) * items.length / (insertions.length + 1)), 0, p);
  });
  return others;
}
