import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

// Capture the current reviewed working tree, not a potentially older Git branch.
// This creates a source package only: it never signs in, uploads or changes DNS.
const root = process.cwd();
const packageRoot = path.resolve(".git/westcose-preview-packages");
const directories = [
  "app",
  "components",
  "lib",
  "styles",
  "public",
  "content/proof-motion",
  "content/proof-media/web-interface/browser",
];
const files = [
  ...JSON.parse(await fs.readFile("content/proof-media-manifest.json", "utf8"))
    .map(asset => `content/proof-media/${asset.file}`),
  ...JSON.parse(await fs.readFile("lib/content/service-design-media.json", "utf8"))
    .map(file => `content/proof-media/${file}`),
  "package.json",
  "package-lock.json",
  "next.config.ts",
  "postcss.config.mjs",
  "tsconfig.json",
  "proxy.ts",
  "vercel.json",
  "eslint.config.mjs",
  ".vercelignore",
  "scripts/check-release.ts",
  "scripts/prepare-vercel.mjs",
  "seo/migration-map.json",
  "seo/legacy-media-manifest.json",
  "content/editorial-fixtures.json",
  "content/phase5-projects.json",
  "content/phase5-services.json",
  "content/editorial-pages.json",
  "content/capabilities.json",
  "content/capabilities-pdf-manifest.json",
  "content/proof-media-manifest.json",
  "content/proof-motion-manifest.json",
  "content/release-approval.json",
  "content/launch-scope.json",
  "content/portfolio-curation.json",
  "content/portfolio-preview.json",
  "content/showcase-sources.json",
  "recovery/gallery-release.json",
  "design/liquid-glass-2.glsl",
  "output/pdf/westcose-capabilities-review.pdf",
];
const forbidden =
  /(^|\/)(?:node_modules|\.git|\.vercel|\.next|\.env[^/]*)(?:\/|$)|\.(?:pem|key|p12|pfx|psd|psb|ai|pen|blend|zip|csv|xlsx)$/i;
const digest = (bytes) =>
  crypto.createHash("sha256").update(bytes).digest("hex");
function inside(parent, child) {
  const relative = path.relative(parent, child);
  return (
    relative !== "" &&
    !relative.startsWith(`..${path.sep}`) &&
    relative !== ".." &&
    !path.isAbsolute(relative)
  );
}
function sourcePath(file) {
  const full = path.resolve(root, file);
  if (!inside(root, full) || forbidden.test(file))
    throw Error(`Unexpected package source: ${file}`);
  return full;
}
async function collect(relative) {
  const full = sourcePath(relative),
    stat = await fs.lstat(full);
  if (stat.isSymbolicLink())
    throw Error(`Symlinks/junctions are not package sources: ${relative}`);
  if (stat.isFile()) {
    files.push(relative);
    return;
  }
  if (!stat.isDirectory())
    throw Error(`Unsupported package source: ${relative}`);
  for (const child of (await fs.readdir(full)).sort())
    await collect(`${relative}/${child}`);
}
for (const directory of directories) await collect(directory);
const selected = [...new Set(files)].sort();
for (const file of selected) {
  const stat = await fs.lstat(sourcePath(file));
  if (!stat.isFile() || stat.isSymbolicLink())
    throw Error(`Expected a regular source file: ${file}`);
}
const packageJson = JSON.parse(await fs.readFile("package.json", "utf8"));
if (packageJson.name !== "westcose-designs")
  throw Error("Run from the WestCose Designs repository root.");

const checkIndex = process.argv.indexOf("--check");
if (checkIndex !== -1) {
  const requested = process.argv[checkIndex + 1];
  if (!requested)
    throw Error("Supply the package manifest path after --check.");
  const manifestFile = path.resolve(requested);
  if (!inside(packageRoot, manifestFile))
    throw Error("Use a manifest inside .git/westcose-preview-packages/.");
  const manifest = JSON.parse(await fs.readFile(manifestFile, "utf8"));
  const site = path.join(path.dirname(manifestFile), "site");
  if (
    JSON.stringify(manifest.files.map((file) => file.path)) !==
    JSON.stringify(selected)
  )
    throw Error("Source inventory changed. Prepare a fresh package.");
  for (const file of manifest.files) {
    const destination = path.resolve(site, file.path);
    if (!inside(site, destination))
      throw Error("Invalid package manifest path.");
    if (digest(await fs.readFile(sourcePath(file.path))) !== file.sha256)
      throw Error(`Workspace changed since packaging: ${file.path}`);
    if (digest(await fs.readFile(destination)) !== file.sha256)
      throw Error(`Packaged bytes changed: ${file.path}`);
  }
  console.log(
    `Verified ${manifest.files.length} package files against the current workspace. This is not a hosted verification.`,
  );
  process.exit(0);
}
if (process.argv.length > 2)
  throw Error("Use release:package, or release:package -- --check MANIFEST.");

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const destinationRoot = path.join(
  packageRoot,
  `${stamp}-${crypto.randomBytes(3).toString("hex")}`,
);
const site = path.join(destinationRoot, "site");
await fs.mkdir(site, { recursive: true });
const records = [];
for (const file of selected) {
  const source = sourcePath(file),
    destination = path.join(site, file);
  const bytes = await fs.readFile(source),
    sha256 = digest(bytes);
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, bytes, { flag: "wx" });
  if (digest(await fs.readFile(destination)) !== sha256)
    throw Error(`Copy verification failed: ${file}`);
  records.push({ path: file, bytes: bytes.length, sha256 });
}
// A concurrent edit must not leave a mixed candidate labelled as verified.
for (const file of records)
  if (digest(await fs.readFile(sourcePath(file.path))) !== file.sha256)
    throw Error(
      `Source changed while packaging: ${file.path}. Do not deploy this incomplete candidate.`,
    );
const manifest = {
  version: 1,
  createdAt: new Date().toISOString(),
  intendedUse:
    "Private preview; configure authenticated access and keep public/indexing/measurement switches off before deployment.",
  gitHead: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
    windowsHide: true,
  }).trim(),
  includesWorkingTreeChanges: true,
  bytes: records.reduce((total, file) => total + file.bytes, 0),
  files: records,
};
const manifestFile = path.join(destinationRoot, "manifest.json");
await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2) + "\n", {
  flag: "wx",
});
await fs.mkdir("output/release", { recursive: true });
await fs.writeFile(
  "output/release/preview-package.json",
  JSON.stringify(
    {
      createdAt: manifest.createdAt,
      site: path.relative(root, site).replaceAll("\\", "/"),
      manifest: path.relative(root, manifestFile).replaceAll("\\", "/"),
      files: records.length,
      bytes: manifest.bytes,
      deployed: false,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `Prepared and hash-verified ${records.length} files (${(manifest.bytes / 1024 / 1024).toFixed(1)} MiB).`,
);
console.log(`Candidate: ${site}`);
console.log(`Manifest: ${manifestFile}`);
console.log(
  "No credentials, client archives, SEO exports, review reports or dependency/build caches were copied. No deployment was made.",
);
