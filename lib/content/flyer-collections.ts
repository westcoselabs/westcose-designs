import type { ContentProject } from "./model";
import type { PortfolioData } from "../interior/portfolio-types";

type Card = PortfolioData["cards"][number];

export function flyerCollectionSlug(client: string) {
  return "flyers-" + client.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function pieceArtwork(project: ContentProject) {
  const images = [project.hero, ...project.gallery, ...project.sections.flatMap(section =>
    section.type === "gallery" ? section.items.map(item => item.artwork) : [])];
  return [...new Map(images.map(image => [image.src, image])).values()];
}

// Keep separate engagements intact. Only records classified as flyers share a card.
export function groupFlyerCards(cards: Card[]) {
  const groups = new Map<string, Card[]>();
  for (const card of cards.filter(card => card.flyer)) {
    const group = groups.get(card.client) ?? [];
    group.push(card);
    groups.set(card.client, group);
  }
  return cards.flatMap(card => {
    if (!card.flyer) return [card];
    const group = groups.get(card.client)!;
    if (group[0] !== card) return [];
    return [{
      ...card, slug: flyerCollectionSlug(card.client), title: card.client + " Flyers",
      caption: group.length === 1 ? "1 flyer design" : group.length + " flyer designs",
      memberSlugs: group.map(item => item.slug),
      keywords: group.map(item => item.title).join(" "),
    }];
  });
}
