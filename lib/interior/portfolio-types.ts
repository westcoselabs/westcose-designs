import type { ServiceSlug } from "./routes";

/** The public directory never needs the original design files or review records. */
export type PortfolioData = {
  reviewHref?: string;
  cards: {
    slug: string; title: string; client: string; services: ServiceSlug[];
    industry: string; audiences: string[]; parent?: string | null; caption: string;
    studio: boolean; flyer: boolean; recent: boolean; src: string; background: string;
    targetSlug?: string; chapter?: string; memberSlugs?: string[]; keywords?: string;
  }[];
  spotlights: {
    slug: string; title: string; caption: string; client: string; src: string; alt: string;
    thumbnail: string; tone: string; application?: string; applicationAlt?: string;
  }[];
};
