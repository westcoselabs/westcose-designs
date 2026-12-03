import fs from "node:fs/promises";
import path from "node:path";
// Historical bootstrap only. The curated queue now contains owner decisions and
// individually selected artwork that this initial inventory must not replace.
if (
  await fs.stat("content/publication-review.json").then(
    () => true,
    () => false,
  )
) {
  throw new Error(
    "Publication review already exists. Edit the current queue; do not regenerate it from the historical bootstrap.",
  );
}
const archive =
  process.env.DESIGNS_ARCHIVE || "C:/Users/citry/iCloudDrive/Desktop/Designs";
const definitions = [
  ["greenfield", "Greenfield", "Greenfield", "feature"],
  ["kern-energy", "Kern Energy", "Kern Energy", "feature"],
  ["lafferty-daniels", "Lafferty Daniels", "Lafferty Daniels", "feature"],
  ["off-label", "Off Label", "Off Label", "feature"],
  [
    "west-coast-construction",
    "West Coast Construction",
    "West Coast Construction",
    "feature",
  ],
  ["westcose-world", "WestCose World", null, "feature"],
  ["simply-decorated", "Simply Decorated", "Simply Decorated", "plate"],
  ["proformance", "Proformance", "Proformance", "plate"],
  ["med-ed-angels", "Med Ed. Angels", "Med Ed. Angels", "plate"],
  ["nutra-zone", "Nutra Zone", "Nutra Zone", "plate"],
  ["mnt", "MNT", "MNT", "plate"],
  ["cal-coast", "Cal Coast", "Cal Coast", "plate"],
  ["strands-co", "Strands Co", "Strands Co", "plate"],
  ["fur-fresh", "Fur Fresh", "Fur Fresh", "plate"],
  ["vested", "Vested Clothing Co.", "Vested", "plate"],
  ["eightysixd", "86’D", "86'D", "plate"],
  ["puck-heads", "Puck Heads", "Puck Heads", "plate"],
  ["iron-squad", "Iron Squad", "Iron Squad", "plate"],
  ["hillbilly-flannel", "Hillbilly Flannel Co.", "Hillbilly Flannel", "plate"],
  ["kw-investigations", "KW Investigations", "KW Investigations", "plate"],
  ["garces-high-school", "Garces High School", "Garces High School", "plate"],
  ["nineteenth-hole", "19th Hole", "19th Hole", "plate"],
  ["full-cycle-glass", "Full Cycle Glass Gallery", "Full Cycle Glass", "plate"],
  ["westcose-illustration", "WestCose illustration collection", null, "plate"],
];
const proofSlugs = new Set([
  "greenfield",
  "westcose-world",
  "vested",
  "eightysixd",
  "hillbilly-flannel",
  "nineteenth-hole",
  "full-cycle-glass",
]);
const notes = {
  "kern-energy":
    "Review finals inside Ideas/closer/final individually. Exclude brand references, private notes and invoices.",
  greenfield:
    "Review the selected district vectors and six school marks. Exclude generated reference images and private presentation notes.",
  "westcose-world":
    "Review separate Original/Generated/Adapted/Sourced credits and the promotional/capture distinction. Model and reel are recorded in proof-motion-manifest.json.",
  proformance:
    "Verify the client spelling and its relationship to the existing Performance Diesel presentation before reusing that board.",
  "west-coast-construction":
    "Exclude the Website folder stock/placeholder material. Review actual identity and application deliverables.",
  "lafferty-daniels":
    "Distinguish finished brand/collection assets from brand-kit working notes.",
};
const projects = [];
for (const [slug, title, folder, kind] of definitions) {
  const sourceDirectory = folder
    ? path.join(archive, folder)
    : slug === "westcose-world"
      ? "D:/Projects/westcose-world"
      : path.resolve("illustrations");
  const exists = await fs
    .stat(sourceDirectory)
    .then((stat) => stat.isDirectory())
    .catch(() => false);
  projects.push({
    slug,
    title,
    kind,
    sourceDirectory,
    sourceAvailable: exists,
    ownerMayShowAndName: true,
    publication: "review",
    assetApproval: "pending",
    composition: proofSlugs.has(slug) ? "proof-implemented" : "not-built",
    nextAction:
      notes[slug] ||
      "Select final deliverables individually; confirm role, scope, provenance, captions and useful application evidence. Do not bulk-import the archive.",
  });
}
await fs.writeFile(
  "content/publication-review.json",
  JSON.stringify(
    { updated: "2026-11-13", target: { features: 6, plates: 18 }, projects },
    null,
    2,
  ) + "\n",
);
console.log(
  `${projects.length} review records; ${projects.filter((project) => project.sourceAvailable).length} source directories available. No publication approval inferred.`,
);
