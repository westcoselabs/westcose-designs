/**
 * Build an independent Next source tree using only the approved stories,
 * presentation components and derived artwork. Never upload this repository
 * as the public recovery site. The parent app is the private redesign.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import {
  projects,
  directory,
  pieces,
  receipts,
  output,
  digest,
} from "./approved-work.mjs";
const require = createRequire(import.meta.url);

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
