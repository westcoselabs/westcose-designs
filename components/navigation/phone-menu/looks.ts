/** What the two lenses reflect for each choice: left, right. The names are the lens-*.webp pictures. */
export const looks = {
  portfolio: ["bigwave", "crows"],
  services: ["sign", "letters"],
  logo: ["patch", "bee"],
  identity: ["secret", "lowriders"],
  web: ["barber", "estate"],
  illustration: ["golf", "praying"],
  apparel: ["walk", "sunshine"],
  print: ["waves", "london"],
  packaging: ["carton", "gull"],
  game: ["island", "diver"],
  about: ["brandon", "tag"],
  contact: ["postcard", "motel"],
  capabilities: ["seven", "neon"],
  shop: ["shop", "liquor"],
  websites: ["labs", "estate"],
  play: ["world", "island"],
} as const satisfies Record<string, readonly [string, string]>;

export type Look = keyof typeof looks;

/** With nothing under your thumb: the drawing as it is on the homepage, then the work, pair after pair. */
export const idleLooks = [
  ["seaside", "bones"],
  ["kraken", "motel"],
  ["chevy", "vibes"],
  ["seaside", "bones"],
  ["golf", "crows"],
  ["wavey", "floatin"],
  ["seaside", "bones"],
  ["pizza", "diver"],
  ["lowriders", "gull"],
] as const;
