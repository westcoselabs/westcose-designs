import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
const write = process.argv.includes("--write");
const files = [
  "content/editorial-fixtures.json",
  "content/phase5-projects.json",
  "content/phase5-services.json",
  "content/editorial-pages.json",
];
const media = JSON.parse(
  await fs.readFile("content/proof-media-manifest.json", "utf8"),
);
const motion = JSON.parse(
  await fs.readFile("content/proof-motion-manifest.json", "utf8"),
);
const planned = new Map();
const replacements = [];
const documents = [];
function approvedTree(node) {
  if (!node || typeof node !== "object") return true;
  if (Array.isArray(node)) return node.every(approvedTree);
  if (
    node.provenance === "Unverified" ||
    ("approval" in node && node.approval !== "approved")
  )
    return false;
  return Object.values(node).every(approvedTree);
}
async function prepare(node) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) await prepare(item);
    return;
  }
  if ("approval" in node)
    for (const key of ["src", "fullSrc", "smallSrc"]) {
      const src = node[key];
      if (typeof src !== "string" || !src.startsWith("/api/proof-")) continue;
      const match = /^\/api\/proof-(media|motion)\/([a-zA-Z0-9._-]+)$/.exec(
        src,
      );
      if (!match || match[2].includes(".."))
        throw Error(`Unexpected private media path: ${src}`);
      const [, kind, file] = match;
      const record = (kind === "media" ? media : motion).find(
        (item) => path.posix.basename(item.file) === file,
      );
      if (
        !record ||
        record.approval !== "approved" ||
        record.provenance === "Unverified"
      )
        throw Error(`Asset manifest also needs approval: ${file}`);
      const bytes = await fs.readFile(`content/proof-${kind}/${record.file}`);
      const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
      const publicName = `${path.parse(file).name}-${sha256.slice(0, 12)}${path.extname(file)}`;
      const destination = `public/work-media/${publicName}`;
      planned.set(destination, {
        source: `content/proof-${kind}/${record.file}`,
        destination,
        sha256,
        bytes,
      });
      node[key] = `/work-media/${publicName}`;
    }
  for (const value of Object.values(node)) await prepare(value);
}
for (const file of files) {
  const raw = await fs.readFile(file, "utf8"),
    data = JSON.parse(raw);
  const docs = Array.isArray(data)
    ? data
    : [...data.projects, ...data.services];
  for (const doc of docs)
    if (doc.publication === "approved" && !doc.draft && approvedTree(doc)) {
      await prepare(doc);
      documents.push(`${doc.type}/${doc.slug}`);
    }
  const updated = JSON.stringify(data, null, 2) + "\n";
  if (JSON.stringify(data) !== JSON.stringify(JSON.parse(raw)))
    replacements.push({ file, raw, updated });
}
if (write && planned.size) {
  const backup = path.resolve(
    ".git/westcose-media-promotion",
    new Date().toISOString().replace(/[:.]/g, "-"),
  );
  // Complete validation precedes writes. Existing public media is never overwritten with different bytes.
  for (const item of planned.values()) {
    const existing = await fs.readFile(item.destination).catch((error) => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    if (
      existing &&
      crypto.createHash("sha256").update(existing).digest("hex") !== item.sha256
    )
      throw Error(`Public media collision: ${item.destination}`);
  }
  for (const item of replacements) {
    const target = path.join(backup, item.file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, item.raw);
  }
  for (const item of planned.values()) {
    await fs.mkdir(path.dirname(item.destination), { recursive: true });
    await fs.writeFile(item.destination, item.bytes);
  }
  for (const item of replacements) await fs.writeFile(item.file, item.updated);
  console.log(
    `Promoted ${planned.size} approved derivatives. Content originals preserved at ${backup}. Regenerate the capabilities PDF before release:check.`,
  );
} else
  console.log(
    `Dry run: ${planned.size} approved derivatives across ${documents.length} approved documents. ${write ? "Nothing eligible to promote." : "Use --write only after recorded document and asset-manifest approvals."}`,
  );
