export type BrandDevelopmentBeatId =
  | "mark"
  | "typography"
  | "color"
  | "architecture"
  | "application"
  | "complete-system";

export type BrandDevelopmentBeat = {
  readonly id: BrandDevelopmentBeatId;
  readonly order: 1 | 2 | 3 | 4 | 5 | 6;
  readonly label: string;
  /** Oversized chapter word that drifts behind the camera path. */
  readonly word: string;
  readonly title: string;
  readonly project: string;
  readonly slug: string;
  readonly detail: string;
  readonly src: `/experience/brand-development/${string}.webp`;
  readonly sourceFile: `Portfolio/${string}`;
  readonly width: 1600;
  readonly height: 900;
  readonly alt: string;
  /** Project-derived light that grades the stage while the board is in focus. */
  readonly accent: `#${string}`;
};

export const BRAND_DEVELOPMENT_BEATS = [
  {
    id: "mark",
    order: 1,
    label: "Mark",
    word: "Mark",
    title: "The mark sets the signal.",
    project: "Hillbilly Flannel Co.",
    slug: "hillbilly-flannel",
    detail: "A bearded skull gives the flannel label its signature mark.",
    src: "/experience/brand-development/hillbilly-architecture.webp",
    sourceFile: "Portfolio/Hillbilly-01.webp",
    width: 1600,
    height: 900,
    alt: "Hillbilly Flannel Company identity family with badges, mascots, and lockups.",
    accent: "#1f7fd1",
  },
  {
    id: "typography",
    order: 2,
    label: "Typography",
    word: "Type",
    title: "Type gives the system its voice.",
    project: "Performance Diesel Co.",
    slug: "proformance",
    detail: "A distinct typographic hierarchy keeps every lockup related.",
    src: "/experience/brand-development/performance-type-system.webp",
    sourceFile: "Portfolio/Logo Design/Logo Design-07.png",
    width: 1600,
    height: 900,
    alt: "Performance Diesel Company typographic logo family in red, white, and black.",
    accent: "#ef4a2a",
  },
  {
    id: "color",
    order: 3,
    label: "Color",
    word: "Color",
    title: "Color makes recognition repeatable.",
    project: "Full Cycle Glass Gallery",
    slug: "full-cycle-glass",
    detail: "Controlled colorways create range without losing the identity.",
    src: "/experience/brand-development/full-cycle-colorways.webp",
    sourceFile: "Portfolio/Logo Design/Logo Design-11.png",
    width: 1600,
    height: 900,
    alt: "Full Cycle Glass Gallery wordmarks shown across green, orange, purple, and blue colorways.",
    accent: "#7a3fa0",
  },
  {
    id: "architecture",
    order: 4,
    label: "Architecture",
    word: "Family",
    title: "One identity. Multiple expressions.",
    project: "Vested Clothing Co.",
    slug: "vested",
    detail: "The V monogram ties the wordmarks, shields, and badges together.",
    src: "/experience/brand-development/vested-lockups.webp",
    sourceFile: "Portfolio/Logo Design/Logo Design-06.png",
    width: 1600,
    height: 900,
    alt: "Vested Clothing Company mark and lockup explorations in red, black, and gray.",
    accent: "#c8283a",
  },
  {
    id: "application",
    order: 5,
    label: "Application",
    word: "Applied",
    title: "Built for the places people meet it.",
    project: "Eighty Six'd",
    slug: "eightysixd",
    detail: "The identity carries through alternates, apparel, and production use.",
    src: "/experience/brand-development/eightysixd-applications.webp",
    sourceFile: "Portfolio/Logo Design/Logo Design-03.png",
    width: 1600,
    height: 900,
    alt: "Eighty Six'd identity exploration with marks, lockups, and hat applications.",
    accent: "#d8a520",
  },
  {
    id: "complete-system",
    order: 6,
    label: "Complete system",
    word: "System",
    title: "Built to work everywhere.",
    project: "19th Hole Bar & Grill",
    slug: "nineteenth-hole",
    detail: "A flexible family resolves into one confident, production-ready system.",
    src: "/experience/brand-development/nineteenth-hole-system.webp",
    sourceFile: "Portfolio/Logo Design/Logo Design-10.png",
    width: 1600,
    height: 900,
    alt: "19th Hole Bar and Grill logo family with multiple lockup configurations.",
    accent: "#22a447",
  },
] as const satisfies readonly BrandDevelopmentBeat[];

export type BrandDevelopmentMark = {
  readonly id: string;
  readonly name: string;
  readonly src: `/experience/brand-development/marks/${string}.webp`;
  readonly sourceFile: `design/images/logo-service/${string}.webp`;
  readonly width: number;
  readonly height: number;
  /** Tile surface: dark ink reads on bone, white ink reads on charcoal. */
  readonly tone: "light" | "dark";
};

/**
 * The closing wall, in reading order around the final board. The wall is a
 * 6 × 4 grid whose centre 2 × 2 cells hold the complete-system board, so the
 * list fills the 20 outer cells and alternates tone like a checkerboard.
 */
