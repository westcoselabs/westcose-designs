import "server-only";
import type { ContentProject } from "../model";
import { galleryData, hasPublishedViewerArtwork } from "../portfolio";
import { briefUrl } from "@/lib/interior/routes";
import { isGreenfieldStudy } from "../greenfield";
import stories from "./stories.json";
import artwork from "./artwork.json";

type Room = string[];
type Piece = {
  id?: string;
  ids?: string[];
  title?: string;
  kind: string;
  room?: Room;
  items?: Piece[];
  back?: string;
  text?: string;
  at?: string;
  edge?: boolean;
};
type Story = {
  slug: string;
  title: string;
  client: string;
  role: string;
  summary: string;
  action: string;
  deliverables: string[];
  story: { title: string; text: string[] }[];
  lead: Piece & { id: string; room: Room };
  plates: Piece[];
  dive: (number | string)[][];
  related?: string[];
};
type Media = {
  w: number;
  h: number;
  src: string;
  small: string;
  full: string;
  box: number[];
  alt?: string;
};
type Asset = ContentProject["hero"];
export type ViewerCatalog = {
  projects: (Story & { href: string })[];
  media: Record<string, Media>;
  siblings?: ViewerCatalog["projects"];
};

const presets = new Map(
  (stories as Story[]).map((story) => [story.slug, story]),
);
const presetMedia = artwork as unknown as Record<
  string,
  [string, number, number, (number | string)?, (number | string)?, number[]?]
>;

function pieceIds(piece: Piece): string[] {
  return (
    piece.items?.flatMap(pieceIds) ?? piece.ids ?? (piece.id ? [piece.id] : [])
  );
}

// Read every artwork through the same visibility-filtered project used by its standalone route.
function projectArtwork(project: ContentProject) {
  const images = [project.hero, ...project.gallery];
  for (const section of project.sections) {
    if ("artwork" in section) images.push(section.artwork);
    if (section.type === "graphics") images.push(section.detail, section.wide);
    if (section.type === "gallery")
      images.push(...section.items.map((item) => item.artwork));
    if (section.type === "reel") images.push(section.poster);
    if (section.type === "steps") {
      images.push(...section.steps.map((step) => step.artwork));
      if (section.viewer) images.push(section.viewer.poster);
      if (section.comparison)
        images.push(
          section.comparison.first.artwork,
          section.comparison.second.artwork,
        );
    }
  }
  return [...new Map(images.map((image) => [image.src, image])).values()];
}

function assetMedia(asset: Asset): Media {
  return {
    w: asset.width,
    h: asset.height,
    src: asset.src,
    small: asset.smallSrc ?? asset.src,
    full: asset.fullSrc ?? asset.src,
    box: [0, 0, 1, 1],
    alt: asset.alt,
  };
}

function publishedStory(
  project: ContentProject,
  media: ViewerCatalog["media"],
): Story {
  const preset = presets.get(project.slug);
  const study = isGreenfieldStudy(project.slug);
  const room = study ? [project.surface, project.surface, "light"] : preset?.lead.room ?? ["#18191b", "#414349"];
  const images = projectArtwork(project);
  const pieces = images.map((asset, index) => {
    const id = project.slug + ":" + index;
    media[id] = assetMedia(asset);
    return { id, kind: "print", title: asset.caption, room };
  });
  // Keep the exact artwork groups, labels and order of the full case study.
  const bySource = new Map(images.map((image, index) => [image.src, pieces[index]]));
  const chapters = study && project.sections.flatMap(section =>
    section.type === "gallery" ? [{
      kind: "chapter", title: section.title, text: section.description, at: section.id,
      items: section.items.map(item => ({
        ...bySource.get(item.artwork.src)!, title: item.title, room: ["#ffffff", "#ffffff", "light"],
      })),
    }] : []
  );
  // Retain the art direction when the CMS supplies the corresponding published files.
  // Unknown or newly added artwork still gets a panel using its own caption and dimensions.
  const available = new Map(
    images.map((asset, index) => [
      asset.src.split(/[?#]/)[0].split("/").pop(),
      pieces[index],
    ]),
  );
  const matched = new Map<string, (typeof pieces)[number]>();
  for (const id of preset
    ? [preset.lead, ...preset.plates].flatMap(pieceIds)
    : []) {
    const [src, , , , , box] = presetMedia[id];
    const piece = available.get(src.split("/").pop());
    if (piece) {
      matched.set(id, piece);
      media[id] = { ...media[piece.id], box: box ?? [0, 0, 1, 1] };
    }
  }
  const heroMatches = preset && matched.get(preset.lead.id) === pieces[0];
  const curated =
    preset?.plates.filter((plate) =>
      pieceIds(plate).every((id) => matched.has(id)),
    ) ?? [];
  const shown = new Set(curated.flatMap(pieceIds).map((id) => matched.get(id)));
  const service = project.close.service;
  return {
    slug: project.slug,
    title: project.title,
    client: project.client,
    role: project.role,
    summary: project.summary,
    deliverables: project.deliverables,
    lead: heroMatches ? preset.lead : pieces[0],
    related: study ? project.relatedProjects : undefined,
    plates: chapters && chapters.length ? chapters : [
      ...curated,
      ...pieces.slice(1).filter((piece) => !shown.has(piece)),
    ],
    dive: heroMatches ? preset.dive : [],
    action:
      service === "illustration"
        ? "Start an illustration project"
        : service === "apparel-merchandise"
          ? "Start an apparel project"
          : service === "print-design"
            ? "Start a print project"
            : "Start a project",
    story: project.sections.flatMap((section) =>
      section.type === "story"
        ? [{ title: section.title, text: section.paragraphs }]
        : [],
    ),
  };
}

export function viewerCatalog(
  projects: ContentProject[],
  current: ContentProject,
  localPreview: boolean,
): ViewerCatalog {
  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  const slugs = new Set([
    ...galleryData(projects, localPreview).cards.map((card) => card.slug),
    current.slug,
  ]);
  const media: ViewerCatalog["media"] = {};
  const visible = Array.from(slugs, (slug) => {
    const project = bySlug.get(slug)!;
    const preset = (localPreview || hasPublishedViewerArtwork) && presets.get(slug);
    const story = preset || publishedStory(project, media);
    if (preset) {
      for (const id of [preset.lead, ...preset.plates].flatMap(pieceIds)) {
        const [src, w, h, small, full, box] = presetMedia[id];
        const variant = (size: string) =>
          src.replace(/\.webp$/, "-" + size + ".webp");
        media[id] = {
          src,
          w,
          h,
          small: typeof small === "string" ? small : small ? variant("small") : src,
          full: typeof full === "string" ? full : full ? variant("full") : src,
          box: box ?? [0, 0, 1, 1],
        };
      }
    }
    return { ...story, href: briefUrl(project.close.service, slug) };
  });
  return { projects: visible, media };
}
