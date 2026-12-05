import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
const selection = JSON.parse(
  await fs.readFile("content/phase5-asset-selection.json", "utf8"),
);
const archive =
  process.env.DESIGNS_ARCHIVE || "C:/Users/citry/iCloudDrive/Desktop/Designs";
const manifest = JSON.parse(
  await fs.readFile("content/proof-media-manifest.json", "utf8"),
);
for (const asset of selection) {
  console.log(`Preparing ${asset.id}`);
  const source = path.join(archive, asset.source);
  const input = await fs.readFile(source);
  const sourceHash = crypto.createHash("sha256").update(input).digest("hex");
  for (const [suffix, size] of [
    ["", 1600],
    ["-small", 640],
    ["-full", 2400],
  ]) {
    const id = asset.id + suffix,
      file = manifest.find(item => item.id === id)?.file ?? id + ".webp";
    await fs.mkdir(path.dirname(path.join("content/proof-media", file)), { recursive: true });
    let info = await sharp(input)
      .rotate()
      .resize(size, size, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: suffix === "-small" ? 80 : 88 })
      .toFile(path.join("content/proof-media", file));
    if (suffix === "-small" && info.size > 150000)
      info = await sharp(input)
        .rotate()
        .resize(480, 480, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80, alphaQuality: 80 })
        .toFile(path.join("content/proof-media", file));
    const record = {
      id,
      file,
      width: info.width,
      height: info.height,
      bytes: info.size,
      provenance: asset.provenance,
      source,
      sourceHash,
      approval: "review-required",
    };
    const index = manifest.findIndex((item) => item.id === id);
    if (index < 0) manifest.push(record);
    else manifest[index] = record;
  }
}
await fs.writeFile(
  "content/proof-media-manifest.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(
  `Prepared ${selection.length} selected images; original proof records retained.`,
);