export const BRAND_DEVELOPMENT_WALL = {
  columns: 6,
  rows: 4,
  centre: { column: 2, row: 1, span: 2 },
} as const;

export const BRAND_DEVELOPMENT_MARKS = [
  { id: "klean", name: "Klean Remedies Extracts wordmark", src: "/experience/brand-development/marks/klean.webp", sourceFile: "design/images/logo-service/klean.webp", width: 440, height: 211, tone: "dark" },
  { id: "eightysixd-heritage", name: "Eighty Six'd American Heritage badge", src: "/experience/brand-development/marks/eightysixd-heritage.webp", sourceFile: "design/images/logo-service/eightysixd-heritage.webp", width: 440, height: 404, tone: "light" },
  { id: "proformance-circle", name: "Performance Diesel Co. roundel", src: "/experience/brand-development/marks/proformance-circle.webp", sourceFile: "design/images/logo-service/proformance-circle.webp", width: 440, height: 439, tone: "dark" },
  { id: "vested-hex", name: "Vested Clothing Co. hex badge", src: "/experience/brand-development/marks/vested-hex.webp", sourceFile: "design/images/logo-service/vested-hex.webp", width: 424, height: 440, tone: "light" },
  { id: "ryde-round", name: "Ryde script badge", src: "/experience/brand-development/marks/ryde-round.webp", sourceFile: "design/images/logo-service/ryde-round.webp", width: 440, height: 325, tone: "dark" },
  { id: "full-cycle", name: "Full Cycle Glass Gallery wordmark", src: "/experience/brand-development/marks/full-cycle.webp", sourceFile: "design/images/logo-service/full-cycle.webp", width: 440, height: 232, tone: "light" },
  { id: "visionary-script", name: "Visionary script logo", src: "/experience/brand-development/marks/visionary-script.webp", sourceFile: "design/images/logo-service/visionary-script.webp", width: 440, height: 342, tone: "light" },
  { id: "patch-logo", name: "WestCose Design Co. patch", src: "/experience/brand-development/marks/patch-logo.webp", sourceFile: "design/images/logo-service/patch-logo.webp", width: 440, height: 440, tone: "dark" },
  { id: "eightysixd-85d", name: "Eighty Six'd monogram", src: "/experience/brand-development/marks/eightysixd-85d.webp", sourceFile: "design/images/logo-service/eightysixd-85d.webp", width: 440, height: 287, tone: "light" },
  { id: "remedies", name: "Remedies Extracts badge", src: "/experience/brand-development/marks/remedies.webp", sourceFile: "design/images/logo-service/remedies.webp", width: 440, height: 280, tone: "dark" },
  { id: "ur-circle", name: "UR monogram", src: "/experience/brand-development/marks/ur-circle.webp", sourceFile: "design/images/logo-service/ur-circle.webp", width: 431, height: 440, tone: "dark" },
  { id: "nineteenth-ball", name: "19th Hole Bar & Grill golf mark", src: "/experience/brand-development/marks/nineteenth-ball.webp", sourceFile: "design/images/logo-service/nineteenth-ball.webp", width: 440, height: 397, tone: "light" },
  { id: "active-lifestyle", name: "Active Lifestyle logo", src: "/experience/brand-development/marks/active-lifestyle.webp", sourceFile: "design/images/logo-service/active-lifestyle.webp", width: 440, height: 404, tone: "dark" },
  { id: "vested-badge", name: "Vested Clothing Co. badge", src: "/experience/brand-development/marks/vested-badge.webp", sourceFile: "design/images/logo-service/vested-badge.webp", width: 440, height: 387, tone: "light" },
  { id: "eightysixd-axes", name: "Eighty Six'd crossed axes emblem", src: "/experience/brand-development/marks/eightysixd-axes.webp", sourceFile: "design/images/logo-service/eightysixd-axes.webp", width: 440, height: 399, tone: "light" },
  { id: "full-cycle-orange", name: "Full Cycle Glass Gallery orange colorway", src: "/experience/brand-development/marks/full-cycle-orange.webp", sourceFile: "design/images/logo-service/full-cycle-orange.webp", width: 440, height: 256, tone: "dark" },
  { id: "vested-shield", name: "Vested Clothing Co. shield", src: "/experience/brand-development/marks/vested-shield.webp", sourceFile: "design/images/logo-service/vested-shield.webp", width: 395, height: 440, tone: "light" },
  { id: "eg-collective", name: "EG Collective logo", src: "/experience/brand-development/marks/eg-collective.webp", sourceFile: "design/images/logo-service/eg-collective.webp", width: 437, height: 440, tone: "dark" },
  { id: "visionary-vs", name: "Visionary VS monogram", src: "/experience/brand-development/marks/visionary-vs.webp", sourceFile: "design/images/logo-service/visionary-vs.webp", width: 440, height: 318, tone: "light" },
  { id: "smoke-bomb", name: "Smoke Bomb logo", src: "/experience/brand-development/marks/smoke-bomb.webp", sourceFile: "design/images/logo-service/smoke-bomb.webp", width: 378, height: 440, tone: "dark" },
] as const satisfies readonly BrandDevelopmentMark[];
