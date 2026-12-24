import "server-only";
import { isGreenfieldStudy, spaceStudies, studyCard } from "./greenfield";
import preview from "@/content/portfolio-preview.json";
import galleryRelease from "@/recovery/gallery-release.json";
import curation from "@/content/portfolio-curation.json";
import inventory from "@/content/showcase-sources.json";
import manifest from "@/content/proof-media-manifest.json";
import { featuredBrands } from "@/lib/interior/audiences";
import { isExcludedProject } from "./curation";
import { projectSchema, type ContentProject, type ContentSection } from "./model";
import { flyerCollectionSlug, groupFlyerCards, pieceArtwork } from "./flyer-collections";

const media = new Map(manifest.map(item => [item.id, item]));
const sources = new Map(inventory.assets.map(item => [item.id, item]));
const proof = (id: string) => `/api/proof-media/${id}.webp`;
const covers: Record<string, { art: string; caption: string; audiences: string[]; background: string }> = preview.covers;
const flyers = new Set(preview.flyers.map(item => item.slug));
const recent = new Set(preview.imports.map(item => item.slug));
const studio = new Set(["westcose-world", ...preview.illustrations.map(item => item.slug)]);
const parents = new Map([...preview.pieces, ...preview.imports, ...preview.flyers].map(p => [p.slug, p.parent]));

type Chapter = { id: string; title: string; description?: string; art: string[] };
type Selection = {
  slug: string; client: string; title: string; role: string; summary: string;
  services: string[]; audiences: string[]; surface: string; chapters: Chapter[];
};

// Keep the original captions and credits for media already catalogued in a case study.
function existingArtwork(projects: ContentProject[]) {
  const index = new Map<string, ContentProject["hero"]>();
  for (const project of projects) {
    const items = [project.hero, ...project.gallery];
    for (const section of project.sections) {
      if (section.type === "gallery") items.push(...section.items.map(item => item.artwork));
      if ("artwork" in section) items.push(section.artwork);
    }
    for (const item of items) index.set(item.src, item);
  }
  return index;
}

// Only explicit review selections are resolved. Private paths never reach the browser.
function reviewProject(entry: Selection, existing: ReturnType<typeof existingArtwork>) {
  const { slug, title, role, summary, services, audiences, chapters, client, surface } = entry;
  function artwork(id: string) {
    const asset = media.get(id);
    const source = sources.get(id);
    const original = existing.get(proof(id));
    if (!asset || (!source && !original)) throw new Error("Missing portfolio artwork " + id);
    return {
      src: proof(id), smallSrc: proof(id + "-small"), fullSrc: proof(id + "-full"),
      width: asset.width, height: asset.height, alt: source?.alt || original?.alt || source?.concept,
      caption: source?.concept || original?.caption, provenance: asset.provenance,
      approval: "review", fit: "contain", inspectDetail: true,
    };
  }
  const hero = artwork(chapters[0].art[0]);
  const sections = chapters.flatMap(({ id, title, description, art }, index) => {
    const rest = index ? art : art.slice(1);
    if (!rest.length) return [];
    const items = rest.map(artwork).map(art => ({ title: art.caption, artwork: art }));
    return [{ id, title, description, type: "gallery", items }];
  });
  const industry = audiences.find(a => ["education", "corporate", "industrial-trade"].includes(a));
  return projectSchema.parse({
    type: "project", id: "project-" + slug, slug, title, client, role, summary, services, surface,
    audiences, industry: industry ?? "consumer-lifestyle", kind: "plate",
    deliverables: chapters.map(chapter => chapter.title), status: "In review",
    draft: true, publication: "review", seo: { noIndex: true },
    hero, openingDevice: "collection", opening: { eyebrow: role, title, intro: summary },
    sections, gallery: [], close: { title: "Start a project", service: services[0] },
  });
}

function selections(): Selection[] {
  return [
    ...preview.imports,
    ...preview.pieces.map(piece => ({
      ...piece, chapters: [{ id: piece.section ?? "final-artwork", title: piece.heading ?? piece.role, art: piece.art }],
    })),
    ...preview.illustrations.map(piece => {
      const apparel = piece.art.some(id => id.startsWith("westcose-summer-"));
      return {
        ...piece, client: "WestCose Designs", surface: "#000000", audiences: [],
        services: apparel ? ["illustration", "apparel-merchandise"] : ["illustration"],
        chapters: [{ id: "artwork", title: apparel ? "Apparel applications" : piece.role, art: piece.art }],
      };
    }),
    ...preview.flyers.map(({ slug, client, art }) => {
      const source = sources.get(art);
      const dyno = slug === "dyno-night-flyer";
      return {
        slug, client, title: source?.concept ?? "Salisbury Drive Estate Sale",
        summary: source?.alt ?? "A turquoise date block and large white lettering frame the property photograph.",
        role: "Flyer design", services: ["print-design"], audiences: ["corporate"], surface: "#202124",
        chapters: [{ id: "flyer", title: dyno ? "Alternate print treatment" : "Flyer design",
          art: dyno ? ["proformance-flyer", art] : [art] }],
      };
    }),
  ];
}

