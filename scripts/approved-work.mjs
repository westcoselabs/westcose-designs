/** Shared owner-approved portfolio. The source content stays private. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire, registerHooks } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
// Match Next's server-only resolution when running the existing selectors in Node.
registerHooks({
  resolve(id, ctx, next) {
    return next(
      id === "server-only" ? "next/dist/compiled/server-only/empty.js" : id,
      ctx,
    );
  },
});
const { fixtureContent } = require("../lib/content/fixtures.ts");
const {
  previewProjects,
  portfolioData,
} = require("../lib/content/portfolio.ts");
const {
  projectSchema,
  canPublishDocument,
} = require("../lib/content/model.ts");
const approval = require("../recovery/approval.json");
const curation = require("../content/portfolio-curation.json");
const scope = require("../content/launch-scope.json");
const raw = fixtureContent().projects;
// The smaller recovery site remains pinned to its original selection.
const redesign = path.basename(process.argv[1]) === "package-design.mjs";
const { greenfieldStudies } = require("../lib/content/greenfield.ts");
const selected = new Set(approval.projects);
assert.equal(selected.size, 27);
if (redesign) {
  for (const slug of greenfieldStudies) selected.add(slug);
  assert.equal(selected.size, scope.projects.features + scope.projects.plates);
}
assert.deepEqual(new Set(raw.map((x) => x.slug)), selected);
for (const slug of [...curation.excluded, ...scope.deferredProjects])
  assert(!selected.has(slug));
const all = previewProjects(raw);
const projects = all.filter((p) => selected.has(p.slug));
const bySlug = new Map(projects.map((p) => [p.slug, p]));
assert.equal(projects.length, selected.size);
const directory = portfolioData(projects, true, true);
assert.deepEqual(new Set(directory.cards.map((c) => c.slug)), selected);
const layout = portfolioData(all, true);
const rawBySlug = new Map(raw.map((d) => [d.slug, d]));
const digest = (buffer) => createHash("sha256").update(buffer).digest("hex");
const media = new Map();
function addArtwork(key, record, file) {
  if (media.has(key)) throw Error("Ambiguous artwork: " + key);
  assert(!file.includes("..") && !path.isAbsolute(file));
  media.set(key, { ...record, file });
}
for (const kind of ["media", "motion"]) {
  for (const row of require("../content/proof-" + kind + "-manifest.json")) {
    addArtwork(
      "/api/proof-" + kind + "/" + path.posix.basename(row.file),
      row,
      "content/proof-" + kind + "/" + row.file,
    );
  }
}
for (const file of require("../lib/content/service-design-media.json")) {
  const key = "/api/proof-media/" + path.posix.basename(file);
  if (!media.has(key)) {
    const derivative = file.startsWith("portfolio-viewer/")
      ? require("../recovery/gallery-release.json").viewerDerivatives[path.posix.basename(file)]
      : undefined;
    addArtwork(key, derivative ? { provenance: "Adapted", outputHash: derivative } : { provenance: "Sourced" }, "content/proof-media/" + file);
  }
}

const reviewedTree = new Map(
  execFileSync(
    "git",
    [
      "ls-tree",
      "-r",
      "d23efb1",
      "--",
      "content/proof-media",
      "content/proof-motion",
    ],
    { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
  )
    .trim()
    .split("\n")
    .map((line) => {
      const [mode, name] = line.split("\t");
      return [name, mode.split(" ").at(-1)];
    }),
);
const output = new Map();
const receipts = new Map();
function promote(url) {
  if (!url.startsWith("/api/")) return url;
  if (receipts.has(url)) return receipts.get(url).publicPath;
  const file = media.get(url);
  assert(file, "No media record for " + url);
  const bytes = fs.readFileSync(file.file);
  const hash = digest(bytes);
  if (file.bytes) assert.equal(file.bytes, bytes.length, file.file);
  if (file.outputHash) assert.equal(hash, file.outputHash, file.file);
  if (file.provenance === "Unverified") {
    assert.match(file.sourceHash, /^[0-9a-f]{64}$/);
  }
  if (!file.outputHash) {
    // Legacy derivatives have no recorded output hash. Compare with the actual approved Git blob.
    const blob = file.file.endsWith(".svg")
      ? Buffer.from(bytes.toString().replaceAll("\r\n", "\n"))
      : bytes;
    const gitHash = createHash("sha1")
      .update("blob " + blob.length + "\0")
      .update(blob)
      .digest("hex");
    assert.equal(
      gitHash,
      reviewedTree.get(file.file),
      "Unreviewed legacy file " + url,
    );
  }
  const ext = path.extname(file.file);
  assert.match(ext, /^\.(webp|mp4|glb|png|avif|svg)$/i);
  const publicPath =
    "/work-media/" +
    path.basename(file.file, ext) +
    "-" +
    hash.slice(0, 16) +
    ext;
  output.set(publicPath, file.file);
  receipts.set(url, {
    publicPath,
    hash,
    sourceHash: file.sourceHash,
    sourceType: file.provenance,
  });
  return publicPath;
}
function publishMedia(node) {
  if (!node || typeof node !== "object") return;
  // Sourced records identify supplied studio exports. Owner approval alone
  // never establishes original authorship. Preserve explicit credits and
  // existing generated, sourced or adapted design classifications.
  if ("approval" in node) {
    assert.equal(typeof node.src, "string");
    if (node.provenance === "Unverified") {
      const evidence = media.get(node.src);
      assert(
        evidence?.sourceHash && evidence?.source,
        "Unresolved source " + node.src,
      );
      node.provenance = "Sourced";
    }
    node.approval = "approved";
  }
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === "string" && value.startsWith("/api/"))
      node[key] = promote(value);
    else publishMedia(value);
  }
}

// A related piece is one gallery chapter, never another indexable project.
// Limit parent links to the identities that received publication approval.
const pieces = layout.cards.filter(
  (card) =>
    card.parent && selected.has(card.parent) && !selected.has(card.slug),
);
for (const card of pieces) {
  const item = all.find((d) => d.slug === card.slug);
  const parent = bySlug.get(card.parent);
  const art = [
    item.hero,
    ...item.sections.flatMap((s) =>
      s.type === "gallery" ? s.items.map((x) => x.artwork) : [],
    ),
  ];
  const previous = JSON.stringify(parent);
  const extra = art.filter(
    (asset) => !previous.includes('"' + asset.src + '"'),
  );
  if (extra.length)
    parent.sections.push({
      id: "piece-" + item.slug,
      type: "gallery",
      title: item.title,
      items: extra.map((artwork) => ({ title: artwork.caption, artwork })),
    });
}

for (const p of projects) {
  p.kind = rawBySlug.get(p.slug).kind;
  if (!p.audiences.length) p.audiences = approval.audiences[p.slug];
  assert(p.audiences?.length, "Missing audience " + p.slug);
  p.relatedProjects = (p.relatedProjects ?? []).filter((s) => selected.has(s));
  p.draft = false;
  p.publication = "approved";
  p.seo = redesign && greenfieldStudies.includes(p.slug) ? { ...p.seo, noIndex: false } : { noIndex: false };
  for (const section of p.sections) {
    if (section.action?.href === "/services/brand-identity/")
      section.action.href = "/services/";
    if (section.action?.href === "/westcose-labs/")
      section.action.href = "/website-design/";
  }
  publishMedia(p);
  projectSchema.parse(p);
  assert(canPublishDocument(p), "Cannot publish " + p.slug);
}
for (const card of directory.cards) {
  const project = bySlug.get(card.slug);
  card.audiences = project.audiences;
  if (card.slug === "westcose-illustration") card.studio = true;
  if (
    card.slug === "simply-decorated" &&
    !card.services.includes("web-interface")
  )
    card.services.push("web-interface");
}
publishMedia(directory);
const catalog = JSON.stringify({ projects, directory });
assert(
  !/\/api\/|"[A-Z]:[\\/]|Unverified|[.]psd[" ]/i.test(catalog),
  "Private data in release catalog",
);
const snapshot =
  JSON.stringify(
    {
      ...(redesign ? { baseApproval: approval.approved, greenfieldStudies } : { approved: approval.approved }),
      projects: projects.map((p) => p.slug),
      pieces: pieces.map((p) => p.slug),
      catalogHash: digest(catalog),
      mediaHash: digest(JSON.stringify([...receipts])),
      derivatives: receipts.size,
    },
    null,
    2,
  ) + "\n";
const lock = redesign ? "recovery/greenfield-selection.json" : "recovery/selection.json";
const review = redesign && process.argv.includes("--review");
if (!review) {
  if (process.argv.includes("--record-selection"))
    fs.writeFileSync(lock, snapshot, { flag: "wx" });
  assert(fs.existsSync(lock), "Pending review. Run npm run design:package -- --review to check the proposed selection.");
  assert.deepEqual(
    JSON.parse(fs.readFileSync(lock, "utf8")),
    JSON.parse(snapshot),
    "Portfolio changed since review. Check the proposed selection.",
  );
}

export {
  review,
  snapshot,
  projects,
  directory,
  pieces,
  receipts,
  output,
  digest,
  media,
  publishMedia,
  promote,
  reviewedTree,
};
