import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
const archive = "C:/Users/citry/iCloudDrive/Desktop/Designs";
const definitions = [
  [
    "hog",
    "Line Hawg",
    "Hog",
    "industrial-trade",
    ["illustration", "apparel-merchandise"],
    "Illustration and apparel graphics",
    "A lineman character, lettering and a compact patch mark give Line Hawg a distinct graphic vocabulary.",
    ["Final/Hawg 1.jpg", "Final/Hawg 3 - Patch.jpg"],
  ],
  [
    "lobos",
    "Lobos Construction",
    "Lobos",
    "industrial-trade",
    ["logo-design", "brand-identity"],
    "Identity design",
    "A wolf, crossed tools and a geometric frame anchor the Lobos Construction signature.",
    ["Final/Lobos Construction Update-01.jpg"],
  ],
  [
    "purple-riot",
    "Purple Riot",
    "Purple Riot",
    "consumer-lifestyle",
    ["illustration", "apparel-merchandise"],
    "Apparel graphic development",
    "Distressed lettering and a purple illustrated scene come together in a large-format apparel composition.",
    ["Purple riot 2-03.jpg"],
  ],
  [
    "hydrex-co",
    "Hydrex Co.",
    "Hydrex Co",
    "industrial-trade",
    ["logo-design", "brand-identity"],
    "Identity design",
    "A blue water-and-flame symbol pairs with a wide wordmark for the pressure-washing identity.",
    ["Final/Hydrex Final-01.jpg", "Final/Hydrex Final-04.jpg"],
  ],
  [
    "yorba",
    "Yorba",
    "Yorba",
    "industrial-trade",
    ["brand-identity", "logo-design"],
    "Identity concept development",
    "Vegetation-management identity studies explore typography, terrain symbols and a restrained field-inspired palette.",
    ["V2/Presentation 2.pdf#1", "V2/Presentation 2.pdf#2"],
  ],
  [
    "runnin-rowdy",
    "Runnin’ Rowdy",
    "Runnin' Rowdy",
    "consumer-lifestyle",
    ["logo-design", "apparel-merchandise"],
    "Lettering and identity design",
    "Sweeping script and a slanted frame give the Runnin’ Rowdy signature its forward movement.",
    ["Final/Runnin Rowdy-01.png"],
  ],
  [
    "conspiracy-cards",
    "Conspiracy Cards",
    "Conspiracy Cards",
    "consumer-lifestyle",
    ["brand-identity", "packaging-labels"],
    "Identity and packaging design",
    "An eye-and-pyramid emblem, textured lettering and themed packaging connect the Conspiracy Sports Cards collection.",
    [
      "Final/Conspiracy Cards Logo-01.png",
      "Final/Mock Display.png",
      "Boxes/boxes-01.jpg",
    ],
  ],
  [
    "lamberts-mobile-mechanic",
    "Lamberts Mobile Mechanic",
    "Lamberts Mobile Mechanic",
    "industrial-trade",
    ["logo-design", "brand-identity"],
    "Identity design",
    "A red circular badge combines service tools, the business name and an interlocking monogram.",
    ["Final/LMM Final-01.jpg", "Final/LMM Final-07.jpg"],
  ],
  [
    "grape",
    "GRAPE",
    "GRAPE",
    "industrial-trade",
    ["illustration"],
    "Graphic and campaign development",
    "GRAPE Solar Project studies pair typographic explorations with an energetic illustrated campaign direction.",
    ["Mock Ups.jpg", "Mock Ups-05.jpg"],
  ],
  [
    "boss-plumbing",
    "Boss Plumbing",
    "Boss Plumbing",
    "industrial-trade",
    ["logo-design", "environmental-graphics"],
    "Identity and vehicle graphics",
    "A compact BP symbol and a bold wordmark carry across the Boss Plumbing identity and vehicle-wrap presentation.",
    [
      "Final/Version 2/Boss Plumbing v2-01.jpg",
      "Final/Boss Plumbing Wrap-01.jpg",
    ],
  ],
];
const manifest = JSON.parse(
  await fs.readFile("content/proof-media-manifest.json", "utf8"),
);
const extra = JSON.parse(
  await fs.readFile("content/phase5-projects.json", "utf8"),
);
const review = JSON.parse(
  await fs.readFile("content/publication-review.json", "utf8"),
);
const selection = [];
await fs.mkdir("scrollcraft/builds/interiors/qa/curation", { recursive: true });
for (const [
  slug,
  title,
  folder,
  industry,
  services,
  role,
  summary,
  files,
] of definitions) {
  console.log(`Preparing ${title}`);
  const artworks = [];
  for (const [index, reference] of files.entries()) {
    const [relative, page] = reference.split("#");
    const source = path.join(archive, folder, relative),
      raw = await fs.readFile(source);
    let input = raw;
    if (page) {
      const prefix = path.resolve(
        `scrollcraft/builds/interiors/qa/curation/${slug}-selected-${page}`,
      );
      execFileSync(
        "pdftoppm",
        [
          "-f",
          page,
          "-l",
          page,
          "-singlefile",
          "-scale-to",
          "2400",
          "-png",
          source,
          prefix,
        ],
        { windowsHide: true },
      );
      input = await fs.readFile(prefix + ".png");
    }
    const id = `${slug}-selected-${index + 1}`;
    let primary;
    for (const [suffix, size] of [
      ["", 1600],
      ["-small", 640],
      ["-full", 2400],
    ]) {
      const file = id + suffix + ".webp";
      let output = await sharp(input)
        .rotate()
        .resize(size, size, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: suffix === "-small" ? 80 : 88 })
        .toBuffer({ resolveWithObject: true });
      if (suffix === "-small" && output.data.length > 150000)
        output = await sharp(input)
          .rotate()
          .resize(480, 480, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 80, alphaQuality: 80 })
          .toBuffer({ resolveWithObject: true });
      await fs.writeFile("content/proof-media/" + file, output.data);
      const record = {
        id: id + suffix,
        file,
        width: output.info.width,
        height: output.info.height,
        bytes: output.data.length,
        provenance: "Unverified",
        source,
        sourceHash: crypto.createHash("sha256").update(raw).digest("hex"),
        approval: "review-required",
        ...(page ? { sourcePage: Number(page) } : {}),
      };
      const existing = manifest.findIndex((item) => item.id === record.id);
      if (existing < 0) manifest.push(record);
      else manifest[existing] = record;
      if (!suffix) primary = record;
    }
    const caption =
      slug === "yorba"
        ? `Identity concept ${page} with palette, lettering studies and application mockups. Shown as a concept presentation, not installed work.`
        : slug === "conspiracy-cards" && index === 1
          ? "Retail display mockup; not installation photography."
          : slug === "boss-plumbing" && index === 1
            ? "Vehicle-wrap presentation showing the identity across several views."
            : `${title} — ${index === 0 ? "selected design presentation" : "supporting artwork"}.`;
    artworks.push({
      src: `/api/proof-media/${id}.webp`,
      fullSrc: `/api/proof-media/${id}-full.webp`,
      smallSrc: `/api/proof-media/${id}-small.webp`,
      width: primary.width,
      height: primary.height,
      alt: caption,
      caption,
      provenance: "Unverified",
      approval: "review",
      fit: "contain",
    });
    selection.push({
      id,
      source: folder + "/" + relative,
      ...(page ? { page: Number(page) } : {}),
      caption,
    });
  }
  const feature = ["yorba", "conspiracy-cards"].includes(slug);
  const doc = {
    id: "project-" + slug,
    type: "project",
    slug,
    title,
    client: title,
    kind: feature ? "feature" : "plate",
    summary,
    role,
    deliverables: services.map(
      (s) =>
        ({
          "brand-identity": "Identity studies",
          "logo-design": "Logo artwork",
          illustration: "Illustration",
          "apparel-merchandise": "Apparel graphics",
          "packaging-labels": "Packaging graphics",
          "campaign-design": "Campaign artwork",
          "environmental-graphics": "Vehicle graphics",
        })[s],
    ),
    status:
      slug === "yorba"
        ? "Concept presentation; final adoption unconfirmed"
        : "Selected design presentations",
    services,
    industry,
    surface: slug === "conspiracy-cards" ? "#172632" : "#ece8dc",
    hero: artworks[0],
    gallery: feature ? [] : artworks.slice(1),
    publication: "review",
    draft: true,
    seo: {
      title: title + " — Design & Artwork",
      description: summary,
      noIndex: true,
    },
    openingDevice: feature ? "editorial" : "plate",
    opening: { eyebrow: title + " / Selected work", title, intro: summary },
    sections: feature
      ? [
          {
            type: "story",
            id: "design-direction",
            title: "A connected visual direction.",
            paragraphs: [
              summary,
              slug === "yorba"
                ? "The presentation compares different ways to express vegetation management: clean typographic treatments, terrain contours and field-inspired colors. Application mockups show how each direction might extend to vehicles, headwear and printed material."
                : "The primary signature combines an illustrated emblem with distinctive lettering. Packaging artwork and a display mockup extend that visual language into the collectible-card setting.",
            ],
          },
          ...artworks
            .slice(1)
            .map((artwork, i) => ({
              type: "media",
              id: "selected-" + (i + 2),
              title:
                slug === "yorba"
                  ? "Another direction."
                  : i === 0
                    ? "The display concept."
                    : "The packaging.",
              artwork,
            })),
        ]
      : [],
    relatedProjects:
      slug === "yorba"
        ? ["greenfield", "hydrex-co"]
        : slug === "conspiracy-cards"
          ? ["lafferty-daniels", "westcose-illustration"]
          : ["yorba", "conspiracy-cards"],
    close: {
      title: "Make your next project recognizable.",
      service: services[0],
    },
  };
  const idx = extra.findIndex((p) => p.slug === slug);
  if (idx < 0) extra.push(doc);
  else extra[idx] = doc;
  const reviewItem = {
    slug,
    title,
    kind: doc.kind,
    sourceDirectory: path.join(archive, folder),
    sourceAvailable: true,
    ownerMayShowAndName: true,
    publication: "review",
    assetApproval: "pending",
    composition: "curated-preview-implemented",
    nextAction:
      "Owner requested inclusion. Review selected deliverables, exact contribution, generated/adapted material, captions and final-production status before publication.",
  };
  const ri = review.projects.findIndex((p) => p.slug === slug);
  if (ri < 0) review.projects.push(reviewItem);
  else review.projects[ri] = reviewItem;
}
for (const [file, data] of [
  ["content/phase5-projects.json", extra],
  ["content/proof-media-manifest.json", manifest],
  ["content/publication-review.json", review],
  ["content/curated-asset-selection.json", selection],
])
  await fs.writeFile(file, JSON.stringify(data, null, 2) + "\n");
console.log("Ten review projects prepared; no publication approvals changed.");