// The preview and the standalone routes must resolve the same project for each slug.
// The old illustration collection remains available to existing links and the print study.
export function previewProjects(projects: ContentProject[]) {
  const existing = existingArtwork(projects);
  const pieces = selections()
    .filter(p => !isExcludedProject(p.slug) && !isExcludedProject(parents.get(p.slug) ?? p.slug))
    .map(p => reviewProject(p, existing));
  const replaced = new Set(pieces.map(p => p.slug));
  const retained = projects.filter(p => !replaced.has(p.slug)).map(project => {
    const { slug } = project;
    const sections: ContentSection[] = project.sections.filter(s =>
      !(slug === "runnin-rowdy" && s.id === "illustrated-badges"));
    return { ...project, sections, audiences: covers[slug]?.audiences ?? project.audiences };
  });
  return [...pieces, ...retained];
}

// Alternate client, studio and print projects after the hand-picked opening sequence.
function directory(projects: ContentProject[], includeCollection: boolean) {
  const bySlug = new Map(projects.map(project => [project.slug, project]));
  const select = (slugs: string[]) => slugs.flatMap(slug => {
    const item = bySlug.get(slug);
    bySlug.delete(slug);
    return item ? [item] : [];
  });
  if (!includeCollection) bySlug.delete("westcose-illustration");
  const first = select(preview.featured);
  const last = select(curation.secondary);
  const clients: ContentProject[] = [], art: ContentProject[] = [], print: ContentProject[] = [];
  for (const project of bySlug.values()) {
    const group = studio.has(project.slug) ? art : flyers.has(project.slug) ? print : clients;
    group.push(project);
  }
  const ordered = [...first];
  while (clients.length || art.length || print.length) {
    for (const group of [clients, art, clients, print, art]) {
      const item = group.shift();
      if (item) ordered.push(item);
    }
  }
  return [...ordered, ...last];
}

type Spotlight = {
  slug: string; title: string; caption: string; client: string; src: string; alt: string;
  thumbnail: string; tone: string; application?: string; applicationAlt?: string;
};

export function portfolioData(projects: ContentProject[], localPreview: boolean, includeCollection = false) {
  const visible = localPreview ? directory(projects, includeCollection) : spaceStudies(projects);
  const cards = visible.map(project => {
    const { slug, title, client, role, hero, services, industry, audiences } = project;
    const cover = localPreview ? covers[slug] : undefined;
    return {
      slug, title, client, services, industry, audiences, parent: isGreenfieldStudy(slug) && slug !== "greenfield" ? "greenfield" : parents.get(slug),
      ...(isGreenfieldStudy(slug) && studyCard(project)),
      caption: cover?.caption ?? role, studio: studio.has(slug), flyer: flyers.has(slug),
      recent: localPreview && recent.has(slug),
      src: cover ? proof(media.has(cover.art + "-small") ? cover.art + "-small" : cover.art) : hero.smallSrc ?? hero.src,
      background: cover?.background ?? project.surface,
    };
  });
  const spotlights: Spotlight[] = localPreview
    ? preview.spotlights.flatMap(({ slug, application, ...item }) => {
      const project = visible.find(p => p.slug === slug);
      if (!project) return [];
      const { hero } = project;
      return [{ ...item, slug, src: hero.src, alt: hero.alt, thumbnail: hero.smallSrc ?? hero.src,
        application: proof(application), applicationAlt: sources.get(application)?.alt ?? sources.get(application)?.concept ?? "Dead Coast game menu" }];
    })
    : projects.filter(p => featuredBrands.some(slug => slug === p.slug) || p.kind === "feature")
      .slice(0, 6).map(p => ({ slug: p.slug, title: p.title, client: p.client, caption: p.role,
        src: p.hero.src, alt: p.hero.alt, thumbnail: p.hero.smallSrc ?? p.hero.src, tone: p.surface }));
  return { cards, spotlights };
}

export type PortfolioData = ReturnType<typeof portfolioData>;

export function previewGalleryProjects(projects: ContentProject[]) {
  const all = previewProjects(projects);
  const byClient = new Map<string, ContentProject[]>();
  for (const project of all.filter(p => flyers.has(p.slug))) {
    const list = byClient.get(project.client) ?? [];
    list.push(project);
    byClient.set(project.client, list);
  }
  for (const [client, works] of byClient) {
    const first = works[0];
    const slug = flyerCollectionSlug(client);
    const title = client + " Flyers";
    all.push(projectSchema.parse({
      ...first, id: "project-" + slug, slug, title,
      summary: works.map(p => p.title).join(" · "),
      opening: { ...first.opening, title },
      sections: works.map(p => ({
        id: p.slug, title: p.title, type: "gallery",
        items: pieceArtwork(p).map(artwork => ({ title: artwork.caption, artwork })),
      })),
    }));
  }
  return all;
}

export const hasPublishedViewerArtwork = false;
export function galleryData(projects: ContentProject[], preview: boolean) {
  if (!preview) return portfolioData(projects, false);
  const collections = new Set(projects.filter(p => flyers.has(p.slug)).map(p => flyerCollectionSlug(p.client)));
  const data = portfolioData(projects.filter(p => !collections.has(p.slug)), true);
  const cards = groupFlyerCards(data.cards);
  // Removing six clients changes the interleaving of art and flyers. Keep the previous
  // sequence for this revision, falling back to normal curation as the roster grows.
  const bySlug = new Map(cards.map(card => [card.slug, card]));
  const retained = galleryRelease.projects.flatMap(slug => bySlug.get(slug) ?? []);
  const added = cards.filter(card => isGreenfieldStudy(card.slug) && card.slug !== "greenfield");
  const order = retained.length + added.length === cards.length ? [...retained, ...added] : cards;
  return { ...data, cards: spaceStudies(order) };
}
