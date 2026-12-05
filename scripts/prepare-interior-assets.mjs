import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

// Explicit selection only. No archive traversal or original-file mutation.
const designs =
  process.env.DESIGNS_ARCHIVE || "C:/Users/citry/iCloudDrive/Desktop/Designs";
const labs = process.env.LABS_ARCHIVE || "D:/Projects/westcose-labs";
const world = process.env.WORLD_ARCHIVE || "D:/Projects/westcose-world";
const district = `${designs}/Greenfield`;
const sources = [
  [
    "pier-artwork",
    `${designs}/WestCoseDesigns/Dead Coast/Posters/Building Artwork/Dead Coast Pier Entrance Sign.png`,
    "Original",
  ],
  [
    "greenfield-seal",
    `${district}/School District/Logo Assets/Vectors/Vectors-01.svg`,
    "Original",
  ],
  [
    "greenfield-mono",
    `${district}/School District/Logo Assets/Vectors/Vectors-02.svg`,
    "Original",
  ],
  [
    "greenfield-lockup",
    `${district}/School District/Logo Assets/Vectors/Vectors-06.svg`,
    "Original",
  ],
  [
    "community",
    `${district}/District Wide/Community School/Vector/svg/Community School-01.svg`,
    "Original",
  ],
  [
    "crescent",
    `${district}/District Wide/Crescent Elementary/Vector/svg/Crescent Elementaryc-01.svg`,
    "Original",
  ],
  [
    "fairview",
    `${district}/District Wide/Fairview Elementary/Vectors/svg/Fairview Elementary-01.svg`,
    "Original",
  ],
  [
    "granite",
    `${district}/District Wide/Granite Pointe Elementary/Vectors/svg/Granite Pointe Elementary-01.svg`,
    "Original",
  ],
  [
    "horizon",
    `${district}/District Wide/Horizon Elementary/Vectors/svg/Horizon Elementary-01.svg`,
    "Original",
  ],
  [
    "planz",
    `${district}/District Wide/Planz Elementary/Vectors/svg/Planz Elementary-01.svg`,
    "Original",
  ],
  ...[
    "pier-game",
    "pier-model",
    "shop-front",
    "shirt-art",
    "shirt-atlas",
    "shirt-game",
    "start",
    "coast-key-art-v3",
  ].map((id) => [
    id,
    `${labs}/public/images/projects/westcose-world/${id}.webp`,
    id === "coast-key-art-v3"
      ? "Generated"
      : ["pier-model", "shirt-game", "pier-game", "shop-front"].includes(id)
        ? "Adapted"
        : "Original",
  ]),
  [
    "pier-raw",
    `${world}/docs/qa/dead-coast/pier-sign-v1/raw-oblique.png`,
    "Generated",
  ],
  [
    "pier-assembled",
    `${world}/docs/qa/dead-coast/pier-sign-v1/export-oblique.png`,
    "Adapted",
  ],
];
const destination = path.resolve("content/proof-media");
await fs.mkdir(destination, { recursive: true });
const existingManifest = JSON.parse(
  await fs
    .readFile("content/proof-media-manifest.json", "utf8")
    .catch(() => "[]"),
);
const manifest = [];
for (const [id, source, provenance] of sources) {
  console.log(`Preparing ${id}`);
  const input = await fs.readFile(source);
  const sourceHash = crypto.createHash("sha256").update(input).digest("hex");
  for (const [suffix, size] of [
    ["", 1600],
    ["-small", 640],
    ["-full", 2400],
  ]) {
    const file = existingManifest.find(item => item.id === id + suffix)?.file ?? `${id}${suffix}.webp`;
    await fs.mkdir(path.dirname(path.join(destination, file)), { recursive: true });
    let info = await sharp(input, { density: 180 })
      .rotate()
      .resize(size, size, {
        fit: "inside",
        withoutEnlargement: !source.endsWith(".svg"),
      })
      .webp({ quality: suffix === "-small" ? 80 : 88 })
      .toFile(path.join(destination, file));
    if (suffix === "-small" && info.size > 150000)
      info = await sharp(input, { density: 180 })
        .rotate()
        .resize(480, 480, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80, alphaQuality: 80 })
        .toFile(path.join(destination, file));
    manifest.push({
      id: `${id}${suffix}`,
      file,
      width: info.width,
      height: info.height,
      bytes: info.size,
      provenance,
      source,
      sourceHash,
      approval: "review-required",
    });
  }
}
const selectedIds = new Set(manifest.map((item) => item.id));
await fs.writeFile(
  "content/proof-media-manifest.json",
  JSON.stringify(
    [
      ...existingManifest.filter((item) => !selectedIds.has(item.id)),
      ...manifest,
    ],
    null,
    2,
  ) + "\n",
);
console.log(
  `Prepared ${manifest.length} derivatives outside public/. Asset approval remains pending.`,
);
await fs.mkdir("content/proof-motion", { recursive: true });
const modelSource = `${labs}/public/models/projects/westcose-world/pier-sign.glb`;
const videoSource = `${labs}/public/media/westcose-world/world-walkthrough.mp4`;
await fs.copyFile(modelSource, "content/proof-motion/pier-sign.glb");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    "-i",
    videoSource,
    "-t",
    "9.8",
    "-an",
    "-c:v",
    "libx264",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "content/proof-motion/world-reel.mp4",
  ],
  { windowsHide: true },
);
const motion = [];
for (const [file, source, provenance, edit] of [
  ["pier-sign.glb", modelSource, "Adapted", "Unchanged packaged model"],
  [
    "world-reel.mp4",
    videoSource,
    "Sourced",
    "Trimmed to 9.8 seconds; silent; H.264 web derivative",
  ],
]) {
  const input = await fs.readFile(source);
  const output = await fs.readFile(`content/proof-motion/${file}`);
  motion.push({
    file,
    source,
    sourceHash: crypto.createHash("sha256").update(input).digest("hex"),
    outputHash: crypto.createHash("sha256").update(output).digest("hex"),
    bytes: output.length,
    provenance,
    edit,
    approval: "review-required",
  });
}
await fs.writeFile(
  "content/proof-motion-manifest.json",
  JSON.stringify(motion, null, 2) + "\n",
);
