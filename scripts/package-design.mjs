/** Package the real Next app with the reviewed catalog, excluding draft routes,
 * design archives, private metadata, environment files and the retired PDF.
 * The ordinary release checker still runs on the isolated tree.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import {
  projects as originalProjects,
  receipts,
  output,
  digest,
  media,
  publishMedia,
  promote,
} from "./approved-work.mjs";
const require = createRequire(import.meta.url);
const record = require("../recovery/design-release.json");
const { fixtureContent } = require("../lib/content/fixtures.ts");
const {
  canPublishDocument,
  serviceSchema,
  projectSchema,
} = require("../lib/content/model.ts");
const { editorialSchema } = require("../lib/content/editorial-model.ts");
const { publicRoutes } = require("../lib/content/public-routes.ts");
const { migrationProblems } = require("../lib/release/readiness.ts");
const base = path.resolve("output/recovery");
fs.mkdirSync(base, { recursive: true });
const refresh = process.argv.includes("--refresh");
const pointer = path.join(base, "design.txt");
const target = refresh
  ? path.dirname(fs.readFileSync(pointer, "utf8").trim())
  : fs.mkdtempSync(path.join(base, "design-"));
assert(
  path.dirname(target) === base &&
    /^design-[a-zA-Z0-9]+$/.test(path.basename(target)),
);
assert.equal(fs.realpathSync(target), target);
const previous = refresh
  ? JSON.parse(fs.readFileSync(path.join(target, "manifest.json"), "utf8"))
      .files
  : {};
const dir = path.join(target, "site");
const files = {};
function put(file, bytes) {
  const out = path.resolve(dir, file);
  assert(
    out.startsWith(dir + path.sep) &&
      !/(^|\/)(\.env|\.git|\.vercel\/|node_modules)|\.(csv|pem|key|psd|ai|psb|zip|pdf|xlsx)$/i.test(
        file,
      ),
    file,
  );
  assert(!Object.hasOwn(files, file), "Duplicate " + file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const hash = digest(bytes);
  if (previous[file]) {
    assert.equal(fs.realpathSync(out), out);
    assert.equal(
      digest(read(out)),
      previous[file],
      "Candidate file modified: " + file,
    );
    if (previous[file] !== hash) fs.writeFileSync(out, bytes);
  } else fs.writeFileSync(out, bytes, { flag: "wx" });
  files[file] = hash;
}
function read(file) {
  assert(!fs.lstatSync(file).isSymbolicLink());
  return fs.readFileSync(file);
}
function json(name, obj) {
  put(name, JSON.stringify(obj, null, 2) + "\n");
}
const approved = (doc) => {
  doc.draft = false;
  doc.publication = "approved";
  doc.seo.noIndex = false;
  publishMedia(doc);
  assert(canPublishDocument(doc), doc.slug);
  return doc;
};
const raw = fixtureContent();
const release = require("../recovery/gallery-release.json");
const { previewGalleryProjects, galleryData } = require("../lib/content/portfolio.ts");
const sourceProjects = previewGalleryProjects(raw.projects);
const directory = galleryData(sourceProjects, true);
assert.deepEqual(new Set(directory.cards.map(card => card.slug)), new Set(release.projects));
const selected = new Set(release.projects);
const existing = new Set(originalProjects.map(project => project.slug));
const additions = sourceProjects.filter(project => selected.has(project.slug) && !existing.has(project.slug));
const projects = [...originalProjects, ...additions.map(project => {
  project.status = "Published";
  return projectSchema.parse(approved(project));
})];
publishMedia(directory);
const services = raw.services.map((s) => {
  assert(Object.hasOwn(record.services, s.slug), s.slug);
  s.seo.title = record.services[s.slug];
  return serviceSchema.parse(approved(s));
});
assert.equal(services.length, 8);
const editorials = require("../content/editorial-pages.json").map((value) => {
  const doc = editorialSchema.parse(value);
  const list =
    doc.type === "page"
      ? record.pages
      : doc.type === "article"
        ? record.articles
        : record.industries;
  assert(list.includes(doc.slug), doc.slug);
  doc.seo.title = record.editorialTitles[doc.slug] ?? doc.title;
  return approved(doc);
});
for (const p of projects) {
  const original = raw.projects.find((item) => item.slug === p.slug);
  // Recovery linked these sections to the closest interim destination.
  for (const section of p.sections) {
    const href = original?.sections.find((s) => s.id === section.id)?.action
      ?.href;
    if (section.action && href) section.action.href = href;
  }
  p.seo.title = p.title + " · " + p.role;
  projectSchema.parse(p);
  assert(canPublishDocument(p));
}
const capabilities = {
  ...require("../content/capabilities.json"),
  publication: "approved",
};
const paths = publicRoutes({ projects, services }, editorials, true);
assert.equal(paths.length, 54 + additions.length, "Unexpected set of canonical pages");
assert.deepEqual(
  migrationProblems(
    require("../seo/migration-map.json").entries,
    new Set([...paths, "/sitemap.xml"]),
  ),
  [],
);
const original = require("../content/editorial-fixtures.json");
const first = (docs, kind, inside) =>
  docs.filter(
    (d) => original[kind].some((item) => item.slug === d.slug) === inside,
  );
json("content/editorial-fixtures.json", {
  projects: first(projects, "projects", true),
  services: first(services, "services", true),
});
json("content/phase5-projects.json", first(projects, "projects", false));
json("content/phase5-services.json", first(services, "services", false));
json("content/capabilities.json", capabilities);
json("content/editorial-pages.json", editorials);
json("content/approved-directory.json", directory);
const scope = require("../content/launch-scope.json");
assert(additions.every(project => project.kind === "plate"));
json("content/launch-scope.json", {...scope, projects: {...scope.projects, plates: scope.projects.plates + additions.length}, evidence: scope.evidence + " " + release.scope});
const viewerArtwork = require("../lib/content/portfolio-viewer/artwork.json");
const publicArtwork = Object.fromEntries(Object.entries(viewerArtwork).map(([id, [src, w, h, small, full, box]]) => {
  const variant = size => promote(src.replace(/\.webp$/, "-" + size + ".webp"));
  return [id, [promote(src), w, h, small ? variant("small") : 0, full ? variant("full") : 0, ...(box ? [box] : [])]];
}));
json("lib/content/portfolio-viewer/artwork.json", publicArtwork);
put("lib/content/portfolio.ts", read("recovery/design/portfolio.ts"));
for (const file of [
  "content/portfolio-curation.json",
  "content/release-approval.json",
  "seo/migration-map.json",
  "seo/legacy-media-manifest.json",
  "scripts/check-release.ts",
  "design/liquid-glass-2.glsl",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "vercel.json",
  "eslint.config.mjs",
  "postcss.config.mjs",
  "next.config.ts",
  "proxy.ts",
])
  put(file, read(file));
put(".vercelignore", ".next\nnode_modules\n.env*\n*.tsbuildinfo\noutput\n");
// Service runtimes build file names at interaction time. Keep their reviewed
// sets separate from the individually fingerprinted /work-media/ derivatives.
const runtimeFiles = new Set(
  require("../lib/content/service-design-media.json").map((f) =>
    path.posix.basename(f),
  ),
);
const literals = new Set(["riley-desktop.webp"]); // Studio project cards build this name from an artwork ID.
const walk = (root) =>
  fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .flatMap((e) => {
      assert(!e.isSymbolicLink());
      return e.isFile()
        ? [
            path
              .relative(process.cwd(), path.join(e.parentPath, e.name))
              .replaceAll("\\", "/"),
          ]
        : [];
    });
for (const folder of [
  "app",
  "components",
  "lib",
  "styles",
  "public",
  "content/proof-media/web-interface/browser",
]) {
  for (const file of walk(folder)) {
    if (
      /^app\/(api\/(cms|proof-media|proof-motion)\/|\(interior\)\/preview\/)/.test(
        file,
      ) ||
      [
        "lib/content/portfolio.ts",
        "lib/content/portfolio-viewer/artwork.json",
        "lib/content/seed.ts",
        "components/interior/capabilities-deck.tsx",
      ].includes(file)
    )
      continue;
    // The site selects only compact/full web models and the two scrub videos.
    if (
      /^public\/experience\/orbit\/models\/.*\.glb$/.test(file) &&
      !/\.web-(full|compact)\.glb$/.test(file)
    )
      continue;
    if (
      /^public\/experience\/falling-studio\/.*\.mp4$/.test(file) &&
      !/falling-scrub-(desktop|portrait)\.mp4$/.test(file)
    )
      continue;
    let bytes = read(file);
    if (
      /^(?:components\/interior\/|lib\/interior\/|app\/\(interior\)\/start-a-project\/).*\.(?:m?js|tsx?|css|json)$/.test(
        file,
      )
    ) {
      let code = bytes.toString("utf8");
      for (const m of code.matchAll(/[\w-]+\.(?:webp|svg|avif|png|glb|mp4)\b/g))
        literals.add(m[0]);
      code = code
        .replace(/\/api\/proof-motion\/[\w-]+\.(?:glb|mp4)/g, promote)
        .replaceAll("/api/proof-media/", "/design-media/");
      assert(!code.includes("/api/proof-"), file);
      bytes = code;
    }
    put(file, bytes);
  }
}
for (const url of media.keys()) {
  if (!url.startsWith("/api/proof-media/")) continue;
  const name = path.posix.basename(url);
  if (
    literals.has(name) ||
    /^(dead-coast-|westcose-stationery-|mnt-|studio-|westcose-summer-|westcose-art-)/.test(
      name,
    )
  )
    runtimeFiles.add(name);
}
const registry = [];
for (const name of runtimeFiles) {
  const url = "/api/proof-media/" + name;
  assert.match(name, /^[\w.-]+\.(?:webp|svg|png|avif)$/);
  const asset = media.get(url);
  assert(asset, "Unrecognized service media " + name);
  const wasUsed = receipts.has(url);
  const promoted = promote(url);
  if (!wasUsed) output.delete(promoted);
  const bytes = read(asset.file);
  assert.equal(digest(bytes), receipts.get(url).hash);
  if (name.endsWith(".svg"))
    assert(
      !/<script\b|\bonload\s*=|<foreignObject\b/i.test(bytes.toString()),
      name,
    );
  put("public/design-media/" + name, bytes);
  if (asset.id)
    registry.push({
      id: asset.id,
      file: name,
      width: asset.width,
      height: asset.height,
    });
}
// The local adapter needs only id and dimensions. Keep original source paths private.
json("content/proof-media-manifest.json", registry);
for (const [url, file] of output) put("public" + url, read(file));
for (const item of require("../seo/legacy-media-manifest.json"))
  assert.equal(files["public" + item.url], item.sha256);
for (const file of Object.keys(previous))
  assert(
    files[file],
    "Create a fresh package to remove obsolete asset " + file,
  );
const manifest = { paths, files };
fs.writeFileSync(
  path.join(target, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
fs.writeFileSync(pointer, dir);
console.log(
  "Prepared",
  paths.length,
  "canonical pages,",
  output.size,
  "portfolio files and",
  runtimeFiles.size,
  "service files.",
);
console.log(dir);
