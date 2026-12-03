export type InkArtwork = {
  src: string;
  smallSrc?: string;
  fullSrc?: string;
  alt: string;
};
export type InkMedia = {
  final: InkArtwork;
  line: InkArtwork;
  color: InkArtwork;
  tee: InkArtwork;
};
export const artWidth = 1252;
export const artHeight = 1600;

// Measurements in the approved Golfing Bear artboard coordinate system.
export const parts = [
  {
    name: "Bear mascot",
    note: "Gold fur and halftone shadows make the bear the focal point.",
    ellipse: [462, 358, 196, 178],
  },
  {
    name: "Golf swing",
    note: "The club wraps behind the head to complete the follow-through.",
    ellipse: [470, 150, 410, 120],
  },
  {
    name: "Setting sun",
    note: "Cream cloud streaks cut through the red disc.",
    ellipse: [443, 533, 372, 330],
  },
  {
    name: "Pine trees",
    note: "Layers of green needles give the two pines depth.",
    ellipse: [1012, 470, 236, 486],
  },
  {
    name: "Floating green",
    note: "A flag and ball establish the green on top of the island.",
    ellipse: [600, 1010, 596, 300],
  },
  {
    name: "Paint drips",
    note: "The bottom edge of the island breaks into long drips.",
    ellipse: [620, 1440, 566, 150],
  },
] as const;

export const details = [
  {
    name: "Bear head",
    crop: [330, 200, 320],
    notes: [
      [0.07, 0.6, "A heavy contour holds the silhouette."],
      [0.8, 0.45, "Halftone dots carry the shadow as solid ink."],
      [0.36, 0.68, "Tapered strokes give the brow its expression."],
    ],
  },
  {
    name: "Lead shoe",
    crop: [400, 980, 300],
    notes: [
      [0.12, 0.3, "A heavy contour wraps the shoe."],
      [0.42, 0.33, "Short tapered strokes draw the laces."],
      [0.33, 0.6, "Flat shapes give the sole its shadow."],
    ],
  },
  {
    name: "Pine needles",
    crop: [880, 280, 280],
    notes: [
      [0.55, 0.42, "Several greens overlap in each cluster."],
      [0.3, 0.22, "Interior shapes meet without an outline."],
      [0.14, 0.86, "Near-black underneath gives the needles depth."],
    ],
  },
  {
    name: "Gloves & grip",
    crop: [620, 70, 260],
    notes: [
      [0.25, 0.33, "A gold glove overlaps a white one."],
      [0.12, 0.05, "A light gray line frames the artwork."],
      [0.6, 0.28, "The contours thin out inside the fingers."],
    ],
  },
] as const;

export const stages = [
  {
    name: "Composition",
    short: "Guides",
    note: "The sun, pines and floating island frame the swing. These guides were drawn for this walkthrough.",
  },
  {
    name: "Linework",
    short: "Ink",
    note: "The body and club emerge from the original vector linework. Watch the weight change along the sleeves and trousers.",
  },
  {
    name: "Vector shapes",
    short: "Shapes",
    note: "Closed contours hold separate flat fills. These colors are sampled from the character layer.",
  },
  {
    name: "Color",
    short: "Color",
    note: "The bear head, clothing and club come together with shading and halftone detail.",
  },
  {
    name: "Scene & shirt-back proof",
    short: "Proof",
    note: "The landscape completes the composition. The shirt proof shows where the drawing sits across the back.",
  },
] as const;
export const clamp = (n: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, n));
