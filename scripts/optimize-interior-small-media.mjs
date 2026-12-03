import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
const file = "content/proof-media-manifest.json";
const manifest = JSON.parse(await fs.readFile(file, "utf8"));
let before = 0,
  after = 0,
  count = 0;
for (const asset of manifest.filter((item) =>
  item.file.endsWith("-small.webp"),
)) {
  const original =
    manifest.find(
      (item) => item.file === asset.file.replace("-small.webp", "-full.webp"),
    ) ||
    manifest.find(
      (item) => item.file === asset.file.replace("-small.webp", ".webp"),
    );
  if (!original) throw Error(`Missing master for ${asset.file}`);
  const input = await fs.readFile(
    path.join("content/proof-media", original.file),
  );
  let bytes = await sharp(input)
    .resize(640, 640, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  if (bytes.length > 150000)
    bytes = await sharp(input)
      .resize(480, 480, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80, alphaQuality: 80 })
      .toBuffer();
  const metadata = await sharp(bytes).metadata();
  before += asset.bytes;
  after += bytes.length;
  count++;
  await fs.writeFile(path.join("content/proof-media", asset.file), bytes);
  Object.assign(asset, {
    width: metadata.width,
    height: metadata.height,
    bytes: bytes.length,
    outputHash: crypto.createHash("sha256").update(bytes).digest("hex"),
  });
}
await fs.writeFile(file, JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `${count} small derivatives: ${before} → ${after} bytes. Originals and full inspector images are unchanged.`,
);
