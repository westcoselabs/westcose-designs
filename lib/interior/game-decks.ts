/** Archive order and in-game names used by Game Artwork and the Studio deck wall. */
export const gameDecks = [
  ["skateboard-collage", "Skateboard Collage", "Collage / Never Nothing", "WestCose"],
  ["seagull-mascot", "Seagull Mascot", "Mascot Classic", "Dead Coast"],
  ["keep-out", "Keep Out", "Keep Out", "Dead Coast"],
  ["never-nothing", "Never Nothing", "Seagull / Never Nothing", "Dead Coast"],
  ["wave-rider", "Wave Rider", "High Tide", "Dead Coast"],
  ["motel-sunset", "Motel Sunset", "Motel Sunset", "WestCose"],
  ["coastal-club", "Coastal Club", "Coastal Misfits", "WestCose"],
  ["fish-skeleton", "Fish Skeleton", "Fishbone", "WestCose"],
  ["skeleton-at-sea", "Skeleton at Sea", "Undertow", "Dead Coast"],
  ["coastal-crest", "Coastal Crest", "Red Sunset", "WestCose"],
  ["coastline-map", "Coastline Map", "Topographic Map", "Dead Coast"],
  ["world-in-red", "World in Red", "Lighthouse Wave", "WestCose"],
].map(([key, title, game, brand]) => ({
  key, title, game, brand,
  src: `/api/proof-media/service-game-decks-${key}.webp`,
  full: `/api/proof-media/dead-coast-boards-${key}-full.webp`,
}));
