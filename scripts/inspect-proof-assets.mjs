// Private contact sheets, never copied into public. Originals remain untouched.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = "C:/Users/citry/iCloudDrive/Desktop/Designs/Greenfield";
const out = "scrollcraft/builds/interiors/qa/assets";
await fs.mkdir(out, { recursive: true });
const files = [
  ...Array.from(
    { length: 6 },
    (_, i) =>
      `${root}/School District/Logo Assets/Vectors/Vectors-0${i + 1}.svg`,
  ),
  ...Array.from(
    { length: 3 },
    (_, i) => `${root}/Greenfield Eagles/Presentation-0${i + 1}.jpg`,
  ),
  ...Array.from(
    { length: 6 },
    (_, i) => `${root}/Greenfield Eagles/GreenField-0${i + 1}.jpg`,
  ),
  ...[
    "pier-game",
    "pier-model",
    "shop-front",
    "shirt-art",
    "shirt-atlas",
    "shirt-game",
    "start",
    "coast-key-art-v3",
  ].map(
    (n) =>
      `D:/Projects/westcose-labs/public/images/projects/westcose-world/${n}.webp`,
  ),
];
const accepted = [];
for (const file of files) {
  try {
    const image = await sharp(file)
      .resize(350, 260, { fit: "contain", background: "#ece8dc" })
      .flatten({ background: "#ece8dc" })
      .png()
      .toBuffer();
    accepted.push({ file, image });
  } catch (error) {
    console.log(path.basename(file), error.message.split("\n")[0]);
  }
}
const composite = [];
for (let i = 0; i < accepted.length; i++) {
  const x = (i % 4) * 370,
    y = Math.floor(i / 4) * 310;
  composite.push({ input: accepted[i].image, left: x, top: y });
  const label = `${i + 1}. ${path.basename(accepted[i].file)}`;
  composite.push({
    input: Buffer.from(
      `<svg width="350" height="40"><text x="8" y="26" font-family="Arial" font-size="16" fill="#ece8dc">${label}</text></svg>`,
    ),
    left: x,
    top: y + 260,
  });
}
await sharp({
  create: {
    width: 1480,
    height: Math.ceil(accepted.length / 4) * 310,
    channels: 3,
    background: "#181817",
  },
})
  .composite(composite)
  .png()
  .toFile(`${out}/contact-sheet.png`);
await fs.writeFile(
  `${out}/sources.json`,
  JSON.stringify(
    accepted.map(({ file }) => file),
    null,
    2,
  ),
);
console.log(`${out}/contact-sheet.png`);
