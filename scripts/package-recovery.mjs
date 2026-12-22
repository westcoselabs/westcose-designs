/**
 * Build an independent Next source tree using only the approved stories,
 * presentation components and derived artwork. Never upload this repository
 * as the public recovery site. The parent app is the private redesign.
 */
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
const selected = new Set(approval.projects);
assert.equal(selected.size, 27);
assert.deepEqual(new Set(raw.map((x) => x.slug)), selected);
for (const slug of [...curation.excluded, ...scope.deferredProjects])
  assert(!selected.has(slug));
const all = previewProjects(raw);
const projects = all.filter((p) => selected.has(p.slug));
const bySlug = new Map(projects.map((p) => [p.slug, p]));
assert.equal(projects.length, 27);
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
  if (!media.has(key))
    addArtwork(key, { provenance: "Sourced" }, "content/proof-media/" + file);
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
    const gitHash = createHash("sha1")
      .update("blob " + bytes.length + "\0")
      .update(bytes)
      .digest("hex");
    assert.equal(
      gitHash,
      reviewedTree.get(file.file),
      "Unreviewed legacy file " + url,
    );
  }
  const ext = path.extname(file.file);
  assert.match(ext, /^\.(webp|mp4|glb|png|avif)$/i);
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
  p.seo = { noIndex: false };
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
      approved: approval.approved,
      projects: projects.map((p) => p.slug),
      pieces: pieces.map((p) => p.slug),
      catalogHash: digest(catalog),
      mediaHash: digest(JSON.stringify([...receipts])),
      derivatives: receipts.size,
    },
    null,
    2,
  ) + "\n";
const lock = "recovery/selection.json";
if (process.argv.includes("--record-selection"))
  fs.writeFileSync(lock, snapshot, { flag: "wx" });
assert.equal(
  fs.readFileSync(lock, "utf8"),
  snapshot,
  "Portfolio changed since review. Check the proposed selection.",
);

const root = path.resolve("output/recovery");
fs.mkdirSync(root, { recursive: true });
const target = fs.mkdtempSync(path.join(root, "release-"));
const dir = path.join(target, "site");
function copy(file, to = file) {
  const out = path.resolve(dir, to);
  assert(out.startsWith(dir + path.sep));
  assert(!fs.lstatSync(file).isSymbolicLink());
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.copyFileSync(file, out);
}
function write(name, data) {
  fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2) + "\n");
}
for (const file of fs.readdirSync("recovery/site", { recursive: true })) {
  const src = path.join("recovery/site", file);
  if (fs.statSync(src).isDirectory()) continue;
  assert(/\.(ts|tsx|css)$/.test(file));
  copy(src, file);
}
const shared = [
  "package-lock.json",
  "postcss.config.mjs",
  "seo/migration-map.json",
  "lib/release/security-headers.ts",
  "lib/release/migration.ts",
  "lib/seo/structured-data.ts",
  "lib/seo/site.ts",
  "lib/contact.ts",
  "lib/motion/gsap.ts",
  "lib/home/westcose-mark.ts",
  "lib/content/model.ts",
  "lib/content/editorial-model.ts",
  "lib/content/publication.ts",
  "lib/content/curation.ts",
  "components/providers/smooth-scroll-runtime.tsx",
  "components/navigation/page-transition.tsx",
  ...[
    "routes",
    "types",
    "audiences",
    "portfolio-types",
    "interaction-lock",
    "enhancement",
  ].map((s) => "lib/interior/" + s + ".ts"),
  ...[
    "portfolio-browser",
    "brand-showcase",
    "content-project",
    "content-sections",
    "primitives",
    "artwork",
    "artwork-steps",
    "artwork-comparison",
    "lines",
    "annotations",
    "structured-data",
    "share-link",
    "world-reel",
    "requested-viewer",
    "pier-viewer",
    "print-study",
  ].map((s) => "components/interior/" + s + ".tsx"),
  ...[
    "tokens",
    "interiors",
    "interior-editorial",
    "interior-premium",
    "interior-refinement",
    "brand-showcase",
    "portfolio",
  ].map((s) => "styles/" + s + ".css"),
  "app/fonts/oswald-latin.woff2",
  "app/fonts/manrope-latin.woff2",
  "public/brand/westcose-monogram.svg",
  "public/brand/westcose-monogram-reversed.svg",
  "public/experience/hero/molten/coast.webp",
  "public/experience/hero/molten/coast-phone.webp",
];
for (const file of shared) copy(file);
for (const m of require("../seo/legacy-media-manifest.json")) {
  assert.equal(digest(fs.readFileSync("public" + m.url)), m.sha256);
  copy("public" + m.url);
}
for (const file of new Set(
  [...catalog.matchAll(/"(\/experience\/[a-zA-Z0-9_./-]+)"/g)].map((m) => m[1]),
))
  copy("public" + file);
for (const [url, file] of output) copy(file, "public" + url);
fs.mkdirSync(path.join(dir, "content"), { recursive: true });
write("content/portfolio-curation.json", {
  spotlight: curation.spotlight,
  secondary: curation.secondary,
  modifiedAt: {},
  excluded: [],
});
write("content/approved.json", { projects, directory });
write("package.json", {
  ...require("../package.json"),
  scripts: { build: "next build", start: "next start" },
});
const tsconfig = require("../tsconfig.json");
write("tsconfig.json", { ...tsconfig, exclude: ["node_modules"] });
write("vercel.json", { framework: "nextjs", buildCommand: "npm run build" });
fs.writeFileSync(
  path.join(dir, ".vercelignore"),
  ".next\nnode_modules\n.env*\n*.tsbuildinfo\n",
);
fs.writeFileSync(
  path.join(target, "receipts.json"),
  JSON.stringify([...receipts], null, 2),
);
fs.writeFileSync(path.join(root, "candidate.txt"), dir);
console.log(
  "Verified",
  projects.length,
  "projects,",
  pieces.length,
  "related selections,",
  receipts.size,
  "media files.",
);
console.log("Isolated release:", dir);
